import React,{useEffect,useRef} from 'react';
import {useFrame,useThree,type ThreeEvent} from '@react-three/fiber';
import * as T from 'three';
import {prepareObjectOutlines,animateObjectOutlines,restoreObjectOutlines,type ObjectOutline} from './SofaHover';
/** For authored wall decorations and family frames outside imported room assets. */
export function ObjectHoverFeedback({children,disabled=false}:{children:React.ReactNode;disabled?:boolean}){
 const ref=useRef<T.Group>(null),entries=useRef<ObjectOutline[]>([]),active=useRef(''),{gl}=useThree();
 const key=(o:T.Object3D)=>{while(o.parent&&o.parent!==ref.current&&!o.userData.wallDecorItem&&!o.name.startsWith('Family_Artwork_'))o=o.parent;return o.uuid};
 useEffect(()=>{if(!ref.current)return;entries.current=prepareObjectOutlines(ref.current,key);return()=>{restoreObjectOutlines(entries.current);for(const e of entries.current){e.outline.removeFromParent();(e.outline.material as T.Material).dispose();if(e.outline instanceof T.LineSegments)e.outline.geometry.dispose()}gl.domElement.style.cursor=''}},[gl]);
 useEffect(()=>{if(disabled){active.current='';restoreObjectOutlines(entries.current);gl.domElement.style.cursor=''}},[disabled,gl]);
 useFrame((_,dt)=>{const blocked=disabled||!!document.querySelector('.care-experience,.nursery-experience,.bathroom-experience,.growth-games,.toy-gallery,dialog[open]');if(blocked){active.current='';restoreObjectOutlines(entries.current);return}animateObjectOutlines(entries.current,active.current,dt,matchMedia('(prefers-reduced-motion: reduce)').matches)});
 return <group ref={ref} onPointerOver={(e:ThreeEvent<PointerEvent>)=>{if(disabled||e.pointerType==='touch')return;e.stopPropagation();const next=key(e.object);if(!entries.current.some(x=>x.key===next)&&ref.current){restoreObjectOutlines(entries.current);entries.current=prepareObjectOutlines(ref.current,key)}active.current=next;gl.domElement.style.cursor='pointer'}} onPointerOut={()=>{active.current='';gl.domElement.style.cursor=''}}>{children}</group>
}
