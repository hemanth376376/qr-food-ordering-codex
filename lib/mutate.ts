import { randomInt, randomUUID } from 'node:crypto';
import type { Action } from './actions';
import { distanceKm, stages, colors, type Store, type Stage } from './model';
const fail=(message:string):never=>{throw new Error(message)};
const clean=(v:unknown,max=100)=>typeof v==='string'?v.trim().slice(0,max):'';
export function mutate(s:Store,a:Action):Store {
  if(!a || typeof a.type!=='string') fail('Invalid action.');
  if(a.type==='place'){
    const v=a.vehicle;
    if(!v || v.stationId!==s.station.id || !s.spots.some(p=>p.id===v.spotId) || ![...colors,'Not specified'].includes(v.color) || !['Charging','Connected','Not charging','Not specified'].includes(v.charging)) fail('Choose a valid parking bay.');
    if(!Array.isArray(a.items) || !a.items.length || a.items.length>40) fail('Add food to your cart first.');
    const seen=new Set<string>();
    const lines=a.items.map(x=>{
      const m=s.menu.find(i=>i.id===x.id && i.available);
      if(!m || !Number.isInteger(x.quantity) || x.quantity<1 || x.quantity>20 || seen.has(x.id)) return fail('An item or quantity is unavailable.');
      seen.add(x.id); return {itemId:m.id,name:m.name,price:m.price,quantity:x.quantity};
    });
    const vendorId=s.menu.find(m=>m.id===lines[0].itemId)!.vendorId;
    if(lines.some(l=>s.menu.find(m=>m.id===l.itemId)!.vendorId!==vendorId)) fail('Order from one vendor at a time.');
    const vendor=s.vendors.find(p=>p.id===vendorId && p.active);
    if(!vendor || (vendor.kind==='restaurant' && distanceKm(s.station,vendor)>5)) return fail('This vendor is unavailable.');
    const now=new Date().toISOString(), fee=vendor.fee;
    const order={id:'CD-'+randomUUID().slice(0,8).toUpperCase(),vendorId,vehicle:{...v,registration:clean(v.registration,24).toUpperCase()},lines,instructions:clean(a.instructions,500),fee,total:Math.round((lines.reduce((n,l)=>n+l.price*l.quantity,0)+fee)*100)/100,otp:String(randomInt(1000,10000)),verified:false,status:'notified' as Stage,createdAt:now,updatedAt:now,history:[{status:'placed' as Stage,at:now},{status:'notified' as Stage,at:now}]};
    s.orders.unshift(order);
    s.spots.find(p=>p.id===v.spotId)!.occupied=true;
    if(order.vehicle.registration) s.vehicles=[order.vehicle,...s.vehicles.filter(x=>x.registration!==order.vehicle.registration)];
  } else if(a.type==='advance' || a.type==='verify'){
    const o=s.orders.find(x=>x.id===a.id); if(!o) return fail('Order not found.');
    const now=new Date().toISOString();
    if(a.type==='verify'){
      if(o.status!=='out' || clean(a.otp)!==o.otp) fail('The delivery code does not match or the order is not out for delivery.');
      o.verified=true; o.updatedAt=now;
    } else {
      const next=stages[stages.indexOf(o.status)+1];
      const terminal=['delivered','rejected','cancelled'].includes(o.status);
      const cancel=a.status==='cancelled' && !terminal && !!clean(a.reason);
      const reject=a.status==='rejected' && o.status==='notified' && !!clean(a.reason);
      if(!cancel && !reject && (terminal || a.status!==next || (a.status==='delivered' && !o.verified))) fail('This status change is unavailable.');
      o.status=a.status; o.updatedAt=now; o.history.push({status:a.status,at:now});
      if(cancel || reject) o.reason=clean(a.reason,300);
    }
  } else if(a.type==='spot'){
    const spot=s.spots.find(p=>p.id===a.id); if(!spot || typeof a.occupied!=='boolean') return fail('Spot not found.');
    spot.occupied=a.occupied;
  } else if(a.type==='addSpot'){
    const id=clean(a.id,12).toUpperCase();
    if(!/^[A-Z0-9]+$/.test(id) || s.spots.some(p=>p.id===id)) fail('Enter a unique spot code using letters and numbers.');
    s.spots.push({id,stationId:s.station.id,occupied:false});
  } else if(a.type==='vendor'){
    const v=a.vendor;
    if(!v || !clean(v.name) || !clean(v.cuisine) || !['cafe','restaurant'].includes(v.kind) || !Number.isFinite(v.lat) || !Number.isFinite(v.lng) || Math.abs(v.lat)>90 || Math.abs(v.lng)>180 || !Number.isFinite(v.fee) || v.fee<0 || !Number.isFinite(v.minutes) || v.minutes<1 || !Number.isFinite(v.rating) || v.rating<0 || v.rating>5 || typeof v.active!=='boolean') fail('Enter valid partner details.');
    const existing=s.vendors.find(p=>p.id===v.id);
    const value={...v,id:existing?existing.id:randomUUID(),name:clean(v.name),cuisine:clean(v.cuisine)};
    if(existing) Object.assign(existing,value); else s.vendors.push(value);
  } else if(a.type==='menuAvailability'){
    const m=s.menu.find(i=>i.id===a.id); if(!m || typeof a.available!=='boolean') return fail('Item not found.');
    m.available=a.available;
  } else if(a.type==='addMenu'){
    if(!s.vendors.some(v=>v.id===a.vendorId) || !clean(a.name) || !clean(a.category) || !Number.isFinite(a.price) || a.price<=0 || !Number.isFinite(a.minutes) || a.minutes<1) fail('Enter valid menu details.');
    s.menu.push({id:randomUUID(),vendorId:a.vendorId,name:clean(a.name),category:clean(a.category),description:'Freshly prepared at your selected partner.',price:a.price,minutes:a.minutes,vegetarian:!!a.vegetarian,available:true,image:'/food/photo-1546069901-ba9599a7e63c.webp'});
  } else fail('Unknown action.');
  s.revision++; return s;
}
