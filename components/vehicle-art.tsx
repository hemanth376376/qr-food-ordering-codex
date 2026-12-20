'use client';
import { useId } from 'react';
import { colorHex } from '@/lib/model';
export function VehicleArt({color}:{color:string}){
  const id=useId().replace(/:/g,'');const paint=colorHex[color]||'#e5e9ef';
  return <svg viewBox="0 0 420 220" className="vehicle-art" role="img" aria-label={color+' vehicle illustration'}>
    <defs><linearGradient id={id+'paint'} x1="0" y1="0" x2=".7" y2="1"><stop stopColor="#fff"/><stop offset=".25" stopColor={paint}/><stop offset="1" stopColor="#26364b"/></linearGradient>
      <linearGradient id={id+'window'} x2=".8" y2="1"><stop stopColor="#65b5dc"/><stop offset="1" stopColor="#17283e"/></linearGradient></defs>
    <ellipse cx="215" cy="185" rx="172" ry="17" fill="#060c17" opacity=".65"/>
    <path d="M45 135 72 112 123 103 161 66 Q170 56 192 56 L259 58 Q278 59 296 77 L327 108 365 119 Q384 124 387 145 L381 162 350 172 78 171 43 157Z" fill={'url(#'+id+'paint)'} stroke="#68839a" strokeWidth="2"/>
    <path d="M132 102 165 70 Q172 64 191 64 L213 65 217 103Z M225 65 257 66 Q272 66 287 82 L308 105 230 103Z" fill={'url(#'+id+'window)'} stroke="#25394c" strokeWidth="3"/>
    <path d="M47 137 102 125 137 115 311 115 367 127 M221 108 223 151 M119 112 111 140" fill="none" stroke="#5b748a" strokeWidth="2"/>
    <path d="M321 121 366 129 374 139 329 133Z" fill="#b4f7ff"/><path d="M46 136 72 132 72 140 45 145Z" fill="#ff5b69"/>
    {[105,323].map(x=><g key={x}><circle cx={x} cy="159" r="24" fill="#111b2a" stroke="#263950" strokeWidth="4"/><circle cx={x} cy="159" r="14" fill="#526a80" stroke="#91a4b5" strokeWidth="2"/><circle cx={x} cy="159" r="5" fill="#233449"/></g>)}
    <path d="M153 118h17m76 0h17" stroke="#40556a" strokeWidth="3" strokeLinecap="round"/>
    <path d="M355 150 382 145" stroke="#24384c" strokeWidth="4" strokeLinecap="round"/>
  </svg>;
}
