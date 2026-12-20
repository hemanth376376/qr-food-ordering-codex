'use client';
import dynamic from 'next/dynamic';
import type { Store, Vendor } from '@/lib/model';
const Map=dynamic(()=>import('./geo-map'),{ssr:false,loading:()=> <div className="map-frame map-loading">Loading map…</div>});
export function MapView(props:{data:Store;vendors:Vendor[];onSelect?:(id:string)=>void;admin?:boolean}){return <Map {...props}/>;}
