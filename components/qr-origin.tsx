'use client';
import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
export function useQrOrigin(){
  const [origin,setOrigin]=useState('');
  useEffect(()=>{setOrigin(localStorage.getItem('charge-dine-qr-origin')||window.location.origin);},[]);
  function saveOrigin(value:string){
    try{
      const url=new URL(value);
      if(!['http:','https:'].includes(url.protocol))return false;
      setOrigin(url.origin);localStorage.setItem('charge-dine-qr-origin',url.origin);return true;
    }catch{return false;}
  }
  return {origin,saveOrigin};
}
export function QrOriginSettings({origin,onSave}:{origin:string;onSave:(value:string)=>boolean}){
  const [draft,setDraft]=useState(''),[invalid,setInvalid]=useState(false);
  return <details className="qr-origin-settings" onToggle={e=>{if(e.currentTarget.open){setDraft(origin);setInvalid(false);}}}>
    <summary>Website address for QR codes <ChevronDown size={14}/></summary>
    <form onSubmit={e=>{e.preventDefault();setInvalid(!onSave(draft));}}>
      <label>Website address<input type="url" required value={draft} onChange={e=>setDraft(e.target.value)} placeholder="https://your-site.example"/></label>
      <small>For phone scans during local use, enter the computer’s reachable address. The address is saved in this browser.</small>
      {invalid&&<small>Enter a valid HTTP or HTTPS address.</small>}
      <button className="btn secondary small">Save address</button>
    </form>
  </details>;
}
