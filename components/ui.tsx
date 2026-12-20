'use client';
import { AlertCircle, LoaderCircle, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useStation } from './app-provider';
export function Loading(){
  const {error,refresh}=useStation();
  return <div className="loading-panel">{error?<><AlertCircle size={22}/><p>{error}</p><button className="btn secondary" onClick={()=>void refresh()}>Retry</button></>:<><LoaderCircle className="spin" size={25}/><p>Loading station workspace…</p></>}</div>;
}
export function Modal({title,children,onClose}:{title:string;children:ReactNode;onClose:()=>void}){
  return <div className="modal-backdrop" onMouseDown={onClose}><section className="modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={e=>e.stopPropagation()}><div className="modal-head"><h2>{title}</h2><button className="icon-button" aria-label="Close" onClick={onClose}><X size={20}/></button></div>{children}</section></div>;
}
export function ErrorNote({message}:{message:string}){return message?<div className="error-note" role="alert"><AlertCircle size={17}/>{message}</div>:null;}
export function PageTitle({eyebrow,title,description,action}:{eyebrow:string;title:string;description:string;action?:ReactNode}){
  return <div className="page-title"><div><div className="eyebrow"><span/> {eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}
export function Empty({children}:{children:ReactNode}){return <div className="empty">{children}</div>;}
