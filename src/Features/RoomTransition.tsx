import {useCallback,useEffect,useRef,useState} from 'react';
import './RoomTransition.css';
export function useRoomTransition(){
 const[phase,setPhase]=useState<'idle'|'out'|'waiting'|'in'>('idle'),[label,setLabel]=useState('');const timers=useRef<ReturnType<typeof setTimeout>[]>([]),generation=useRef(0);
 const clear=()=>{timers.current.forEach(clearTimeout);timers.current=[]};
 useEffect(()=>()=>{generation.current++;clear()},[]);
 const changeScene=useCallback((apply:()=>void,name:string)=>{clear();const ticket=++generation.current;setLabel(name);setPhase('out');
 const enter=()=>{if(ticket!==generation.current)return;apply();setPhase('waiting');const check=()=>{if(ticket!==generation.current)return;const scene=document.querySelector('.house-3d'),loader=scene?.querySelector('.storybook-loading');const ready=scene?.getAttribute('data-scene-ready')==='true'||loader?.getAttribute('data-art-ready')==='true'||!!scene?.getAttribute('data-load-error');if(ready){setPhase('in');timers.current.push(setTimeout(()=>{if(ticket===generation.current)setPhase('idle')},160))}else timers.current.push(setTimeout(check,50))};timers.current.push(setTimeout(check,60))};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)enter();else timers.current.push(setTimeout(enter,190));
 },[]);
 const sceneTransition=<div className={`room-switch-overlay ${phase==='out'||phase==='waiting'?'covering':phase==='in'?'revealing':''}`} data-transition-phase={phase} aria-hidden={phase==='idle'}></div>;
 return{changeScene,sceneTransition};
}
