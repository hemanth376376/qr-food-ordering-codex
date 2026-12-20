'use client';
import { useEffect, useRef, useState } from 'react';
import { Bell, Check, ChefHat, Clock3, Coffee, PackageCheck, ShoppingBag, Truck, Volume2, VolumeX } from 'lucide-react';
import { useStation } from './app-provider';
import { Empty, ErrorNote, Loading, Modal, PageTitle } from './ui';
import { money, stageLabels, type Order, type Stage } from '@/lib/model';
export default function VendorDashboard(){
  const {data,send}=useStation();
  const [vendorId,setVendorId]=useState('cafe'),[filter,setFilter]=useState('All');
  const [error,setError]=useState(''),[sound,setSound]=useState(false),[busy,setBusy]=useState(false);
  const [reject,setReject]=useState(''),[reason,setReason]=useState(''),[codes,setCodes]=useState<Record<string,string>>({});
  const previous=useRef<Set<string>|null>(null);
  useEffect(()=>{
    if(!data)return;
    const ids=new Set(data.orders.filter(o=>o.vendorId===vendorId&&o.status==='notified').map(o=>o.id));
    if(previous.current&&sound&&[...ids].some(id=>!previous.current!.has(id))){
      try{const ctx=new AudioContext(),osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=720;gain.gain.value=.055;osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.18);osc.onended=()=>void ctx.close();}catch{}
    }
    previous.current=ids;
  },[data,vendorId,sound]);
  if(!data)return <div className="page-container"><Loading/></div>;
  const orders=data.orders.filter(o=>o.vendorId===vendorId);
  const incoming=orders.filter(o=>o.status==='notified').length;
  const today=new Date().toDateString();
  const completed=orders.filter(o=>o.status==='delivered'&&new Date(o.createdAt).toDateString()===today);
  const prepared=orders.map(o=>({start:o.history.find(h=>h.status==='preparing'),end:o.history.find(h=>h.status==='ready')})).filter(x=>x.start&&x.end);
  const avg=prepared.length?Math.round(prepared.reduce((n,x)=>n+(new Date(x.end!.at).getTime()-new Date(x.start!.at).getTime())/60000,0)/prepared.length):null;
  const filters=['All','Incoming','Accepted','Preparing','Ready','On the way','Completed'];
  const statusMap:Record<string,Stage[]>={Incoming:['notified'],Accepted:['accepted'],Preparing:['preparing'],Ready:['ready'],'On the way':['out'],Completed:['delivered','cancelled','rejected']};
  const visible=orders.filter(o=>filter==='All'||statusMap[filter]?.includes(o.status));
  async function action(o:Order,status:Stage){setBusy(true);setError('');try{await send({type:'advance',id:o.id,status,reason:status==='rejected'?reason:undefined});setReject('');setReason('');}catch(e){setError(e instanceof Error?e.message:'Update failed.');}finally{setBusy(false);}}
  async function verify(id:string){setBusy(true);setError('');try{await send({type:'verify',id,otp:codes[id]||''});setCodes(old=>({...old,[id]:''}));}catch(e){setError(e instanceof Error?e.message:'Verification failed.');}finally{setBusy(false);}}
  return <div className="page-container">
    <PageTitle eyebrow="VENDOR WORKSPACE" title="Kitchen dashboard" description="Manage incoming orders and deliver to the right vehicle." action={<button className="btn secondary" onClick={()=>setSound(!sound)}>{sound?<Volume2 size={17}/>:<VolumeX size={17}/>} Sound {sound?'on':'off'}</button>}/>
    <div className="vendor-select panel"><div className="square-icon purple-icon"><Coffee size={21}/></div><label>Active kitchen<select value={vendorId} onChange={e=>{setVendorId(e.target.value);setFilter('All');previous.current=null;}}>{data.vendors.map(v=>{const n=data.orders.filter(o=>o.vendorId===v.id&&o.status==='notified').length;return <option value={v.id} key={v.id}>{v.name}{n?' · '+n+' new':''}</option>;})}</select></label>
      <div className="live-badge"><Bell size={16}/> {incoming} new {incoming===1?'order':'orders'}</div></div>
    <div className="stats-grid four">
      {[{label:'New orders',value:incoming,icon:Bell},{label:'Daily sales',value:money(completed.reduce((n,o)=>n+o.total,0)),icon:ShoppingBag},{label:'Total orders',value:orders.length,icon:PackageCheck},{label:'Avg. prep time',value:avg===null?'—':avg<1?'< 1 min':avg+' min',icon:Clock3}].map(x=><div className="stat-card" key={x.label}><x.icon size={19}/><span>{x.label}</span><strong>{x.value}</strong></div>)}
    </div>
    <div className="subheading"><h2>Order queue</h2><p>Changes appear live in the customer and admin dashboards.</p></div>
    <div className="chips filter-chips">{filters.map(f=><button key={f} className={filter===f?'selected':''} onClick={()=>setFilter(f)}>{f}{f==='Incoming'&&incoming>0&&<span className="count-pill">{incoming}</span>}</button>)}</div>
    <ErrorNote message={error}/>
    <div className="order-grid">{visible.map(o=><article className="panel order-card" key={o.id}>
      <div className="order-card-head"><div><small>ORDER</small><h3>{o.id}</h3></div><span className={'status status-'+o.status}>{stageLabels[o.status]}</span></div>
      <div className="order-vehicle"><span><b>Bay {o.vehicle.spotId}</b> · {data.station.name}</span>{o.vehicle.registration&&<span>{o.vehicle.registration} · {o.vehicle.color}</span>}</div>
      <div className="order-items">{o.lines.map(l=><div key={l.itemId}><span>{l.quantity} × {l.name}</span><b>{money(l.price*l.quantity)}</b></div>)}</div>
      {o.instructions&&<p className="order-note">Kitchen note: {o.instructions}</p>}
      <div className="order-time"><Clock3 size={14}/> {new Date(o.createdAt).toLocaleString()} · {o.verified?'Handover verified':'Handover pending'}</div>
      <div className="order-actions">
        {o.status==='notified'&&<><button className="btn primary small" disabled={busy} onClick={()=>void action(o,'accepted')}><Check size={15}/> Accept order</button><button className="btn secondary small" onClick={()=>{setReject(o.id);setReason('');}}>Reject</button></>}
        {o.status==='accepted'&&<button className="btn primary small" disabled={busy} onClick={()=>void action(o,'preparing')}><ChefHat size={15}/> Start preparing</button>}
        {o.status==='preparing'&&<button className="btn primary small" disabled={busy} onClick={()=>void action(o,'ready')}><PackageCheck size={15}/> Mark ready</button>}
        {o.status==='ready'&&<button className="btn primary small" disabled={busy} onClick={()=>void action(o,'out')}><Truck size={15}/> Out for delivery</button>}
        {o.status==='out' && (o.verified?<button className="btn primary small" disabled={busy} onClick={()=>void action(o,'delivered')}><Check size={15}/> Complete delivery</button>:
          <form className="otp-form" onSubmit={e=>{e.preventDefault();void verify(o.id);}}><input required inputMode="numeric" pattern="[0-9]{4}" maxLength={4} placeholder="4-digit OTP" value={codes[o.id]||''} onChange={e=>setCodes({...codes,[o.id]:e.target.value})}/><button className="btn primary small" disabled={busy}>Verify delivery OTP</button></form>)}
      </div>
    </article>)}</div>
    {!visible.length&&<Empty>No orders in this view. New customer orders appear here automatically.</Empty>}
    {reject&&<Modal title="Reject order" onClose={()=>setReject('')}><form onSubmit={e=>{e.preventDefault();const o=orders.find(x=>x.id===reject);if(o)void action(o,'rejected');}}><label className="block-label">Reason<textarea required value={reason} onChange={e=>setReason(e.target.value)} placeholder="Why is this order being rejected?"/></label><button className="btn primary full" disabled={busy}>Confirm rejection</button></form></Modal>}
  </div>;
}
