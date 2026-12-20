'use client';
import { MapContainer, TileLayer, Circle, Marker, Popup, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import { distanceKm, type Store, type Vendor } from '@/lib/model';
const stationIcon=L.divIcon({className:'map-pin station-pin',html:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15l2-6h12l2 6v4h-2v-2H6v2H4zM6 14h3m6 0h3"/></svg>',iconSize:[36,36],iconAnchor:[18,18]});
const vendorIcon=L.divIcon({className:'map-pin vendor-pin',html:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 10h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zm13 1h2a3 3 0 0 1 0 6h-3M8 3v4m5-4v4"/></svg>',iconSize:[30,30],iconAnchor:[15,15]});
export default function GeoMap({data,vendors,onSelect,admin=false}:{data:Store;vendors:Vendor[];onSelect?:(id:string)=>void;admin?:boolean}){
  const s=data.station;
  return <div className="map-frame"><MapContainer center={[s.lat,s.lng]} zoom={12} scrollWheelZoom={false} className="leaflet-map">
    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'/>
    <Circle center={[s.lat,s.lng]} radius={5000} pathOptions={{color:'#52dfff',weight:2,fillColor:'#3d91ef',fillOpacity:.12}}/>
    <Marker position={[s.lat,s.lng]} icon={stationIcon}><Tooltip>{s.name}</Tooltip><Popup><b>{s.name}</b><br/>{s.address}<br/>{data.spots.filter(p=>p.occupied).length} occupied spots{admin&&<><hr/>{data.spots.map(p=><div key={p.id}>{p.id}: {p.occupied?'Occupied':'Available'}</div>)}<hr/>{data.orders.filter(o=>o.status==='out').length} deliveries out</>}</Popup></Marker>
    {vendors.filter(v=>v.kind==='restaurant').map(v=><Marker key={v.id} position={[v.lat,v.lng]} icon={vendorIcon} eventHandlers={{click:()=>onSelect?.(v.id)}}>
      <Tooltip>{v.name}</Tooltip><Popup><b>{v.name}</b><br/>{v.cuisine} · {distanceKm(s,v).toFixed(1)} km<br/>★ {v.rating.toFixed(1)} · {v.minutes} min</Popup>
    </Marker>)}
  </MapContainer><div className="map-key"><span className="map-key-dot"/> 5 km service radius</div></div>;
}
