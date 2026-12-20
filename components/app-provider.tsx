'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Store } from '@/lib/model';
import type { Action } from '@/lib/actions';
type StorageMode='local'|'database'|'browser-demo';
type Context = { data:Store|null; error:string; storageMode:StorageMode; send:(a:Action)=>Promise<Store>; refresh:()=>Promise<void> };
const demoKey='charge-dine-browser-demo-v1';
const StationContext=createContext<Context|null>(null);
export function StationProvider({children}:{children:ReactNode}){
  const [data,setData]=useState<Store|null>(null), [error,setError]=useState('');
  const [storageMode,setStorageMode]=useState<StorageMode>('local');
  const mode=useRef<StorageMode>('local');
  const mounted=useRef(false);
  const apply=useCallback((s:Store)=>{if(mounted.current) setData(old=>!old || s.revision>=old.revision?s:old);},[]);
  const refresh=useCallback(async()=>{
    try{
      if(mode.current==='browser-demo'){
        const saved=localStorage.getItem(demoKey);
        if(saved)apply(JSON.parse(saved) as Store);
        if(mounted.current)setError('');
        return;
      }
      const res=await fetch('/api/station',{cache:'no-store'}); const body=await res.json();
      if(!res.ok) throw new Error(body.error || 'Could not load station.');
      const nextMode=res.headers.get('X-Charge-Storage') as StorageMode;
      if(['local','database','browser-demo'].includes(nextMode)){
        mode.current=nextMode;if(mounted.current)setStorageMode(nextMode);
      }
      if(nextMode==='browser-demo'){
        const saved=localStorage.getItem(demoKey);
        if(saved){apply(JSON.parse(saved) as Store);if(mounted.current)setError('');return;}
        localStorage.setItem(demoKey,JSON.stringify(body));
      }
      apply(body); if(mounted.current)setError('');
    }catch(e){if(mounted.current)setError(e instanceof Error?e.message:'Connection lost.');}
  },[apply]);
  useEffect(()=>{mounted.current=true; void refresh(); const timer=setInterval(()=>void refresh(),2500);
    const onStorage=(e:StorageEvent)=>{if(e.key===demoKey&&mode.current==='browser-demo')void refresh();};
    window.addEventListener('storage',onStorage);
    return ()=>{mounted.current=false; clearInterval(timer);window.removeEventListener('storage',onStorage);};},[refresh]);
  const send=useCallback(async(a:Action)=>{
    const submit=async()=>{
      const demo=mode.current==='browser-demo';
      const saved=demo?localStorage.getItem(demoKey):null;
      if(demo&&!saved)throw new Error('The browser demo could not be loaded. Refresh the page.');
      const payload=demo?{action:a,demoStore:JSON.parse(saved!)}:a;
      const res=await fetch('/api/station',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const body=await res.json(); if(!res.ok)throw new Error(body.error || 'Could not save changes.');
      if(demo)localStorage.setItem(demoKey,JSON.stringify(body));
      apply(body);setError('');return body as Store;
    };
    return mode.current==='browser-demo'&&navigator.locks
      ? navigator.locks.request(demoKey,submit) : submit();
  },[apply]);
  return <StationContext.Provider value={{data,error,storageMode,send,refresh}}>{children}</StationContext.Provider>;
}
export function useStation(){const c=useContext(StationContext); if(!c)throw new Error('Station provider missing'); return c;}
