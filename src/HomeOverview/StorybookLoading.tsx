import {useEffect,useRef,useState} from 'react';
import {stories,storyFor,type StoryKind} from './story-scenes';
import {loadingRegistration} from './loading-registration';
import {loadingPosters} from './loading-posters';
import './StorybookLoading.css';
export type {StoryKind} from './story-scenes';
export {storyFor} from './story-scenes';

type FrameSet={frames:(HTMLImageElement|undefined)[];listeners:Set<()=>void>};
const frameCache=new Map<string,FrameSet>();
function getFrames(atlas:string){
 let cached=frameCache.get(atlas);if(cached){frameCache.delete(atlas);frameCache.set(atlas,cached);return cached}
 const entry:FrameSet={frames:Array(6),listeners:new Set()};frameCache.set(atlas,entry);
 // Retain only two idle decoded stories, rather than every room's large images.
 for(const [key,value] of frameCache)if(frameCache.size>2&&key!==atlas&&!value.listeners.size)frameCache.delete(key);
 const notify=()=>entry.listeners.forEach(listener=>listener());
 loadingPosters[atlas].forEach((src,i)=>{const poster=new Image();poster.onload=()=>{if(!entry.frames[i]){entry.frames[i]=poster;notify()}};poster.src=src});
 for(let i=0;i<6;i++){
  const load=(attempt=0)=>{const image=new Image();image.decoding='async';image.fetchPriority=i<2?'high':'low';
   image.onload=()=>{if(image.naturalWidth){entry.frames[i]=image;notify()}};
   image.onerror=()=>{if(attempt<2)setTimeout(()=>load(attempt+1),1000*(attempt+1))};
   image.src=`/illustrations/storybook-v4/${atlas}-${i}.webp`;
  };load();
 }
 return entry;
}

export function StorybookLoading({busy,label,error,onRetry,loaded,total,kind}:{busy:boolean;label:string;error?:string;onRetry?:()=>void;loaded?:number;total?:number;kind?:StoryKind;preview?:boolean}){
 const scene=kind||storyFor(label),story=stories[scene],atlas=story.atlas as keyof typeof loadingRegistration;
 const[visible,setVisible]=useState(busy||!!error),[leaving,setLeaving]=useState(false),[ready,setReady]=useState(false),[beat,setBeat]=useState(0),[count,setCount]=useState(0),[paused,setPaused]=useState(false);
 const playback=useRef({sequence:[0,1,2,3,4,5],cursor:0,elapsed:0,holding:false}),isPaused=useRef(false),reduced=useRef(false);
 const art=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{let timer:ReturnType<typeof setTimeout>;if(busy||error){setLeaving(false);setVisible(true)}else{setLeaving(true);timer=setTimeout(()=>setVisible(false),180)}return()=>clearTimeout(timer)},[busy,error]);
 useEffect(()=>{if(!visible)return;let alive=true,raf=0,last=0,decoded=false;setReady(false);setBeat(0);playback.current={sequence:[0,1,2,3,4,5],cursor:0,elapsed:0,holding:false};const media=matchMedia('(prefers-reduced-motion: reduce)'),preference=()=>{reduced.current=media.matches};preference();media.addEventListener('change',preference);
 const entry=getFrames(atlas),canvas=art.current,ctx=canvas?.getContext('2d');let lastImage:HTMLImageElement|undefined;
 const paint=()=>{if(!alive||!canvas||!ctx||!entry.frames[0])return;const requested=playback.current.sequence[playback.current.cursor],index=entry.frames[requested]?requested:entry.frames.findIndex(Boolean),image=entry.frames[index];if(!image||image===lastImage)return;
  ctx.clearRect(0,0,1570,1002);ctx.drawImage(image,0,0,1570,1002);
  // Same sRGB transform as the former SVG filter: .88 * image + .12 * paper.
  // Canvas compositing avoids mobile SVG-filter rendering/visibility issues.
  ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=.12;ctx.fillStyle='#eeeae1';ctx.fillRect(0,0,1570,1002);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  canvas.dataset.source=`${atlas}-${index}.webp`;canvas.dataset.resolution=image.naturalWidth<1570?'poster':'full';lastImage=image;if(!decoded){decoded=true;setReady(true)}
 };entry.listeners.add(paint);paint();
 const tick=(now:number)=>{const dt=last?Math.min((now-last)/1000,.25):0;last=now;if(decoded&&!document.hidden&&!isPaused.current){const state=playback.current;state.elapsed+=dt;const duration=reduced.current?.35:state.holding?.08:scene==='run'?.085:scene==='bed'?.16:.18;if(state.elapsed>=duration){state.elapsed=0;if(state.holding){state.sequence=[0,1,2,3,4,5];state.cursor=0;state.holding=false}else if(state.cursor<state.sequence.length-1)state.cursor++;else state.holding=true;setBeat(state.sequence[state.cursor])}}paint();raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);return()=>{alive=false;entry.listeners.delete(paint);cancelAnimationFrame(raf);media.removeEventListener('change',preference)}
 },[visible,scene,atlas]);
 function act(i:number){const sequence=[...story.targets[i].sequence];playback.current={sequence,cursor:0,elapsed:0,holding:false};setBeat(sequence[0]);setCount(n=>n+1)}
 if(!visible&&!busy&&!error)return null;
 const register=loadingRegistration[atlas];
 return <section className={`storybook-loading ${leaving&&!busy&&!error?'leaving':''}`} data-loading-busy={busy} data-loading-kind={scene} data-loading-interactions={count} data-story-step={beat} data-art-ready={ready} data-playback-paused={paused} aria-label={`${label}准备中`}>
  <button className="story-motion-toggle" aria-label={paused?'播放动画':'暂停动画'} onClick={()=>{isPaused.current=!isPaused.current;setPaused(isPaused.current)}}>{paused?'▷':'Ⅱ'}</button>
  <div className="story-vignette">
   <canvas ref={art} className="story-art-frame" width="1570" height="1002" aria-hidden="true"/>
   {ready&&story.targets.map((target,i)=>{const [sx,sy]=register.sourceBounds,[dx,dy]=register.contentBox,scale=register.scaleX;const left=(dx+(target.x/100*1570-sx)*scale)/1570*100,top=(dy+(target.y/100*1002-sy)*scale-120)/680*100;return <button key={target.name} className="story-touch" aria-label={target.name} style={{left:`${Math.max(0,Math.min(90,left))}%`,top:`${Math.max(0,Math.min(85,top))}%`,width:`${target.w*scale}%`,height:`${target.h*1002/680*scale}%`}} onClick={()=>act(i)}/>})}
  </div>
  <div className="story-load-status">{error?<button aria-label="重新加载" onClick={onRetry}>↻</button>:<><div className={`story-track ${total?'':'indeterminate'}`} role={total?'progressbar':undefined} aria-label="场景资源加载" aria-valuemin={total?0:undefined} aria-valuemax={total||undefined} aria-valuenow={total?loaded:undefined}><i style={total?{width:`${Math.max(3,Math.min(100,(loaded||0)/total*100))}%`}:undefined}/></div><span className="story-loading-label" role="status" aria-label="正在加载...">{Array.from('正在加载...').map((letter,i)=><span key={i} aria-hidden="true" style={{animationDelay:`${i*.09}s`}}>{letter}</span>)}</span></>}</div>
 </section>
}

