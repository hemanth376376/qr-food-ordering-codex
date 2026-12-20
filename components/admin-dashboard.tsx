'use client';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Activity, ArrowRight, BarChart3, CarFront, Check, CircleParking, Coffee, Download, Edit3, Map, MapPin, Package, Plus, Printer, QrCode, Search, Store as StoreIcon, Truck, Zap } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useStation } from './app-provider';
import { Empty, ErrorNote, Loading, Modal, PageTitle } from './ui';
import { MapView } from './map-view';
import { useQrOrigin, QrOriginSettings } from './qr-origin';
import { distanceKm, isActive, money, stageLabels, stages, type Order, type Stage, type Vendor } from '@/lib/model';
import type { Action } from '@/lib/actions';
type Tab='Overview'|'Station map'|'Orders'|'Partners'|'Parking & QR';
const tabs:Tab[]=['Overview','Station map','Orders','Partners','Parking & QR'];
const tabIcons=[BarChart3,Map,Package,StoreIcon,QrCode];
export default function AdminDashboard(){
  const {data,send}=useStation();
  const [tab,setTab]=useState<Tab>('Overview'),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const [query,setQuery]=useState(''),[status,setStatus]=useState('All'),[detail,setDetail]=useState('');
  const [reason,setReason]=useState(''),[otp,setOtp]=useState('');
  const [edit,setEdit]=useState<Vendor|null>(null),[menuVendor,setMenuVendor]=useState('');
  const [qr,setQr]=useState(''),[addSpot,setAddSpot]=useState(false),[spotInput,setSpotInput]=useState('');
  const {origin,saveOrigin}=useQrOrigin();
  const [menuName,setMenuName]=useState(''),[menuCategory,setMenuCategory]=useState('Mains'),[menuPrice,setMenuPrice]=useState(12),[menuMinutes,setMenuMinutes]=useState(12),[menuVeg,setMenuVeg]=useState(false);
  async function run(a:Action){setBusy(true);setError('');try{await send(a);return true;}catch(e){setError(e instanceof Error?e.message:'Update failed.');return false;}finally{setBusy(false);}}
  if(!data)return <div className="page-container"><Loading/></div>;
  const active=data.orders.filter(o=>isActive(o.status)), occupied=data.spots.filter(s=>s.occupied).length;
  const restaurants=data.vendors.filter(v=>v.active&&v.kind==='restaurant'&&distanceKm(data.station,v)<=5);
  const order=data.orders.find(o=>o.id===detail);
  const kitchen=data.vendors.find(v=>v.id===menuVendor);
  const qrUrl=(id:string)=>origin+'/customer?station='+encodeURIComponent(data.station.id)+'&spot='+encodeURIComponent(id)+'&scan=1';
  function download(id:string){
    const svg=document.getElementById('qr-preview');if(!svg)return;
    const blob=new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='charge-dine-'+id+'.svg';a.click();URL.revokeObjectURL(url);
  }
  function newPartner(){setEdit({id:'',name:'',kind:'restaurant',cuisine:'',lat:data!.station.lat,lng:data!.station.lng,rating:4.5,minutes:25,fee:3.5,active:true});}
  async function savePartner(e:FormEvent){e.preventDefault();if(edit&&await run({type:'vendor',vendor:edit}))setEdit(null);}
  const filtered=data.orders.filter(o=>(status==='All'||o.status===status)&&[o.id,o.vehicle.registration,o.vehicle.spotId,data.vendors.find(v=>v.id===o.vendorId)?.name||''].some(x=>x.toLowerCase().includes(query.toLowerCase())));
  const renderRows=(orders:Order[])=>orders.length?<div className="table-wrap"><table><thead><tr><th>Order</th><th>Kitchen</th><th>Bay</th><th>Status</th><th>Value</th><th/></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td><b>{o.id}</b><small>{new Date(o.createdAt).toLocaleString()}</small></td><td>{data.vendors.find(v=>v.id===o.vendorId)?.name}</td><td>Bay {o.vehicle.spotId}{o.vehicle.registration&&<small>{o.vehicle.registration}</small>}</td><td><span className={'status status-'+o.status}>{stageLabels[o.status]}</span></td><td>{money(o.total)}</td><td><button className="text-button" onClick={()=>{setDetail(o.id);setReason('');setOtp('');}}>Inspect <ArrowRight size={14}/></button></td></tr>)}</tbody></table></div>:<Empty>No matching orders.</Empty>;
  const mapPanel=<><div className="subheading"><h2>Live station map</h2><p>{data.station.name} · 5 km service area</p></div>
    <MapView data={data} vendors={restaurants} admin/>
    <div className="map-summary"><span><CircleParking size={16}/> {occupied} occupied spots</span><span><MapPin size={16}/> {restaurants.length} nearby partners</span><span><Truck size={16}/> {active.filter(o=>o.status==='out').length} deliveries out</span></div>
    {active.filter(o=>o.status==='out').map(o=><div className="notice" key={o.id}><Truck size={17}/><span>{o.id} → Bay {o.vehicle.spotId}{o.vehicle.registration&&' · '+o.vehicle.registration}</span><button onClick={()=>setDetail(o.id)}>Inspect</button></div>)}</>;
  return <div className="page-container">
    <PageTitle eyebrow="ADMIN WORKSPACE" title="Station control center" description="Monitor charging activity, kitchens and deliveries in one place." action={<Link className="btn secondary" href="/customer?station=station-01&spot=A01&scan=1"><QrCode size={17}/> Simulate QR scan</Link>}/>
    <div className="admin-tabs">{tabs.map((t,i)=>{const Icon=tabIcons[i];return <button key={t} className={tab===t?'selected':''} onClick={()=>{setTab(t);setError('');}}><Icon size={17}/>{t}</button>;})}</div>
    <ErrorNote message={error}/>
    {tab==='Overview'&&<>
      <div className="stats-grid four">
        {[{label:'Charging stations',value:1,icon:Zap},{label:'Occupied spots',value:occupied,icon:CarFront},{label:'Available spots',value:data.spots.length-occupied,icon:CircleParking},{label:'Active orders',value:active.length,icon:Activity},
          {label:'Completed orders',value:data.orders.filter(o=>o.status==='delivered').length,icon:Package},{label:'Partner restaurants',value:restaurants.length,icon:StoreIcon},{label:'Station cafés',value:data.vendors.filter(v=>v.kind==='cafe'&&v.active).length,icon:Coffee},{label:'Order value',value:money(data.orders.filter(o=>!['cancelled','rejected'].includes(o.status)).reduce((n,o)=>n+o.total,0)),icon:BarChart3}].map(x=><div className="stat-card" key={x.label}><x.icon size={19}/><span>{x.label}</span><strong>{x.value}</strong></div>)}
      </div>
      {mapPanel}<div className="subheading inline"><div><h2>Recent orders</h2><p>Latest activity across all kitchens.</p></div><button className="btn secondary small" onClick={()=>setTab('Orders')}>All orders <ArrowRight size={15}/></button></div>
      {renderRows(data.orders.slice(0,5))}
    </>}
    {tab==='Station map'&&mapPanel}
    {tab==='Orders'&&<>
      <div className="subheading"><h2>Order management</h2><p>Inspect, filter and update the full order history.</p></div>
      <div className="filter-row"><label className="search-field"><Search size={17}/><input placeholder="Search order, kitchen, vehicle or spot" value={query} onChange={e=>setQuery(e.target.value)}/></label>
        <label>Status<select value={status} onChange={e=>setStatus(e.target.value)}>{['All',...stages,'rejected','cancelled'].map(s=><option key={s} value={s}>{s==='All'?'All statuses':stageLabels[s as Stage]}</option>)}</select></label></div>
      {renderRows(filtered)}
    </>}
    {tab==='Partners'&&<>
      <div className="subheading inline"><div><h2>Partner management</h2><p>Manage kitchens, menus and service availability.</p></div><button className="btn primary" onClick={newPartner}><Plus size={17}/> Add partner</button></div>
      <div className="restaurant-grid">{data.vendors.map(v=><div className="panel partner-card" key={v.id}>
        <div className="order-card-head"><div className="square-icon purple-icon">{v.kind==='cafe'?<Coffee size={20}/>:<StoreIcon size={20}/>}</div><span className={'status '+(v.active?'status-delivered':'status-cancelled')}>{v.active?'Active':'Inactive'}</span></div>
        <h3>{v.name}</h3><p>{v.cuisine} · {v.kind==='cafe'?'Station café':distanceKm(data.station,v).toFixed(1)+' km'}</p>
        {v.kind==='restaurant'&&distanceKm(data.station,v)>5&&<small className="muted">Outside service radius</small>}
        <div className="summary-row"><span>Orders</span><b>{data.orders.filter(o=>o.vendorId===v.id).length}</b></div>
        <div className="summary-row"><span>Delivered sales</span><b>{money(data.orders.filter(o=>o.vendorId===v.id&&o.status==='delivered').reduce((n,o)=>n+o.total,0))}</b></div>
        <div className="order-actions"><button className="btn secondary small" onClick={()=>setEdit({...v})}><Edit3 size={14}/> Edit</button>
          <button className="btn secondary small" onClick={()=>setMenuVendor(v.id)}>Manage menu</button>
          <button className="text-button" disabled={busy} onClick={()=>void run({type:'vendor',vendor:{...v,active:!v.active}})}>{v.active?'Deactivate':'Activate'}</button></div>
      </div>)}</div>
    </>}
    {tab==='Parking & QR'&&<>
      <div className="subheading inline"><div><h2>Parking & QR codes</h2><p>Manage spot occupancy and print a unique code for each bay.</p></div><button className="btn primary" onClick={()=>setAddSpot(true)}><Plus size={17}/> Add spot</button></div>
      <div className="parking-grid">{data.spots.map(s=><div className="panel parking-card" key={s.id}>
        <div className="order-card-head"><div className="square-icon blue-icon"><CircleParking size={22}/></div><span className={'status '+(s.occupied?'status-preparing':'status-delivered')}>{s.occupied?'Occupied':'Available'}</span></div>
        <h3>Spot {s.id}</h3><p>{data.station.name}</p><small>{data.orders.filter(o=>o.vehicle.spotId===s.id).length} associated orders</small>
        <div className="order-actions"><button className="btn secondary small" onClick={()=>setQr(s.id)}><QrCode size={15}/> QR code</button>
          <button className="text-button" disabled={busy} onClick={()=>void run({type:'spot',id:s.id,occupied:!s.occupied})}>Mark {s.occupied?'available':'occupied'}</button>
          <button className="text-button" onClick={()=>{setQuery(s.id);setStatus('All');setTab('Orders');}}>Orders</button></div>
      </div>)}</div>
    </>}
    {order&&<Modal title={'Order '+order.id} onClose={()=>setDetail('')}>
      <div className="summary-row"><span>Status</span><b>{stageLabels[order.status]}</b></div><div className="summary-row"><span>Kitchen</span><b>{data.vendors.find(v=>v.id===order.vendorId)?.name}</b></div>
      {order.vehicle.registration&&<div className="summary-row"><span>Vehicle</span><b>{order.vehicle.registration} · {order.vehicle.color}</b></div>}<div className="summary-row"><span>Parking</span><b>{order.vehicle.spotId} · {data.station.name}</b></div>
      {order.lines.map(l=><div className="summary-row" key={l.itemId}><span>{l.quantity} × {l.name}</span><b>{money(l.price*l.quantity)}</b></div>)}
      {order.instructions&&<p>Instructions: {order.instructions}</p>}<div className="summary-row total"><span>Total</span><b>{money(order.total)}</b></div>
      <div className="history-list">{order.history.map((h,i)=><div key={i}><Check size={13}/> {stageLabels[h.status]} <small>{new Date(h.at).toLocaleTimeString()}</small></div>)}</div>
      {isActive(order.status)&&<>
        {order.status==='out'&&!order.verified?<form className="otp-form" onSubmit={async e=>{e.preventDefault();await run({type:'verify',id:order.id,otp});}}><input required placeholder="Delivery OTP" value={otp} onChange={e=>setOtp(e.target.value)}/><button className="btn secondary small">Verify</button></form>:
          <button className="btn secondary full" disabled={busy} onClick={()=>void run({type:'advance',id:order.id,status:stages[stages.indexOf(order.status)+1]})}>Advance to {stageLabels[stages[stages.indexOf(order.status)+1]]}</button>}
        <form className="cancel-form" onSubmit={async e=>{e.preventDefault();if(await run({type:'advance',id:order.id,status:'cancelled',reason})){setDetail('');setReason('');}}}><label>Cancellation reason<input required value={reason} onChange={e=>setReason(e.target.value)} placeholder="Enter reason"/></label><button className="btn secondary small" disabled={busy}>Cancel order</button></form>
      </>}<ErrorNote message={error}/>
    </Modal>}
    {edit&&<Modal title={edit.id?'Edit partner':'Add partner'} onClose={()=>setEdit(null)}><form onSubmit={e=>void savePartner(e)}><div className="form-grid">
      <label className="span-2">Partner name<input required value={edit.name} onChange={e=>setEdit({...edit,name:e.target.value})}/></label>
      <label>Type<select value={edit.kind} onChange={e=>setEdit({...edit,kind:e.target.value as Vendor['kind']})}><option value="restaurant">Restaurant</option><option value="cafe">Café</option></select></label>
      <label>Cuisine<input required value={edit.cuisine} onChange={e=>setEdit({...edit,cuisine:e.target.value})}/></label>
      {(['lat','lng','minutes','fee','rating'] as const).map(k=><label key={k}>{{lat:'Latitude',lng:'Longitude',minutes:'Delivery minutes',fee:'Delivery fee',rating:'Rating'}[k]}<input required type="number" step="any" value={edit[k]} onChange={e=>setEdit({...edit,[k]:Number(e.target.value)})}/></label>)}
    </div><ErrorNote message={error}/><button className="btn primary full" disabled={busy}>Save partner</button></form></Modal>}
    {menuVendor&&<Modal title={kitchen?.name+' menu'} onClose={()=>setMenuVendor('')}>
      <div className="menu-management">{data.menu.filter(m=>m.vendorId===menuVendor).map(m=><div className="summary-row" key={m.id}><span>{m.name} · {money(m.price)}</span><button className="text-button" disabled={busy} onClick={()=>void run({type:'menuAvailability',id:m.id,available:!m.available})}>{m.available?'Disable':'Enable'}</button></div>)}</div>
      <h3>Add menu item</h3><form onSubmit={async e=>{e.preventDefault();if(await run({type:'addMenu',vendorId:menuVendor,name:menuName,category:menuCategory,price:menuPrice,minutes:menuMinutes,vegetarian:menuVeg}))setMenuName('');}}>
        <div className="form-grid"><label className="span-2">Dish name<input required value={menuName} onChange={e=>setMenuName(e.target.value)}/></label><label>Category<input required value={menuCategory} onChange={e=>setMenuCategory(e.target.value)}/></label>
          <label>Price<input required type="number" min=".01" step=".01" value={menuPrice} onChange={e=>setMenuPrice(+e.target.value)}/></label><label>Prep minutes<input required type="number" min="1" value={menuMinutes} onChange={e=>setMenuMinutes(+e.target.value)}/></label>
          <label className="check-label"><input type="checkbox" checked={menuVeg} onChange={e=>setMenuVeg(e.target.checked)}/> Vegetarian</label></div>
        <ErrorNote message={error}/><button className="btn primary full" disabled={busy}>Add menu item</button></form>
    </Modal>}
    {addSpot&&<Modal title="Add parking spot" onClose={()=>setAddSpot(false)}><form onSubmit={async e=>{e.preventDefault();if(await run({type:'addSpot',id:spotInput})){setAddSpot(false);setSpotInput('');}}}><label className="block-label">Spot code<input required placeholder="e.g. A09" value={spotInput} onChange={e=>setSpotInput(e.target.value)}/></label><ErrorNote message={error}/><button className="btn primary full" disabled={busy}>Add spot</button></form></Modal>}
    {qr&&origin&&<><Modal title={'Parking QR · '+qr} onClose={()=>setQr('')}><div className="qr-preview"><QRCodeSVG id="qr-preview" value={qrUrl(qr)} size={210} level="M" bgColor="#ffffff" fgColor="#101827" marginSize={4}/></div>
      <p className="fine-print qr-link">{qrUrl(qr)}</p><QrOriginSettings origin={origin} onSave={saveOrigin}/><div className="form-actions"><button className="btn secondary" onClick={()=>download(qr)}><Download size={16}/> Download SVG</button><button className="btn primary" onClick={()=>window.print()}><Printer size={16}/> Print</button></div></Modal>
      <div className="print-sheet"><h1>Charge & Dine</h1><p>{data.station.name} · Parking {qr}</p><QRCodeSVG value={qrUrl(qr)} size={250} marginSize={4}/><p>Scan to order food to your vehicle</p></div></>}
  </div>;
}
