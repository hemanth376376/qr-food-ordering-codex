'use client';
import { useEffect, useRef, useState } from 'react';
import { Box, MousePointer2, RotateCcw } from 'lucide-react';

function StationIllustration(){
  return <svg className="station-illustration" viewBox="0 0 760 500" aria-label="Illustration of an EV charging station" role="img">
    <defs>
      <linearGradient id="slab" x2="1" y2="1"><stop stopColor="#31465f"/><stop offset="1" stopColor="#111c31"/></linearGradient>
      <linearGradient id="carpaint" x2="0.8" y2="1"><stop stopColor="#e0eaf3"/><stop offset=".5" stopColor="#8197ae"/><stop offset="1" stopColor="#34475d"/></linearGradient>
      <linearGradient id="glass" x2="1" y2="1"><stop stopColor="#55b4d7"/><stop offset=".45" stopColor="#1e415e"/><stop offset="1" stopColor="#102039"/></linearGradient>
      <linearGradient id="warm" x2="0" y2="1"><stop stopColor="#f6be68"/><stop offset="1" stopColor="#76503b"/></linearGradient>
      <g id="illustratedCar">
        <path d="M0 40 73 4 145 40 74 77Z" fill="#080f20" opacity=".65"/>
        <path d="M0 30 70 65 140 31 140 47 71 81 0 46Z" fill="#45596d"/>
        <path d="M0 30 25 18 94 52 71 65Z" fill="url(#carpaint)"/>
        <path d="M25 18 45 4 75 1 116 22 140 31 94 52Z" fill="url(#carpaint)"/>
        <path d="M34 18 49 7 73 5 106 22 88 36Z" fill="url(#glass)" stroke="#708ca3"/>
        <path d="M49 7 73 5 106 22 90 25Z" fill="#42667c"/>
        <path d="M0 34 26 46M45 55 66 65" stroke="#a7ff73" strokeWidth="3"/>
        <ellipse cx="84" cy="64" rx="8" ry="12" fill="#101a29" transform="rotate(20 84 64)"/>
        <ellipse cx="125" cy="44" rx="8" ry="12" fill="#101a29" transform="rotate(20 125 44)"/>
        <ellipse cx="84" cy="64" rx="3" ry="6" fill="#8ba3b8"/><ellipse cx="125" cy="44" rx="3" ry="6" fill="#8ba3b8"/>
      </g>
    </defs>
    <path d="M38 307 400 125 730 293 365 478 38 318Z" fill="#152237"/>
    <path d="M38 307 400 125 730 293 365 467Z" fill="url(#slab)" stroke="#4c6882"/>
    <path d="M38 315 365 476 730 295" fill="none" stroke="#60dfff" strokeWidth="2" opacity=".8"/>
    <g stroke="#56708b" opacity=".5">{Array.from({length:7},(_,i)=><path key={i} d={'M'+(80+i*43)+' '+(288-i*22)+' l325 160'}/>)}</g>
    <path d="M248 169 425 80 620 176 443 267Z" fill="#293b51"/>
    <path d="M248 169 443 267 443 175 248 77Z" fill="#28394c"/>
    <path d="M443 175 620 87 620 179 443 267Z" fill="#172b40"/>
    <path d="M248 77 425 0 620 87 443 175Z" fill="#3d5068"/>
    <path d="M458 180 607 106 607 173 458 247Z" fill="url(#warm)"/>
    <g stroke="#253447" strokeWidth="6">{[0,1,2,3,4].map(i=><path key={i} d={'M'+(460+i*36)+' '+(178-i*18)+' v65'}/>)}</g>
    <text x="0" y="0" transform="matrix(.85,-.42,0,1,463,163)" fill="#c2ff78" fontSize="15" fontWeight="700">STATION CAFÉ</text>
    <path d="M94 234 309 127 499 220 282 330Z" fill="#3a5068"/>
    <path d="M94 234 282 330 282 344 94 249Z" fill="#17263b"/>
    <path d="M282 330 499 220 499 233 282 344Z" fill="#243950"/>
    <path d="M94 244 282 338 499 229" fill="none" stroke="#65e6ff" strokeWidth="4"/>
    <path d="M116 257 128 263 128 340 116 334ZM454 253 465 247 465 319 454 325Z" fill="#354b63"/>
    {[0,1,2].map(i=><g key={i} transform={'translate('+(112+i*78)+' '+(328+i*39)+')'}><rect width="13" height="32" rx="3" fill="#263c50"/><rect x="3" y="5" width="7" height="10" rx="1" fill="#72eaff"/></g>)}
    <use href="#illustratedCar" transform="translate(139 288) scale(.87)"/>
    <use href="#illustratedCar" transform="translate(220 327) scale(.95)"/>
    <use href="#illustratedCar" transform="translate(307 365) scale(.94)"/>
    <g transform="translate(590 220)"><path d="M0 0 18 -9 32 -2 14 8Z" fill="#668296"/><path d="M0 0 14 8 14 40 0 32Z" fill="#26394e"/><path d="M14 8 32 -2 32 30 14 40Z" fill="#415870"/><path d="M5 32v19l12 7 9-5V35" fill="#26394e"/></g>
  </svg>;
}
export default function StationScene(){
  const host=useRef<HTMLDivElement>(null), reset=useRef<()=>void>(()=>{});
  const [enabled,setEnabled]=useState(false),[ready,setReady]=useState(false),[failed,setFailed]=useState(false);
  useEffect(()=>{setEnabled(window.innerWidth>=760 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);},[]);
  useEffect(()=>{
    if(!enabled || !host.current)return;
    let instance:ReturnType<typeof import('./scene-engine').makeScene>|undefined;
    let cancelled=false;
    void import('./scene-engine').then(({makeScene})=>{
      if(cancelled || !host.current)return;
      try{instance=makeScene(host.current,()=>setReady(true));reset.current=instance.reset;}catch{setFailed(true);setReady(false);}
    }).catch(()=>setFailed(true));
    return ()=>{cancelled=true;instance?.dispose();};
  },[enabled]);
  return <div className="scene-wrap">
    {!ready && <StationIllustration/>}
    <div ref={host} className={'scene-canvas '+(ready?'visible':'')}/>
    <div className="scene-badge"><span className="pulse-dot"/> {ready?'LIVE 3D':'STATION PREVIEW'} <i/> STATION 01</div>
    <div className="scene-controls">{ready?<><span><MousePointer2 size={14}/> Drag to explore</span><button onClick={()=>reset.current()} aria-label="Reset 3D view"><RotateCcw size={16}/></button></>:failed?<span>Illustrated view</span>:enabled?<span>Loading 3D…</span>:<button onClick={()=>setEnabled(true)}><Box size={15}/> Enable 3D</button>}</div>
  </div>;
}
