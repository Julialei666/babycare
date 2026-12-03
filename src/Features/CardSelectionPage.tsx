import React,{useEffect,useRef} from 'react';
import './CardSelectionPage.css';
/** Shared full-stage selection surface. Geometry follows the toy basket gallery. */
export function CardSelectionPage({title,eyebrow,onBack,children,footer,actions,backdrop,className='',attributes={}}:{title:string;eyebrow?:React.ReactNode;onBack:()=>void;children:React.ReactNode;footer?:React.ReactNode;actions?:React.ReactNode;backdrop?:React.ReactNode;className?:string;attributes?:Record<string,string|number|boolean>}){
 const heading=useRef<HTMLHeadingElement>(null),scroll=useRef<HTMLDivElement>(null),back=useRef(onBack);back.current=onBack;
 useEffect(()=>{const opener=document.activeElement as HTMLElement|null;const esc=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')){e.preventDefault();e.stopImmediatePropagation();back.current()}};window.addEventListener('keydown',esc,true);return()=>{window.removeEventListener('keydown',esc,true);if(opener?.isConnected)opener.focus({preventScroll:true})}},[]);
 useEffect(()=>{scroll.current?.scrollTo({top:0});heading.current?.focus({preventScroll:true})},[title]);
 return <section className={'card-selection-page '+className} aria-label={title} {...attributes}>{backdrop}<button className="interaction-back" aria-label="返回" onClick={onBack}>← 返回</button><header className="card-selection-heading">{eyebrow&&<p>{eyebrow}</p>}<h1 ref={heading} tabIndex={-1}>{title}</h1></header>{actions&&<div className="card-selection-actions">{actions}</div>}<div ref={scroll} className="card-selection-scroll"><div className="card-selection-content">{children}</div></div>{footer&&<div className="card-selection-footer">{footer}</div>}</section>
}
