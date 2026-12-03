import {useMemo} from 'react';
import * as T from 'three';
import type {ThreeEvent} from '@react-three/fiber';
const colors={blue:'#c9dfe9',mint:'#cddfc9',yellow:'#f0dca5',coral:'#eac4b0',wood:'#e9d9b8',cream:'#f5efe1',ink:'#71624f'};
function Dot({x=0,y=0,z=.04,r=.03,color=colors.ink,sx=1,sy=1}:{x?:number;y?:number;z?:number;r?:number;color?:string;sx?:number;sy?:number}){return <mesh position={[x,y,z]} scale={[sx,sy,1]}><circleGeometry args={[r,32]}/><meshBasicMaterial color={color} toneMapped={false}/></mesh>}
function PictureFrame({x,kind}:{x:number;kind:'star'|'rainbow'}){
 const star=useMemo(()=>{const shape=new T.Shape();for(let i=0;i<10;i++){const angle=Math.PI/2+i*Math.PI/5,r=i%2?.105:.24,x=Math.cos(angle)*r,y=Math.sin(angle)*r;if(i===0)shape.moveTo(x,y);else shape.lineTo(x,y)}shape.closePath();return shape},[]);
 return <group name={`Playroom_Wall_${kind}_Frame`} userData={{wallDecorItem:true}} position={[x,2.03,.04]}><mesh><boxGeometry args={[.72,.82,.045]}/><meshBasicMaterial color={colors.wood} toneMapped={false}/></mesh><mesh position={[0,0,.027]}><planeGeometry args={[.61,.71]}/><meshBasicMaterial color={kind==='star'?colors.cream:'#e4edf0'} toneMapped={false}/></mesh>
 {kind==='star'?<mesh name="Playroom_Star_Picture" position={[0,0,.045]}><shapeGeometry args={[star]}/><meshBasicMaterial color={colors.yellow} toneMapped={false}/></mesh>:<group name="Playroom_Rainbow_Picture" position={[0,-.1,.045]}>{['#e7c2b3','#ecd798','#b8d0e2','#c5dac2'].map((color,i)=><mesh key={color}><ringGeometry args={[.235-i*.06,.28-i*.06,48,1,0,Math.PI]}/><meshBasicMaterial color={color} toneMapped={false}/></mesh>)}<Dot x={-.25} y={-.01} z={.01} r={.035} color="#f7f4e9"/><Dot x={.25} y={-.01} z={.01} r={.035} color="#f7f4e9"/></group>}
 </group>
}
export function PlayroomWallDecor({onInspect}:{onInspect?:(o:T.Object3D)=>void}){
 const cloud=useMemo(()=>{const s=new T.Shape();s.moveTo(-.66,-.19);s.lineTo(.54,-.19);s.bezierCurveTo(.91,-.16,.86,.27,.57,.3);s.bezierCurveTo(.5,.78,-.12,.75,-.22,.39);s.bezierCurveTo(-.6,.49,-.82,.14,-.66,-.19);return s},[]),sun=useMemo(()=>{const s=new T.Shape();s.moveTo(-.24,0);s.absarc(0,0,.24,Math.PI,0,true);s.lineTo(-.24,0);return s},[]),arch=useMemo(()=>{const s=new T.Shape();s.moveTo(-.62,.15);s.lineTo(.62,.15);s.lineTo(.62,1.62);s.absarc(0,1.62,.62,0,Math.PI,false);s.lineTo(-.62,.15);return s},[]);
 function pick(e:ThreeEvent<MouseEvent>){e.stopPropagation();let object=e.object;while(object.parent&&!object.userData.wallDecorItem)object=object.parent;onInspect?.(object)}
 return <group name="Playroom_Wall_Decor" position={[.055,0,-10.15]} rotation={[0,Math.PI/2,0]} onClick={pick}>
  <mesh name="Playroom_Wall_Arch" userData={{wallDecorItem:true}} position={[1.72,0,.004]}><shapeGeometry args={[arch]}/><meshBasicMaterial color="#e3eddd" toneMapped={false}/></mesh>
  <mesh name="Playroom_Wall_Cloud" userData={{wallDecorItem:true}} position={[-2.18,2.15,.025]}><shapeGeometry args={[cloud]}/><meshBasicMaterial color={colors.blue} toneMapped={false}/></mesh>
  <mesh name="Playroom_Wall_Sun" userData={{wallDecorItem:true}} position={[-.95,2.12,.025]}><shapeGeometry args={[sun]}/><meshBasicMaterial color={colors.yellow} toneMapped={false}/></mesh>
  <group name="Playroom_Wall_Mint_Dot" userData={{wallDecorItem:true}} position={[-1.18,1.82,.018]}><Dot r={.12} color={colors.mint}/></group>
  <group name="Playroom_Wall_Coral_Dot" userData={{wallDecorItem:true}} position={[2.53,2.13,.018]}><Dot r={.14} color={colors.coral}/></group>
  <PictureFrame x={-.15} kind="star"/><PictureFrame x={.72} kind="rainbow"/>
 </group>
}
