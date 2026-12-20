'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, ChevronDown, LayoutDashboard } from 'lucide-react';
import { useRef, type ReactNode } from 'react';
import { useStation } from './app-provider';
export function BrandMark(){
  return <svg viewBox="0 0 44 44" aria-hidden="true" className="brand-mark"><rect width="44" height="44" rx="13" fill="#b6fa58"/><path d="M24 6 11 24h9l-1 14 15-21h-10l3-11z" fill="#142019"/><path d="M8 31h6M31 9h5" stroke="#142019" strokeWidth="2" strokeLinecap="round"/></svg>;
}
export function Shell({children}:{children:ReactNode}){
  const path=usePathname(); const workspace=useRef<HTMLDetailsElement>(null);
  const {data,storageMode}=useStation();
  const incoming=data?.orders.filter(o=>o.status==='notified').length||0;
  const links=[['/vendor','Restaurant / Café'],['/admin','Admin dashboard']];
  const customer=path==='/customer';
  return <><header className="site-header"><div className="header-inner">
    {customer?<div className="brand"><BrandMark/><span>Charge <b>&</b> Dine<small>EV STATION PLATFORM</small></span></div>:
      <Link href="/" className="brand"><BrandMark/><span>Charge <b>&</b> Dine<small>EV STATION PLATFORM</small></span></Link>}
    {customer?<span className="header-caption">Food ordering</span>:
      <details className="workspace-menu" ref={workspace}><summary><LayoutDashboard size={17}/> Workspaces {incoming>0&&<span className="nav-count">{incoming}</span>} <ChevronDown size={15}/></summary>
        <nav>{links.map(([href,label])=><Link key={href} href={href} onClick={()=>{if(workspace.current)workspace.current.open=false;}}>{label}</Link>)}</nav>
      </details>}
  </div></header><main>{children}</main><footer className="site-footer"><div><BrandMark/><span>Charge & Dine</span></div><span><Activity size={14}/> {storageMode==='browser-demo'?'Browser demo · changes stay in this browser':'EV station platform'}</span></footer></>;
}
