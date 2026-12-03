import {useEffect,useRef,useState,useId} from 'react';
import {stories,storyFor,type StoryKind} from './story-scenes';
import {loadingRegistration} from './loading-registration';
import './StorybookLoading.css';
export type {StoryKind} from './story-scenes';
export {storyFor} from './story-scenes';

const frameCache=new Map<string,Promise<HTMLImageElement[]>>();
function getFrames(atlas:string){let cached=frameCache.get(atlas);if(!cached){cached=Promise.all(Array.from({length:6},(_,i)=>new Promise<HTMLImageElement>((resolve,reject)=>{const image=new Image();image.onload=()=>{if(typeof image.decode!=='function'){resolve(image);return}image.decode().then(()=>resolve(image),()=>image.naturalWidth?resolve(image):reject(new Error('Frame decode failed')))};image.onerror=reject;image.src=`/illustrations/storybook-v4/${atlas}-${i}.webp`})));frameCache.set(atlas,cached);cached.catch(()=>frameCache.delete(atlas))}return cached}

export function StorybookLoading({busy,label,error,onRetry,loaded,total,kind}:{busy:boolean;label:string;error?:string;onRetry?:()=>void;loaded?:number;total?:number;kind?:StoryKind;preview?:boolean}){
 const toneId=useId().replace(/:/g,'');
 const scene=kind||storyFor(label),story=stories[scene],atlas=story.atlas as keyof typeof loadingRegistration;
 const[visible,setVisible]=useState(busy||!!error),[leaving,setLeaving]=useState(false),[ready,setReady]=useState(false),[beat,setBeat]=useState(0),[count,setCount]=useState(0),[paused,setPaused]=useState(false);
 const playback=useRef({sequence:[0,1,2,3,4,5],cursor:0,elapsed:0,holding:false}),isPaused=useRef(false),reduced=useRef(false);
 useEffect(()=>{let timer:ReturnType<typeof setTimeout>;if(busy||error){setLeaving(false);setVisible(true)}else{setLeaving(true);timer=setTimeout(()=>setVisible(false),180)}return()=>clearTimeout(timer)},[busy,error]);
 useEffect(()=>{if(!visible)return;let alive=true,raf=0,last=0,decoded=false;setReady(false);setBeat(0);playback.current={sequence:[0,1,2,3,4,5],cursor:0,elapsed:0,holding:false};const media=matchMedia('(prefers-reduced-motion: reduce)'),preference=()=>{reduced.current=media.matches};preference();media.addEventListener('change',preference);
 getFrames(atlas).then(()=>{if(alive){decoded=true;setReady(true)}}).catch(()=>{if(alive)setReady(false)});
 const tick=(now:number)=>{const dt=last?Math.min((now-last)/1000,.25):0;last=now;if(decoded&&!document.hidden&&!isPaused.current){const state=playback.current;state.elapsed+=dt;const duration=reduced.current?.35:state.holding?.08:scene==='run'?.085:scene==='bed'?.16:.18;if(state.elapsed>=duration){state.elapsed=0;if(state.holding){state.sequence=[0,1,2,3,4,5];state.cursor=0;state.holding=false}else if(state.cursor<state.sequence.length-1)state.cursor++;else state.holding=true;setBeat(state.sequence[state.cursor])}}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);return()=>{alive=false;cancelAnimationFrame(raf);media.removeEventListener('change',preference)}
 },[visible,scene,atlas]);
 function act(i:number){const sequence=[...story.targets[i].sequence];playback.current={sequence,cursor:0,elapsed:0,holding:false};setBeat(sequence[0]);setCount(n=>n+1)}
 if(!visible&&!busy&&!error)return null;
 const register=loadingRegistration[atlas];
 return <section className={`storybook-loading ${leaving&&!busy&&!error?'leaving':''}`} data-loading-busy={busy} data-loading-kind={scene} data-loading-interactions={count} data-story-step={beat} data-art-ready={ready} data-playback-paused={paused} aria-label={`${label}准备中`}>
  <svg aria-hidden="true" width="0" height="0" style={{position:'absolute',pointerEvents:'none'}}><defs><filter id={toneId} colorInterpolationFilters="sRGB"><feComponentTransfer><feFuncR type="linear" slope=".88" intercept=".112"/><feFuncG type="linear" slope=".88" intercept=".11011765"/><feFuncB type="linear" slope=".88" intercept=".10588235"/></feComponentTransfer></filter></defs></svg>
  <button className="story-motion-toggle" aria-label={paused?'播放动画':'暂停动画'} aria-pressed={!paused} onClick={()=>{isPaused.current=!isPaused.current;setPaused(isPaused.current)}}>{paused?'▷':'Ⅱ'}</button>
  <div className="story-vignette">
   {ready&&Array.from({length:6},(_,i)=><img key={`${atlas}-${i}`} className="story-art-frame" style={{filter:`url(#${toneId})`,visibility:beat===i?'visible':'hidden'}} src={`/illustrations/storybook-v4/${atlas}-${i}.webp`} width="1570" height="1002" alt="" draggable={false} data-active={beat===i} data-source={`${atlas}-${i}.webp`}/>)}
   {ready&&story.targets.map((target,i)=>{const [sx,sy]=register.sourceBounds,[dx,dy]=register.contentBox,scale=register.scaleX;const left=(dx+(target.x/100*1570-sx)*scale)/1570*100,top=(dy+(target.y/100*1002-sy)*scale-120)/680*100;return <button key={target.name} className="story-touch" aria-label={target.name} style={{left:`${Math.max(0,Math.min(90,left))}%`,top:`${Math.max(0,Math.min(85,top))}%`,width:`${target.w*scale}%`,height:`${target.h*1002/680*scale}%`}} onClick={()=>act(i)}/>})}
  </div>
  <div className="story-load-status">{error?<button aria-label="重新加载" onClick={onRetry}>↻</button>:<><div className={`story-track ${total?'':'indeterminate'}`} role={total?'progressbar':undefined} aria-label="场景资源加载" aria-valuemin={total?0:undefined} aria-valuemax={total||undefined} aria-valuenow={total?loaded:undefined}><i style={total?{width:`${Math.max(3,Math.min(100,(loaded||0)/total*100))}%`}:undefined}/></div><span className="story-loading-label" role="status" aria-label="正在加载...">{Array.from('正在加载...').map((letter,i)=><span key={i} aria-hidden="true" style={{animationDelay:`${i*.09}s`}}>{letter}</span>)}</span></>}</div>
 </section>
}

