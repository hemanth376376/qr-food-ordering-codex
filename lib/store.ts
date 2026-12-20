import { promises as fs } from 'node:fs';
import path from 'node:path';
import postgres from 'postgres';
import { seed } from './seed';
import { mutate } from './mutate';
import type { Store } from './model';
import type { Action } from './actions';
const globalStore=globalThis as typeof globalThis & { chargeSql?:ReturnType<typeof postgres>; chargeQueue?:Promise<unknown> };
const sql=process.env.DATABASE_URL ? (globalStore.chargeSql ??= postgres(process.env.DATABASE_URL,{max:1,prepare:false,ssl:'require'})) : null;
export const storageMode=sql?'database':process.env.VERCEL==='1'?'browser-demo':'local';
const file=path.join(process.cwd(),'.data','store.json');
async function localRead():Promise<Store>{
  try{return JSON.parse(await fs.readFile(file,'utf8')) as Store;}
  catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT') throw e; const s=seed(); await fs.mkdir(path.dirname(file),{recursive:true}); await fs.writeFile(file,JSON.stringify(s)); return s;}
}
async function dbRead():Promise<Store>{
  if(!sql) throw new Error('Database unavailable.');
  const initial=seed();
  await sql`insert into charge_dine_state (id, revision, payload) values ('main', ${initial.revision}, ${sql.json(initial as never)}) on conflict (id) do nothing`;
  const rows=await sql`select payload from charge_dine_state where id = 'main'`;
  return rows[0].payload as Store;
}
function exclusive<T>(fn:()=>Promise<T>):Promise<T>{
  const next=(globalStore.chargeQueue ?? Promise.resolve()).catch(()=>{}).then(fn);
  globalStore.chargeQueue=next.then(()=>{},()=>{}); return next;
}
export async function readStore():Promise<Store>{
  if(storageMode==='browser-demo') return seed();
  return sql ? dbRead() : exclusive(localRead);
}
export function changeBrowserDemo(snapshot:Store,action:Action):Store{
  if(storageMode!=='browser-demo' || !snapshot || !Array.isArray(snapshot.spots) || !Array.isArray(snapshot.vendors) ||
    !Array.isArray(snapshot.menu) || !Array.isArray(snapshot.orders) || !Array.isArray(snapshot.vehicles) ||
    !snapshot.station || !Number.isInteger(snapshot.revision)) throw new Error('Invalid demo workspace.');
  return mutate(structuredClone(snapshot),action);
}
export async function changeStore(action:Action):Promise<Store>{
  if(storageMode==='browser-demo') throw new Error('A browser demo snapshot is required.');
  if(sql){
    for(let i=0;i<8;i++){
      const old=await dbRead(), updated=mutate(structuredClone(old),action);
      const rows=await sql`update charge_dine_state set revision = ${updated.revision}, payload = ${sql.json(updated as never)} where id = 'main' and revision = ${old.revision} returning revision`;
      if(rows.length) return updated;
    }
    throw new Error('The station changed at the same time. Please try again.');
  }
  return exclusive(async()=>{const s=mutate(await localRead(),action); await fs.writeFile(file,JSON.stringify(s)); return s;});
}
