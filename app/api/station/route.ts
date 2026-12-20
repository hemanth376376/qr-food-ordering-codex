import { NextResponse } from 'next/server';
import { readStore, changeStore, changeBrowserDemo, storageMode } from '@/lib/store';
import type { Action } from '@/lib/actions';
import type { Store } from '@/lib/model';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function GET(){
  try{return NextResponse.json(await readStore(),{headers:{'Cache-Control':'no-store','X-Charge-Storage':storageMode}});}
  catch{return NextResponse.json({error:'Could not load station data. Check the database setup.'},{status:500});}
}
export async function POST(request:Request){
  try{
    const body=await request.json();
    const result=storageMode==='browser-demo'
      ? changeBrowserDemo(body.demoStore as Store,body.action as Action)
      : await changeStore(body as Action);
    return NextResponse.json(result);
  }
  catch(e){return NextResponse.json({error:e instanceof Error ? e.message : 'Could not update station.'},{status:400});}
}
