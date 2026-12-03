import React,{useEffect,useMemo,useRef,useState} from 'react';
import {useFrame,useThree,type ThreeEvent} from '@react-three/fiber';
import * as T from 'three';
import {KeyframeBaby,loadBabyFrames} from './KeyframeBaby';
export type BathRoomSession={id:string;zone:string;phase:string;mode:string;wrapped:boolean;babyInWater:boolean;paused:boolean;avatar:string;action:number;showBaby:boolean;textOnly:boolean;completed:string[];blocked:boolean;blank?:boolean;kit?:string[];products?:string[]};
export const bathSupplyTargets=[
 {id:'towel',label:'浴巾',position:[5.62,1.15,-.18],size:[.75,.8,.35]},
 {id:'cloth',label:'清洁布',position:[1.26,.92,-.39],size:[.63,.35,.52]},
 {id:'cleanser',label:'温和沐浴露',position:[1.43,1.38,-.39],size:[.29,.45,.38]},
 {id:'shampoo',label:'温和洗发水',position:[1.08,1.38,-.39],size:[.29,.45,.38]},
 {id:'clothes',label:'干净尿布与衣物',position:[1.98,.34,-.40],size:[.7,.62,.4]}
];
export function chooseBathSupply(session:BathRoomSession,id:string){if(session.paused||session.phase!=='prepare')return;window.dispatchEvent(new CustomEvent('chujian:bath-touch',{detail:{type:['cleanser','shampoo'].includes(id)?'PRODUCT':'KIT',value:id,session:session.id}}))}
export function BathPreparationSupplies({session}:{session:BathRoomSession}){
 const {camera,gl}=useThree(),picture=useRef<T.Mesh>(null),[texture,setTexture]=useState<T.Texture|null>(null);
 useEffect(()=>{let live=true;new T.TextureLoader().load('/illustrations/bath-preparation/clean-clothes.webp',t=>{t.colorSpace=T.SRGBColorSpace;if(live)setTexture(t)},undefined,()=>{});return()=>{live=false}},[]);
 useEffect(()=>()=>{gl.domElement.style.cursor=''},[gl]);
 useFrame(()=>picture.current?.quaternion.copy(camera.quaternion));
 return <group name="bath-original-supply-selection"><mesh ref={picture} name="bath-clean-clothes-basket" position={[1.98,.24,-.40]} onClick={e=>{e.stopPropagation();chooseBathSupply(session,'clothes')}}>{texture&&<><planeGeometry args={[.78,.78]}/><meshBasicMaterial map={texture} transparent alphaTest={.08} depthWrite={false} toneMapped={false} side={T.DoubleSide}/></>}</mesh>{bathSupplyTargets.map(item=>{const selected=(['cleanser','shampoo'].includes(item.id)?session.products:session.kit)?.includes(item.id);return <group key={item.id} name={'bath-supply-'+item.id} position={item.position as [number,number,number]} userData={{selected,label:item.label,original:item.id!=='clothes'}}><mesh onClick={e=>{e.stopPropagation();chooseBathSupply(session,item.id)}} onPointerOver={()=>{if(!session.paused)gl.domElement.style.cursor='pointer'}} onPointerOut={()=>{gl.domElement.style.cursor=''}}><boxGeometry args={item.size as [number,number,number]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>{selected&&<group quaternion={camera.quaternion} position={[0,.27,-.20]}><mesh><circleGeometry args={[.065,24]}/><meshBasicMaterial color="#eff8ec" depthTest={false}/></mesh><lineSegments geometry={new T.BufferGeometry().setFromPoints([new T.Vector3(-.035,0,0),new T.Vector3(-.008,-.025,0),new T.Vector3(-.008,-.025,0),new T.Vector3(.038,.035,0)])}><lineBasicMaterial color="#587967" depthTest={false}/></lineSegments></group>}</group>})}</group>
}
export const bathZoneTargets:Record<string,[number,number,number]>={overview:[3.2,1.25,-1.6],tub:[3.9,.95,-1.1],sink:[.55,1.25,-2.7],shelf:[1.25,.85,-.34],towels:[.23,1.5,-1.05],dry:[5.15,.45,-2.6]};
export function BathroomInRoom({session}:{session:BathRoomSession}){
 const{camera}=useThree(),[frames,setFrames]=useState<T.Texture[]|null>(null),[failed,setFailed]=useState(false),[attempt,setAttempt]=useState(0),[phase,setPhase]=useState(0),progress=useRef(0),elapsed=useRef(0);
 const kind=session.blank?(['dry','transfer','tidy','done'].includes(session.phase)?'towel-wrap':'sponge-care'):['tidy','done'].includes(session.phase)?'imitate-lying':session.blocked&&session.phase==='clean'&&session.mode==='tub'?'bath-cue':['dry','transfer'].includes(session.phase)?'towel-wrap':session.mode==='sponge'?'sponge-care':'bath-supported';
 const origin=bathZoneTargets[session.zone]||bathZoneTargets.tub;
 useEffect(()=>{void Promise.allSettled(['bath-supported','sponge-care','towel-wrap','bath-cue','imitate-lying'].map(k=>loadBabyFrames(session.avatar,k,true)))},[session.avatar]);
 useEffect(()=>{if(!session.showBaby)return;let active=true;setFailed(false);loadBabyFrames(session.avatar,kind,true).then(f=>{if(active)setFrames(f)}).catch(()=>{if(active){setFailed(true);window.dispatchEvent(new CustomEvent('chujian:bath-asset-error'))}});return()=>{active=false}},[session.avatar,kind,session.showBaby,attempt]);
 useEffect(()=>{progress.current=0;setPhase(0);elapsed.current=0},[session.action,session.phase]);
 useEffect(()=>{const retry=()=>setAttempt(v=>v+1);window.addEventListener('chujian:bath-retry',retry);return()=>window.removeEventListener('chujian:bath-retry',retry)},[]);
 useFrame((_,dt)=>{if(session.paused||document.hidden||session.blank&&!['clean','dry','transfer'].includes(session.phase)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;elapsed.current+=Math.min(dt,.05);if(elapsed.current<.55)return;progress.current=Math.min(1,progress.current+Math.min(dt,.05)/3.2);setPhase(progress.current)});
 const surface=session.zone==='dry'?.25:.65;
 return <group name="bathroom-in-original-room" userData={{phase:session.phase,zone:session.zone,standalone:!!session.blank,babyInWater:session.babyInWater,paused:session.paused,frameCount:8,failed}}>
 {session.phase==='prepare'&&session.mode==='tub'&&<BathPreparationSupplies session={session}/>}
 {session.zone==='tub'&&['water','support','clean'].includes(session.phase)&&session.mode==='tub'&&<mesh name="bath-simulated-water" position={[3.9,surface,-1.1]} rotation={[-Math.PI/2,0,0]} scale={[1.05,.51,1]} raycast={()=>{}}><circleGeometry args={[1,64]}/><meshStandardMaterial color="#b8d9dc" transparent opacity={.45} roughness={.25} depthWrite={false}/></mesh>}
 {session.showBaby&&!session.textOnly&&<>{frames&&!failed&&<><group name="bath-keyframe-baby" position={[origin[0],session.blank?.95:session.zone==='dry'?.14:.88,origin[2]]} scale={session.blank?2.45:session.zone==='dry'?1.55:1.48}><KeyframeBaby frames={frames} kind={kind} phase={['tidy','done'].includes(session.phase)?(session.blank?1:0):kind==='towel-wrap'&&session.wrapped?.71:phase} side={0} centered={!!session.blank} rotationZ={session.blank?-Math.PI/2:0}/></group>{['clean','dry'].includes(session.phase)&&<BathTouch session={session} origin={origin}/>}</>}</>}
 </group>
}
function BathTouch({session,origin}:{session:BathRoomSession;origin:[number,number,number]}){
 const {camera,gl}=useThree(),root=useRef<T.Group>(null),cloth=useRef<T.Group>(null),drag=useRef(false),picked=useRef(false),position=useRef(new T.Vector3(-.73,.5,.12));
 const originalTargets=session.phase==='clean'?[['face',-.35,.65],['folds',-.12,.57],['body',.17,.45]] as const:[['body',.12,.5],['neck',-.14,.61],['armpits',.02,.67]] as const;
 const targets=originalTargets.map(([id,x,y])=>[id,x,session.blank?y-.525:y] as [string,number,number]),start:[number,number,number]=session.blank?[.05,-.7,.12]:[-.73,.5,.12];
 useEffect(()=>{position.current.set(...start);picked.current=false;drag.current=false;return()=>{gl.domElement.style.cursor=''}},[session.phase,session.id]);
 useFrame(()=>{if(root.current){root.current.quaternion.copy(camera.quaternion);if(session.blank)root.current.rotateZ(-Math.PI/2);}cloth.current?.position.copy(position.current)});
 function send(id:string){if(session.paused||session.blocked||session.completed.includes(id))return;window.dispatchEvent(new CustomEvent('chujian:bath-touch',{detail:{type:session.phase==='dry'?'DRY':'CLEAN',value:id,session:session.id}}));position.current.set(...start);picked.current=false;}
 function move(e:ThreeEvent<PointerEvent>){if(!drag.current||!root.current||session.paused)return;e.stopPropagation();const normal=new T.Vector3(0,0,1).applyQuaternion(camera.quaternion),world=root.current.getWorldPosition(new T.Vector3()),plane=new T.Plane().setFromNormalAndCoplanarPoint(normal,world),hit=new T.Vector3();if(e.ray.intersectPlane(plane,hit)){root.current.worldToLocal(hit);position.current.set(T.MathUtils.clamp(hit.x,-.9,.65),T.MathUtils.clamp(hit.y,session.blank?-.8:.3,session.blank?.45:.75),.12)}}
 function finish(e:ThreeEvent<PointerEvent>){if(!drag.current)return;e.stopPropagation();drag.current=false;try{(e.target as Element).releasePointerCapture(e.pointerId)}catch{}const nearest=targets.filter(([id])=>!session.completed.includes(id)).map(t=>({target:t,distance:Math.hypot(position.current.x-t[1],position.current.y-t[2])})).sort((a,b)=>a.distance-b.distance).find(t=>t.distance<.22)?.target;if(nearest)send(nearest[0]);else position.current.set(...start);gl.domElement.style.cursor='grab'}
 return <group ref={root} name="bath-care-targets" position={[origin[0],session.blank?.95:session.zone==='dry'?.14:.88,origin[2]]} scale={session.blank?2.45:1}>
 {!session.paused&&!session.blocked&&!session.wrapped&&targets.filter(([id])=>!session.completed.includes(id)).map(([id,x,y])=><mesh key={id} name={'bath-region-'+id} position={[x,y,.10]} onClick={e=>{e.stopPropagation();send(id)}}><circleGeometry args={[.10,32]}/><meshBasicMaterial color="#ffffff" transparent opacity={.4} depthTest={false}/></mesh>)}
 {!session.paused&&!session.blocked&&!session.wrapped&&<group ref={cloth} name="bath-clean-cloth" position={start} onPointerOver={e=>{e.stopPropagation();gl.domElement.style.cursor='grab'}} onPointerOut={()=>{if(!drag.current)gl.domElement.style.cursor=''}} onPointerDown={e=>{e.stopPropagation();picked.current=true;drag.current=true;(e.target as Element).setPointerCapture(e.pointerId)}} onPointerMove={move} onPointerUp={finish} onPointerCancel={()=>{drag.current=false;position.current.set(...start)}}><mesh><planeGeometry args={[.26,.20,1,1]}/><meshBasicMaterial color="#fff9eb" depthTest={false} side={T.DoubleSide}/></mesh><mesh position={[.09,-.055,.01]} rotation={[0,0,-.45]}><planeGeometry args={[.08,.09]}/><meshBasicMaterial color="#e2e4cc" depthTest={false}/></mesh></group>}
 </group>
}
