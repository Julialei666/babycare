import React,{useEffect,useRef,useState} from 'react';
import './ToyFlipGallery.css';
type Props={front:React.ReactNode;back:React.ReactNode;name:string;onSelect?:()=>void;selectLabel?:string;previewControls?:boolean};
/** Spring-driven Y flip, pointer tilt and a restrained moving highlight. */
export function FlipCard({front,back,name,onSelect,selectLabel,previewControls=false}:Props){
 const[flipped,setFlipped]=useState(false),frame=useRef<HTMLDivElement>(null),shell=useRef<HTMLDivElement>(null),angle=useRef(0),velocity=useRef(0),raf=useRef(0),drag=useRef<{x:number;y:number;moving:boolean}|null>(null),suppress=useRef(false),instant=useRef(false);
 useEffect(()=>{const el=frame.current;if(!el)return;const goal=flipped?180:0,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced||instant.current){angle.current=goal;velocity.current=0;el.style.transform=`rotateY(${goal}deg)`;instant.current=false;return}
  let last=performance.now();const tick=(now:number)=>{const dt=Math.min((now-last)/1000,.025);last=now;velocity.current+=((goal-angle.current)*170-velocity.current*20)*dt;angle.current+=velocity.current*dt;el.style.transform=`rotateY(${angle.current}deg)`;if(Math.abs(goal-angle.current)>.02||Math.abs(velocity.current)>.03)raf.current=requestAnimationFrame(tick);else{angle.current=goal;velocity.current=0;el.style.transform=`rotateY(${goal}deg)`}};raf.current=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf.current)
 },[flipped]);
 const reset=()=>{const el=shell.current;if(el){el.style.setProperty('--tilt-x','0deg');el.style.setProperty('--tilt-y','0deg');el.style.setProperty('--hover-scale','1');el.style.setProperty('--glare-opacity','0')}};
 return <div className={'toy-flip-card'+(onSelect?' toy-flip-selectable':'')} ref={shell} role={onSelect||previewControls?'group':'button'} tabIndex={onSelect||previewControls?undefined:0} aria-pressed={onSelect||previewControls?undefined:flipped} aria-label={onSelect||previewControls?name:`${name}，${flipped?'返回玩具正面':'翻面查看玩法与能力'}`} data-flipped={flipped}
  onClick={e=>{if((e.target as Element).closest('a'))return;if(onSelect){if(!suppress.current)onSelect();suppress.current=false;return}if(suppress.current){suppress.current=false;return}setFlipped(v=>!v)}}
  onKeyDown={e=>{if(onSelect||previewControls)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();instant.current=true;setFlipped(v=>!v)}else if(flipped&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();shell.current?.querySelector('.toy-back-content')?.scrollBy({top:e.key==='ArrowDown'?40:-40})}}}
  onPointerDown={e=>{drag.current={x:e.clientX,y:e.clientY,moving:false};suppress.current=false}}
  onPointerMove={e=>{const el=shell.current;if(!el)return;if(drag.current&&Math.abs(e.clientY-drag.current.y)>8)suppress.current=true;if(!onSelect&&drag.current&&Math.abs(e.clientX-drag.current.x)>10&&Math.abs(e.clientX-drag.current.x)>Math.abs(e.clientY-drag.current.y)){drag.current.moving=true;el.setPointerCapture(e.pointerId)}
   if(e.pointerType==='touch'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
   el.style.setProperty('--tilt-x',`${(0.5-y)*24}deg`);el.style.setProperty('--tilt-y',`${(x-.5)*24}deg`);el.style.setProperty('--hover-scale','1.03');el.style.setProperty('--glare-x',`${x*100}%`);el.style.setProperty('--glare-y',`${y*100}%`);el.style.setProperty('--glare-opacity','.22')
  }} onPointerUp={e=>{const d=drag.current;drag.current=null;if(d?.moving&&Math.abs(e.clientX-d.x)>28){suppress.current=true;setFlipped(v=>!v)}if(shell.current?.hasPointerCapture(e.pointerId))shell.current.releasePointerCapture(e.pointerId)}} onPointerCancel={()=>{drag.current=null;suppress.current=true;reset()}} onPointerLeave={()=>{reset();if(!drag.current?.moving)drag.current=null}} onBlur={reset}>
   <div className="toy-flip-tilt"><div className="toy-flip-inner" ref={frame}>
    <div className="toy-flip-face toy-flip-front" aria-hidden={flipped} inert={flipped}>{front}</div>
    <div className="toy-flip-face toy-flip-back" aria-hidden={!flipped} inert={!flipped}>{back}</div>
   </div><span className="toy-flip-glare" aria-hidden="true"/></div>
   {(onSelect||previewControls)&&<><button className="growth-card-enter" aria-label={selectLabel||(onSelect?`开始一起玩 · ${name}`:`翻面查看 · ${name}`)} tabIndex={previewControls&&flipped?-1:0} onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();if(onSelect)onSelect();else{setFlipped(v=>!v);reset()}}}/><button className="growth-card-flip" aria-label={`${flipped?'返回正面':'翻面了解玩法'} · ${name}`} aria-pressed={flipped} onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();setFlipped(v=>!v);reset()}}><span aria-hidden="true">↻</span><span className="sr-only">翻转</span></button></>}
 </div>
}
