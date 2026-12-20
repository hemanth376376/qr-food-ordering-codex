export type Stage = 'placed' | 'notified' | 'accepted' | 'preparing' | 'ready' | 'out' | 'delivered' | 'rejected' | 'cancelled';
export const stages: Stage[] = ['placed','notified','accepted','preparing','ready','out','delivered'];
export const stageLabels: Record<Stage,string> = {
  placed:'Order placed', notified:'Vendor notified', accepted:'Order accepted', preparing:'Preparing food',
  ready:'Ready for delivery', out:'Out for delivery', delivered:'Delivered', rejected:'Rejected', cancelled:'Cancelled'
};
export type Station = { id:string; name:string; lat:number; lng:number; address:string };
export type Spot = { id:string; stationId:string; occupied:boolean };
export type Vendor = { id:string; name:string; kind:'cafe'|'restaurant'; cuisine:string; lat:number; lng:number; rating:number; minutes:number; fee:number; active:boolean };
export type MenuItem = { id:string; vendorId:string; name:string; category:string; description:string; price:number; minutes:number; vegetarian:boolean; available:boolean; image:string };
export type Vehicle = { registration:string; color:string; spotId:string; stationId:string; charging:string };
export type Line = { itemId:string; name:string; price:number; quantity:number };
export type Order = { id:string; vendorId:string; vehicle:Vehicle; lines:Line[]; instructions:string; fee:number; total:number; otp:string; verified:boolean; status:Stage; createdAt:string; updatedAt:string; history:{status:Stage; at:string}[]; reason?:string };
export type Store = { station:Station; spots:Spot[]; vendors:Vendor[]; menu:MenuItem[]; orders:Order[]; vehicles:Vehicle[]; revision:number };
export function distanceKm(a:{lat:number;lng:number}, b:{lat:number;lng:number}) {
  const rad = (n:number) => n * Math.PI / 180;
  const dLat=rad(b.lat-a.lat), dLng=rad(b.lng-a.lng);
  const h=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLng/2)**2;
  return 6371*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h));
}
export const money = (n:number) => '$' + n.toFixed(2);
export const isActive = (s:Stage) => !['delivered','rejected','cancelled'].includes(s);
export const colors = ['Pearl white','Midnight blue','Graphite','Electric red','Forest green','Silver'];
export const colorHex:Record<string,string> = {'Pearl white':'#e5e9ef','Midnight blue':'#477dff','Graphite':'#505b70','Electric red':'#ee505f','Forest green':'#36aa82','Silver':'#a9b8ca'};
