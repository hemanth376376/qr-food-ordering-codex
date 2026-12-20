'use client';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronDown, Clock3, MapPin, Minus, Navigation, Plus, ShoppingBag, Star, UtensilsCrossed } from 'lucide-react';
import { useStation } from './app-provider';
import { Empty, ErrorNote, Loading } from './ui';
import { MapView } from './map-view';
import { distanceKm, money, stageLabels, stages, type Vendor } from '@/lib/model';

type Step='menu'|'restaurants'|'cart'|'tracking';
export default function Customer({station,spot,scanned}:{station?:string;spot?:string;scanned:boolean}){
  const {data,send}=useStation();
  const [step,setStep]=useState<Step>('menu');
  const [bay,setBay]=useState(spot||'');
  const [vendorId,setVendorId]=useState('cafe');
  const [cart,setCart]=useState<Record<string,number>>({});
  const [instructions,setInstructions]=useState('');
  const [category,setCategory]=useState('All');
  const [diet,setDiet]=useState('All');
  const [maxPrice,setMaxPrice]=useState(0);
  const [cuisine,setCuisine]=useState('All');
  const [selectedRestaurant,setSelectedRestaurant]=useState('');
  const [pendingVendor,setPendingVendor]=useState<Vendor|null>(null);
  const [orderId,setOrderId]=useState('');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  useEffect(()=>{const id=localStorage.getItem('charge-dine-order');if(id)setOrderId(id);},[]);
  useEffect(()=>{
    if(!data)return;
    if(bay && !data.spots.some(p=>p.id===bay))setBay('');
    if(!data.vendors.some(v=>v.id===vendorId&&v.active&&(v.kind==='cafe'||distanceKm(data.station,v)<=5))){
      const first=data.vendors.find(v=>v.active&&v.kind==='cafe')||data.vendors.find(v=>v.active&&distanceKm(data.station,v)<=5);
      if(first)setVendorId(first.id);
    }
  },[data,bay,vendorId]);
  const go=(s:Step)=>{setError('');setStep(s);window.scrollTo({top:0,behavior:'smooth'});};
  if(!data)return <div className="page-container"><Loading/></div>;
  const store=data;
  const linked=!!(scanned&&spot&&store.spots.some(p=>p.id===spot)&&(!station||station===store.station.id));
  const cafes=store.vendors.filter(v=>v.active&&v.kind==='cafe');
  const restaurants=store.vendors.filter(v=>v.active&&v.kind==='restaurant'&&distanceKm(store.station,v)<=5);
  const kitchens=[...cafes,...restaurants];
  const vendor=kitchens.find(v=>v.id===vendorId);
  const items=store.menu.filter(m=>m.vendorId===vendorId);
  const categories=['All',...new Set(items.map(m=>m.category))];
  const shown=items.filter(m=>(category==='All'||m.category===category)&&(diet==='All'||m.vegetarian===(diet==='Vegetarian'))&&(!maxPrice||m.price<=maxPrice));
  const lines=Object.entries(cart).map(([id,quantity])=>({item:store.menu.find(m=>m.id===id),quantity})).filter(x=>x.item&&x.quantity>0);
  const count=lines.reduce((n,l)=>n+l.quantity,0);
  const subtotal=lines.reduce((n,l)=>n+l.item!.price*l.quantity,0);
  const order=store.orders.find(o=>o.id===orderId);
  const visibleOrder=order&&(!linked||order.vehicle.spotId===spot)?order:undefined;
  const shownRestaurants=restaurants.filter(v=>cuisine==='All'||v.cuisine===cuisine);
  function switchKitchen(v:Vendor,clear=false){
    if(count&&v.id!==vendorId&&!clear){setPendingVendor(v);return;}
    if(clear)setCart({});
    setVendorId(v.id);setCategory('All');setDiet('All');setMaxPrice(0);setPendingVendor(null);go('menu');
  }
  function changeQty(id:string,delta:number){
    setCart(old=>{const next={...old};next[id]=Math.max(0,Math.min(20,(next[id]||0)+delta));if(!next[id])delete next[id];return next;});
  }
  async function place(){
    if(!bay||!store.spots.some(p=>p.id===bay)){setError('Choose your parking bay before placing the order.');return;}
    setBusy(true);setError('');
    try{
      const next=await send({type:'place',vehicle:{registration:'',color:'Not specified',charging:'Not specified',stationId:store.station.id,spotId:bay},
        items:lines.map(l=>({id:l.item!.id,quantity:l.quantity})),instructions});
      const id=next.orders[0].id;setOrderId(id);localStorage.setItem('charge-dine-order',id);
      setCart({});setInstructions('');go('tracking');
    }catch(e){setError(e instanceof Error?e.message:'Could not place order.');}finally{setBusy(false);}
  }
  const stageIndex=visibleOrder?stages.indexOf(visibleOrder.status):-1;
  return <div className={'page-container customer-menu '+(count&&step==='menu'?'has-cart':'')}>
    <div className="customer-heading">
      <div><div className="eyebrow"><span/> FOOD ORDERING</div>
        <h1>{step==='menu'?'Food menu':step==='restaurants'?'Nearby restaurants':step==='cart'?'Review your order':'Order tracking'}</h1>
        <p><MapPin size={15}/> {store.station.name} {bay&&<> · Bay {bay}</>}</p></div>
      {visibleOrder&&step==='menu'&&<button className="text-button" onClick={()=>go('tracking')}><Navigation size={16}/> Track last order</button>}
    </div>
    <ErrorNote message={error}/>
    {step==='menu'&&<>
      <div className="menu-toolbar">
        <label className="kitchen-select">Choose a kitchen
          <select value={vendorId} onChange={e=>{
            if(e.target.value==='__map'){go('restaurants');return;}
            const v=kitchens.find(k=>k.id===e.target.value);if(v)switchKitchen(v);
          }}>
            <optgroup label="Station cafés">{cafes.map(v=><option key={v.id} value={v.id}>{v.name}</option>)}</optgroup>
            <optgroup label="Nearby restaurants">{restaurants.map(v=><option key={v.id} value={v.id}>{v.name}</option>)}</optgroup>
            <option value="__map">Explore restaurants on map</option>
          </select>
        </label>
        <details className="menu-options"><summary>Menu options <ChevronDown size={16}/></summary>
          <div className="options-content">
            <label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
            <label>Diet<select value={diet} onChange={e=>setDiet(e.target.value)}>{['All','Vegetarian','Non-vegetarian'].map(c=><option key={c}>{c}</option>)}</select></label>
            <label>Max price<select value={maxPrice} onChange={e=>setMaxPrice(+e.target.value)}>{[0,10,15,20].map(n=><option key={n} value={n}>{n?money(n):'Any'}</option>)}</select></label>
          </div>
        </details>
      </div>
      {pendingVendor&&<div className="notice"><span>Switching kitchens will clear your current cart.</span>
        <button onClick={()=>switchKitchen(pendingVendor,true)}>Clear and switch</button>
        <button onClick={()=>setPendingVendor(null)}>Cancel</button></div>}
      <div className="subheading"><h2>{vendor?.name||'Kitchen'}</h2><p>{vendor?.cuisine} · ~{vendor?.minutes} min · {vendor?.fee?money(vendor.fee)+' delivery fee':'No delivery fee'}</p></div>
      <div className="menu-grid">{shown.map(m=><article className="food-card" key={m.id}>
        <div className="food-photo" style={{backgroundImage:'url("'+m.image+'")'}}><span>{m.vegetarian?'Vegetarian':'Kitchen special'}</span></div>
        <div className="food-body"><div className="food-meta">{m.category} <span><Clock3 size={13}/> {m.minutes} min</span></div>
          <h3>{m.name}</h3><p>{m.description}</p>
          <div className="food-bottom"><strong>{money(m.price)}</strong>
            {!m.available?<span className="muted">Unavailable</span>:cart[m.id]?<div className="qty">
              <button aria-label={'Remove one '+m.name} onClick={()=>changeQty(m.id,-1)}><Minus size={14}/></button>{cart[m.id]}
              <button aria-label={'Add one '+m.name} onClick={()=>changeQty(m.id,1)}><Plus size={14}/></button></div>:
              <button className="btn small" onClick={()=>changeQty(m.id,1)}><Plus size={15}/> Add</button>}
          </div>
        </div>
      </article>)}</div>
      {!shown.length&&<Empty>No dishes match this menu selection.</Empty>}
      {count>0&&<div className="cart-dock"><button className="btn primary" onClick={()=>go('cart')}><ShoppingBag size={18}/> Review cart · {count} {count===1?'item':'items'} · {money(subtotal)} <ArrowRight size={17}/></button></div>}
    </>}
    {step==='restaurants'&&<>
      <div className="menu-toolbar"><label> Cuisine<select value={cuisine} onChange={e=>setCuisine(e.target.value)}>
        {['All',...new Set(restaurants.map(v=>v.cuisine))].map(c=><option key={c}>{c}</option>)}</select></label></div>
      <MapView data={store} vendors={shownRestaurants} onSelect={setSelectedRestaurant}/>
      {shownRestaurants.filter(v=>v.id===selectedRestaurant).map(v=><div className="notice" key={v.id}><MapPin size={17}/><span>{v.name} · {v.cuisine}</span><button onClick={()=>switchKitchen(v)}>Open menu <ArrowRight size={15}/></button></div>)}
      <div className="restaurant-grid">{shownRestaurants.map(v=><button className="restaurant-card" key={v.id} onClick={()=>switchKitchen(v)}>
        <span className="restaurant-icon"><UtensilsCrossed size={19}/></span><div><h3>{v.name}</h3><p>{v.cuisine} · {distanceKm(store.station,v).toFixed(1)} km</p>
        <small><Star size={13}/> {v.rating} · {v.minutes} min</small></div></button>)}</div>
      {pendingVendor&&<div className="notice"><span>Clear your cart to switch kitchens.</span><button onClick={()=>switchKitchen(pendingVendor,true)}>Clear and switch</button><button onClick={()=>setPendingVendor(null)}>Cancel</button></div>}
      <button className="back-link" onClick={()=>go('menu')}><ArrowLeft size={16}/> Back to menu</button>
    </>}
    {step==='cart'&&<div className="two-col">
      <div className="panel form-panel"><div className="panel-heading"><div className="square-icon blue-icon"><ShoppingBag size={21}/></div><div><h2>Your cart</h2><p>{vendor?.name}</p></div></div>
        {lines.map(({item,quantity})=><div className="cart-line" key={item!.id}><div><strong>{item!.name}</strong><small>{money(item!.price)} each</small></div>
          <div className="qty"><button aria-label="Remove one" onClick={()=>changeQty(item!.id,-1)}><Minus size={14}/></button>{quantity}<button aria-label="Add one" onClick={()=>changeQty(item!.id,1)}><Plus size={14}/></button></div>
          <b>{money(item!.price*quantity)}</b></div>)}
        {!count&&<Empty>Your cart is empty.</Empty>}
        <details className="menu-options notes-options"><summary>Preparation notes (optional) <ChevronDown size={16}/></summary>
          <label className="block-label">Kitchen instructions<textarea maxLength={500} value={instructions} onChange={e=>setInstructions(e.target.value)} placeholder="Add a note for the kitchen"/></label>
        </details>
        <button className="back-link" onClick={()=>go('menu')}><ArrowLeft size={16}/> Back to menu</button>
      </div>
      <div className="panel form-panel"><h2>Order summary</h2>
        <div className="summary-row"><span>Station</span><b>{store.station.name}</b></div>
        {linked?<div className="summary-row"><span>Delivery bay</span><b>{bay}</b></div>:
          <label className="block-label">Delivery bay<select value={bay} onChange={e=>setBay(e.target.value)} required>
            <option value="">Choose your bay</option>{store.spots.map(p=><option key={p.id}>{p.id}</option>)}</select></label>}
        <div className="summary-row"><span>Food subtotal</span><b>{money(subtotal)}</b></div>
        <div className="summary-row"><span>Delivery fee</span><b>{money(vendor?.fee||0)}</b></div>
        <div className="summary-row total"><span>Total</span><b>{money(subtotal+(vendor?.fee||0))}</b></div>
        <button className="btn primary full" disabled={!count||busy||!bay} onClick={()=>void place()}>{busy?'Placing order…':'Place order'} <ArrowRight size={17}/></button>
      </div>
    </div>}
    {step==='tracking'&&visibleOrder&&<div className="two-col">
      <div className="panel form-panel"><div className="panel-heading"><div className="square-icon green-icon"><CheckCircle2 size={22}/></div>
        <div><h2>Order tracking</h2><p>{visibleOrder.id} · {stageLabels[visibleOrder.status]}</p></div></div>
        {['cancelled','rejected'].includes(visibleOrder.status)?<div className="notice">{stageLabels[visibleOrder.status]} · {visibleOrder.reason}</div>:
          <div className="timeline">{stages.map((s,i)=><div key={s} className={'timeline-item '+(i<=stageIndex?'reached':'')}><span>{i<stageIndex?<Check size={13}/>:i+1}</span>
            <div><b>{stageLabels[s]}</b>{i===stageIndex&&<small>Current status</small>}</div></div>)}</div>}
      </div>
      <div className="panel form-panel"><div className="otp-box"><small>DELIVERY CODE</small><strong>{visibleOrder.otp}</strong><p>Share this code with staff when your food arrives.</p></div>
        <div className="summary-row"><span>Kitchen</span><b>{store.vendors.find(v=>v.id===visibleOrder.vendorId)?.name}</b></div>
        <div className="summary-row"><span>Delivery bay</span><b>{visibleOrder.vehicle.spotId}</b></div>
        {visibleOrder.lines.map(l=><div className="summary-row" key={l.itemId}><span>{l.quantity} × {l.name}</span><b>{money(l.price*l.quantity)}</b></div>)}
        <div className="summary-row total"><span>Total</span><b>{money(visibleOrder.total)}</b></div>
        <button className="btn secondary full" onClick={()=>go('menu')}>Back to menu</button>
      </div>
    </div>}
  </div>;
}
