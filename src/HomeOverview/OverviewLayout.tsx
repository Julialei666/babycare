import {useMemo,useEffect} from 'react';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import type {RoomId} from '../SharedComponents/types';
/** Transform clones of overview assets only; never touch shared geometry/materials or detailed GLBs. */
export function arrangeOverview(model:T.Object3D,id:string){
 function move(label:string,test:(n:string)=>boolean,x:number,z:number,angle=0){model.updateMatrixWorld(true);const parts:T.Object3D[]=[];model.traverse(o=>{if(o instanceof T.Mesh&&test(o.name))parts.push(o)});if(!parts.length)return;const bounds=new T.Box3();parts.forEach(o=>bounds.union(new T.Box3().setFromObject(o)));const center=bounds.getCenter(new T.Vector3()),group=new T.Group();group.name=`Overview_Layout_${label}`;group.position.set(center.x,0,center.z);model.add(group);group.updateMatrixWorld(true);parts.forEach(o=>group.attach(o));group.rotation.y=angle;group.position.set(x,0,z);group.userData.overviewOnly=true;}
 if(id==='adult'){
  move('adult-bed',n=>n.startsWith('Master_bed'),17.18,-11.25,0);
  move('adult-window',n=>n.startsWith('Master_Window')||n.includes('同款窗帘与书台'),18.8,-8.25,-Math.PI/2);
  move('adult-nightstand',n=>n.startsWith('Master_nightstand'),18.38,-9.5);
  move('adult-lamp',n=>n.startsWith('Master_floorLamp'),18.1,-12.95);
  model.traverse(o=>{if(o.name.includes('床下地毯'))o.userData.overviewHidden=true});
 }
 if(id==='baby'){
  // Bed, towel, teddy and hanging mobile move together, preserving their relative placement.
  const parts:T.Object3D[]=[];model.traverse(o=>{if(o instanceof T.Mesh&&/^Nursery_(Crib|Teddy|Towel|Mobile)/.test(o.name))parts.push(o)});parts.forEach(o=>{o.position.x-=.4;o.position.z-=.45});
  move('nursery-cabinet',n=>n.startsWith('Nursery_Cabinet'),14.1,-1.45,Math.PI/2);
  move('nursery-rocker',n=>n.startsWith('Nursery_Rocker'),17.9,-3.2);
 }
 if(id==='playroom'){
  const parts:T.Object3D[]=[];model.traverse(o=>{if(o instanceof T.Mesh&&/^Living_Play_(playpen|Separated)/.test(o.name))parts.push(o)});parts.forEach(o=>{o.position.x+=1.31;o.position.z-=.28});
  move('play-books',n=>n.includes('Living_Play_toyRack'),1.3,-12.72,Math.PI/2);
  move('play-storage',n=>n.includes('Living_Play_toyCabinet'),5.45,-12.75,Math.PI/2);
 }
 model.userData.overviewOnlyLayout=true;
}
const palette={wood:'#f1e4c6',mint:'#d8e8e0',blue:'#d8e4eb',cream:'#f4f2e8',sage:'#c9dbba'};
function Block({position,size,color=palette.wood,radius=.06}:{position:[number,number,number];size:[number,number,number];color?:string;radius?:number}){const[w,h,d]=size,geometry=useMemo(()=>new RoundedBoxGeometry(w,h,d,2,Math.min(radius,w/3,h/3,d/3)),[w,h,d,radius]);useEffect(()=>()=>geometry.dispose(),[geometry]);return <mesh position={position} geometry={geometry}><meshBasicMaterial color={color} toneMapped={false}/></mesh>}
function Rug({x,z,w,d,color,oval=false}:{x:number;z:number;w:number;d:number;color:string;oval?:boolean}){return <group name="Overview_Rug" position={[x,.025,z]}><mesh rotation={[-Math.PI/2,0,0]} scale={oval?[w/2,d/2,1]:[1,1,1]}>{oval?<circleGeometry args={[1,48]}/>:<planeGeometry args={[w,d]}/>}<meshBasicMaterial color={color} toneMapped={false}/></mesh></group>}
function Basket({x,z}:{x:number;z:number}){return <group name="Overview_Basket" position={[x,0,z]}><Block position={[0,.2,0]} size={[.5,.4,.42]} color="#ecf0e5"/></group>}
function Plant({x,z}:{x:number;z:number}){return <group name="Overview_Plant" position={[x,0,z]}><mesh position={[0,.18,0]}><cylinderGeometry args={[.18,.13,.35,16]}/><meshBasicMaterial color="#f1e8d5" toneMapped={false}/></mesh>{Array.from({length:7},(_,i)=><mesh key={i} position={[Math.cos(i)*.16,.46+(i%2)*.12,Math.sin(i)*.16]} scale={[.13,.09,.2]} rotation={[0,i,0]}><sphereGeometry args={[1,10,8]}/><meshBasicMaterial color={i%2?'#ccdfb9':'#b6cda4'} toneMapped={false}/></mesh>)}</group>}
function Books({x,z}:{x:number;z:number}){return <group name="Overview_Books" position={[x,.04,z]} rotation={[0,.18,0]}>{[palette.mint,palette.wood,palette.blue].map((color,i)=><Block key={color} position={[i*.025,i*.07,0]} size={[.38,.07,.28]} color={color}/>)}</group>}
function LowShelf({x,z}:{x:number;z:number}){return <group name="Overview_LowShelf" position={[x,0,z]}><Block position={[0,.37,0]} size={[.58,.74,1.9]} color={palette.wood}/><Block position={[0,.76,0]} size={[.63,.07,1.95]} color={palette.cream}/>{[-.59,0,.59].map((v,i)=><group key={v}><Block position={[.24,.37,v]} size={[.14,.53,.48]} color={i%2?palette.blue:palette.mint}/><Block position={[.318,.45,v]} size={[.015,.065,.14]} color={palette.cream}/></group>)}</group>}
export function OverviewDressing({onRoom}:{onRoom:(r:RoomId)=>void}){return <group name="Overview_Only_Dressing" userData={{overviewOnly:true}}>
 <group name="Overview_Adult_Dressing" onClick={e=>{e.stopPropagation();onRoom('adult')}}>
  <Rug x={16.85} z={-11.25} w={3.75} d={3.25} color="#f0eadd"/>
  <Rug x={14.25} z={-9.8} w={1.45} d={1.55} color="#deebe4" oval/>
  <Block position={[16.1,.26,-9.15]} size={[2.0,.5,.48]} color={palette.wood}/><Block position={[16.1,.56,-9.15]} size={[2.04,.14,.52]} color={palette.mint}/>
  <Block position={[14.25,.23,-9.8]} size={[.68,.46,.72]} color={palette.blue}/><Block position={[13.97,.48,-9.8]} size={[.17,.52,.72]} color={palette.mint}/>
  <Basket x={17.9} z={-8.5}/><Plant x={14.1} z={-12.75}/><Books x={14.25} z={-8.85}/>
 </group>
 <group name="Overview_Nursery_Dressing" onClick={e=>{e.stopPropagation();onRoom('baby')}}>
  <Rug x={16.3} z={-1.85} w={3.0} d={1.7} color="#dce9e8"/>
  <Rug x={15.7} z={-3.0} w={1.7} d={1.6} color="#f2e8d1" oval/>
  <Rug x={17.9} z={-3.2} w={1.6} d={1.55} color="#dcebdd" oval/>
  <Block position={[14.3,.36,-3.5]} size={[1.1,.72,.5]} color={palette.wood}/><Block position={[14.3,.76,-3.5]} size={[1.13,.09,.54]} color={palette.cream}/><Block position={[14.3,.5,-3.22]} size={[.95,.29,.025]} color={palette.mint}/>
  <Basket x={16.95} z={-3.8}/><Books x={14.25} z={-2.65}/>
  <mesh position={[15.55,.14,-3.08]} scale={[.26,.12,.25]}><sphereGeometry args={[1,18,12]}/><meshBasicMaterial color={palette.mint} toneMapped={false}/></mesh>
  <mesh position={[16.04,.12,-2.9]} scale={[.17,.1,.2]}><sphereGeometry args={[1,18,12]}/><meshBasicMaterial color={palette.blue} toneMapped={false}/></mesh>
 </group>
 <group name="Overview_Playroom_Dressing" onClick={e=>{e.stopPropagation();onRoom('playroom')}}>
  <Rug x={3.3} z={-10.45} w={3.5} d={3.05} color="#d2e7dc"/>
  <LowShelf x={.65} z={-10.35}/><Rug x={1.5} z={-8.0} w={1.8} d={1.45} color="#dce8f0" oval/>
  <Block position={[1.15,.17,-8.0]} size={[.72,.32,.72]} color={palette.mint}/><Block position={[1.8,.14,-8.1]} size={[.55,.27,.55]} color={palette.cream}/><Books x={2.25} z={-7.75}/>
  <Block position={[4.8,.58,-7.85]} size={[1.4,.12,.72]} color={palette.cream}/>{[-.52,.52].flatMap(x=>[-.22,.22].map(z=><Block key={`${x}-${z}`} position={[4.8+x,.28,-7.85+z]} size={[.09,.56,.09]} color={palette.wood}/>))}
  {[palette.wood,palette.blue,palette.mint].map((color,i)=><Block key={color} position={[4.45+i*.25,.72,-7.85]} size={[.18,.18,.18]} color={color}/>)}
  <Basket x={5.5} z={-11.6}/><Plant x={5.75} z={-8.7}/>
 </group>
 </group>}
