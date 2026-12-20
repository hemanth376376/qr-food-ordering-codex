'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, QrCode, ArrowRight } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useStation } from './app-provider';
import { useQrOrigin, QrOriginSettings } from './qr-origin';
export default function BayPreview(){
  const {data}=useStation();
  const [bay,setBay]=useState('A01');
  const {origin,saveOrigin}=useQrOrigin();
  if(!data)return null;
  const selected=data.spots.some(s=>s.id===bay)?bay:data.spots[0]?.id;
  if(!selected)return null;
  const route='/customer?station='+encodeURIComponent(data.station.id)+'&spot='+encodeURIComponent(selected)+'&scan=1';
  return <details className="bay-preview panel">
    <summary><span className="square-icon blue-icon"><QrCode size={20}/></span><span><b>Bay QR codes</b><small>Preview the menu link for each parking bay</small></span><ChevronDown size={18}/></summary>
    <div className="bay-preview-content">
      <div><label>Parking bay<select value={selected} onChange={e=>setBay(e.target.value)}>{data.spots.map(s=><option key={s.id}>{s.id}</option>)}</select></label>
        <p>Scanning this code opens the food menu for bay {selected}.</p>
        <Link className="btn secondary" href={route}>Open bay menu <ArrowRight size={16}/></Link>
        <QrOriginSettings origin={origin} onSave={saveOrigin}/>
      </div>
      {origin&&<div className="qr-preview"><QRCodeSVG value={origin+route} size={160} marginSize={4} bgColor="#ffffff" fgColor="#101827"/></div>}
    </div>
  </details>;
}
