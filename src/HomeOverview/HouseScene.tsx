import {NurseryInRoom,nurseryZoneTargets,type NurseryRoomSession} from '../Features/NurseryInRoom';
import {BathroomInRoom,bathZoneTargets,type BathRoomSession} from '../Features/BathroomInRoom';
import {GrowthInRoom,type GrowthSession} from '../Features/GrowthInRoom';
import {ObjectHoverFeedback} from './ObjectHoverFeedback';
import {prepareSofaHover,animateSofaHover,prepareObjectOutlines,animateObjectOutlines,restoreObjectOutlines} from './SofaHover';
import {NurseryWardrobeScene,WardrobeHUD,useWardrobeFlow} from '../Features/NurseryWardrobeFlow';
import {FamilyArtworkWall} from './FamilyArtworkWall';
import {readArtworks} from '../Features/artworks';
import {StorybookLoading as PlayfulLoading} from './StorybookLoading';
import {WarmingBowl,warmingBowlPosition} from '../Features/WarmingBowl';
import {removeOriginalBowl} from '../Features/CookingAssets';
import {widenNurseryCrib} from './NurseryCrib';
import {updateNurserySeating} from './NurserySeating';
import {PlayroomWallDecor} from './PlayroomWallDecor';
import {applyArchitectureFinishes} from './ArchitectureFinishes';
import {arrangeOverview,OverviewDressing} from './OverviewLayout';
import {StatusIndicator} from '../SharedComponents/StatusIndicator';
import {Suspense} from 'react';
import {CookingWorkbench} from '../Features/CookingGame';
import {newCooking} from '../Features/cooking-machine.mjs';
import React,{useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame,useThree,useLoader,type ThreeEvent} from '@react-three/fiber';
import * as T from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {roomNames,roomOrder,type RoomId} from '../SharedComponents/types';
import './House3D.css';

type Mode='room'|'plan';
type Box=[number,number,number,number];
type ObjectFocus={key:string;center:[number,number,number];extent:number};
function roomObjectHoverKey(o:T.Object3D){
 let node=o;while(node.parent&&!node.userData.web_object_id)node=node.parent;
 const name=objectName(node),bounds=node.userData.web_bounds as number[]|undefined;
 if(/Living/i.test(name)&&/table/i.test(name))return 'living-table-and-accessories';
 if(/^Nursery_(Crib|Teddy|Towel|Mobile)(?:_|$)/.test(name))return 'nursery-crib-and-accessories';
 // The bear, rings and blocks sit inside the same play area; the train stays outside.
 if(/playpen/i.test(name)||(/^Living_Play_Separated_/.test(name)&&bounds&&(bounds[0]+bounds[1])/2>=.423&&(bounds[0]+bounds[1])/2<=3.556&&(bounds[2]+bounds[3])/2>=8.806&&(bounds[2]+bounds[3])/2<=11.536))return 'playroom-playpen-and-toys';
 return focusKey(o);
}
function isStaticFurniture(name:string){return /^Nursery_(Rocker|Sofa|Couch|Shelf|Book|WallShelf)/i.test(name);}
function isLivingSofaPart(name:string){return /Sofa|sofa|^Living_bunny/.test(name);}
function focusKey(o:T.Object3D){const n=objectName(o);return /^Kitchen_(Hob|Oven|CookZone)/.test(n)?'kitchen-stove':n.replace(/_\d+$/,'')}
export type FoodId='pumpkin'|'millet';
const foodNodes:Record<string,FoodId>={OpenFridge_25:'pumpkin',OpenFridge_10:'millet'};
const foodDestinations:Record<FoodId,T.Vector3>={pumpkin:new T.Vector3(9.5,.857,-.9),millet:new T.Vector3(9.95,.857,-.9)};
function roomBox(room:RoomId):Box{return rooms[room].box;}
function overviewRoomBox(room:RoomId):Box{return room==='living'?[6.4,13.4,6.2,13.4]:room==='playroom'?[0,6.4,6.2,13.4]:roomBox(room)}
const rooms:Record<string,{box:Box;eye:[number,number,number];target:[number,number,number];span:number}>={
 baby:{box:[13.4,18.8,0,4.4],eye:[16.1,2.65,-11],target:[16.1,1.3,-1.7],span:7},
 kitchen:{box:[6.4,13.4,0,4.4],eye:[9.9,2.8,-12],target:[9.9,1.15,-1.8],span:8.8},
 bath:{box:[0,6.4,0,4.4],eye:[3.2,2.9,-11],target:[3.2,1.25,-1.6],span:8},
 living:{box:[6.4,13.4,4.4,13.4],eye:[1.5,2.6,-9.65],target:[11.7,1.05,-9.65],span:8.2},
 playroom:{box:[0,6.4,6.8,13.4],eye:[11.8,2.7,-10.1],target:[1.8,1.05,-10.1],span:7.4},
 adult:{box:[13.4,18.8,6.2,13.4],eye:[5.5,2.8,-10],target:[17.6,1.3,-10],span:9.2}
};
// All positions are exported from the approved Blender scene. Y is up in glTF.
const cache=new Map<string,Promise<GLTF>>();
let loadQueue:Promise<unknown>=Promise.resolve();
const draco=new DRACOLoader().setDecoderPath('/models/final/draco/').setWorkerLimit(1);
const loader=new GLTFLoader().setDRACOLoader(draco);
function asset(id:string){let p=cache.get(id);if(!p){p=loadQueue.then(()=>loader.loadAsync(`/models/final/${id}.glb?v=front-room-food-3`));loadQueue=p.then(()=>undefined,()=>undefined);cache.set(id,p);p.catch(()=>cache.delete(id));}return p;}
const floorRooms:Record<string,RoomId>={KIT:'kitchen',NUR:'baby',BATH:'bath',LIV:'living',PLAY:'playroom',MBED:'adult'};
function objectName(o:T.Object3D){let n=o;while(n.parent&&!n.userData.web_object_id)n=n.parent;return String(n.userData.web_object_id||n.name);}
function isFridge(o:T.Object3D){return objectName(o).startsWith('Kitchen_Fridge');}
function isBottlePoint(name:string,p?:T.Vector3){return /bottle/i.test(name)||!!(p&&name.includes('Kitchen_Sink_Prep_Cabinets')&&p.x>9.92&&p.x<10.38&&p.y>.97&&p.y<1.4);}
function friendly(name:string){if(name.includes('Fridge'))return '薄荷色冰箱';if(name.includes('Crib'))return '婴儿床';if(name.includes('Towel'))return '毛巾';if(name.includes('bed'))return '双人床';if(name.includes('sofa'))return '沙发';if(name.includes('playpen'))return '儿童围栏';if(name.includes('toyRack'))return '绘本架';if(name.includes('toyCabinet'))return '玩具收纳柜';if(name.includes('bathtub'))return '浴缸';if(name.includes('sink'))return '洗手台';if(name.includes('desk'))return '书桌';return name.startsWith('大人房')?name:'可以在这里继续添加互动内容';}
type WallFace='west'|'east'|'north'|'south';
function hiddenWallFaces(room:RoomId):WallFace[]{
 const d=rooms[room],dx=d.eye[0]-d.target[0],dz=d.eye[2]-d.target[2];
 const alongX=Math.abs(dx)>Math.abs(dz);
 const front:WallFace=alongX?(dx<0?'west':'east'):(dz<0?'south':'north');
 const right:WallFace=alongX?(dx<0?'north':'south'):(dz<0?'west':'east');
 const left:WallFace=alongX?(dx<0?'south':'north'):(dz<0?'east':'west');
 return [front,...(room==='baby'||room==='adult'?[right]:room==='bath'?[left]:[left,right])];
}
function architectureVisible(o:T.Object3D,room?:RoomId,mode?:Mode){
 if(!room||mode==='plan')return true;
 const b=o.userData.web_bounds as number[]|undefined;
 if(o.userData.web_floor)return floorRooms[o.userData.web_floor]===room;
 if(!b)return true;
 const [x0,x1,y0,y1]=roomBox(room);
 if(b[1]<x0-.45||b[0]>x1+.45||b[3]<y0-.45||b[2]>y1+.45)return false;
 const faces=hiddenWallFaces(room),x=(b[0]+b[1])/2,y=(b[2]+b[3])/2;
 if(b[1]-b[0]<.9){if(Math.abs(x-x0)<.6&&faces.includes('west'))return false;if(Math.abs(x-x1)<.6&&faces.includes('east'))return false;}
 if(b[3]-b[2]<.9){if(Math.abs(y-y0)<.6&&faces.includes('north'))return false;if(Math.abs(y-y1)<.6&&faces.includes('south'))return false;}
 return true;
}
function PlanHover({onChange,labelRef}:{onChange:(room:RoomId|undefined)=>void;labelRef:React.RefObject<HTMLDivElement|null>}){
 const{camera,gl}=useThree(),pointer=useRef({x:0,y:0,active:false}),last=useRef<RoomId|undefined>(undefined),ray=useMemo(()=>new T.Raycaster(),[]),floor=useMemo(()=>new T.Plane(new T.Vector3(0,1,0),0),[]);
 useEffect(()=>{const canvas=gl.domElement;const move=(e:PointerEvent)=>{pointer.current={x:e.clientX,y:e.clientY,active:true}};const leave=()=>{pointer.current.active=false;last.current=undefined;onChange(undefined)};canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerleave',leave);return()=>{canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerleave',leave);canvas.style.cursor='';onChange(undefined)}},[gl,onChange]);
 useFrame(()=>{let found:RoomId|undefined;const rect=gl.domElement.getBoundingClientRect();if(pointer.current.active&&!document.querySelector('dialog[open]')){camera.updateMatrixWorld();ray.setFromCamera(new T.Vector2((pointer.current.x-rect.left)/rect.width*2-1,-(pointer.current.y-rect.top)/rect.height*2+1),camera);const hit=ray.ray.intersectPlane(floor,new T.Vector3());if(hit)found=roomOrder.find(id=>{const[x0,x1,z0,z1]=overviewRoomBox(id);return hit.x>=x0&&hit.x<=x1&&-hit.z>=z0&&-hit.z<=z1})}gl.domElement.style.cursor=found?'pointer':'';if(found!==last.current){last.current=found;onChange(found)}if(found&&labelRef.current){const[x0,x1,z0,z1]=overviewRoomBox(found),point=new T.Vector3((x0+x1)/2,.12,-(z0+z1)/2).project(camera);labelRef.current.style.left=`${(point.x+1)*50}%`;labelRef.current.style.top=`${(1-point.y)*50}%`}});return null;
}
function RoomGlow({room}:{room:RoomId}){const[x0,x1,z0,z1]=overviewRoomBox(room),width=x1-x0,depth=z1-z0;return <group name="overview-room-highlight" position={[(x0+x1)/2,.1,-(z0+z1)/2]}>
 <mesh rotation={[-Math.PI/2,0,0]} renderOrder={100} raycast={()=>{}}><planeGeometry args={[width,depth]}/><meshBasicMaterial color="#b8e7cc" transparent opacity={.10} depthTest={false} depthWrite={false}/></mesh>
 {[.20,.065].map((thickness,i)=><group key={thickness}>{[[0,-depth/2,width,thickness],[0,depth/2,width,thickness],[-width/2,0,thickness,depth],[width/2,0,thickness,depth]].map(([x,z,w,d],j)=><mesh key={j} position={[x,.01,z]} rotation={[-Math.PI/2,0,0]} renderOrder={101+i} raycast={()=>{}}><planeGeometry args={[w,d]}/><meshBasicMaterial color="#d8e8e0" transparent opacity={i?.95:.35} depthTest={false} depthWrite={false}/></mesh>)}</group>)}
 </group>}

function DrawReady({onReady}:{onReady:()=>void}){const frames=useRef(0);useFrame(()=>{if(frames.current>=0&&++frames.current>=2){frames.current=-1;onReady()}});return null}
class WorkbenchBoundary extends React.Component<{children:React.ReactNode;onError:(e:Error)=>void},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return{failed:true}}componentDidCatch(error:Error){this.props.onError(error)}render(){return this.state.failed?null:this.props.children}}
function LightRig(){const{gl,scene}=useThree();useEffect(()=>{const environment=new RoomEnvironment(),pmrem=new T.PMREMGenerator(gl),target=pmrem.fromScene(environment,.04);scene.environment=target.texture;scene.environmentIntensity=.95;environment.dispose();pmrem.dispose();return()=>{scene.environment=null;target.dispose()}},[gl,scene]);return <><color attach="background" args={['#eeeae1']}/><ambientLight intensity={1.5}/><hemisphereLight args={[0xffffff,0xffffff,.5]}/><directionalLight position={[20,8,0]} intensity={.75}/><directionalLight position={[-20,8,0]} intensity={.75}/><directionalLight position={[0,8,20]} intensity={.65}/><directionalLight position={[0,8,-20]} intensity={.65}/><directionalLight position={[0,20,0]} intensity={.65}/><directionalLight position={[0,-20,0]} intensity={.28}/></>}
function NurseryRoomMood({night,active}:{night:boolean;active:boolean}){const{scene}=useThree();useEffect(()=>{if(!active)return;const lights:T.Light[]=[],curtains:{o:T.Object3D;x:number;scale:T.Vector3}[]=[];scene.traverse(o=>{if(o instanceof T.Light){lights.push(o);o.userData.nurseryOriginalIntensity=o.intensity;o.intensity*=night?.72:1;}if(o instanceof T.Mesh&&/^Nursery_Curtain/.test(o.name)){curtains.push({o,x:o.position.x,scale:o.scale.clone()});if(!night)o.scale.x*=.85}});return()=>{for(const l of lights)l.intensity=l.userData.nurseryOriginalIntensity;for(const {o,x,scale}of curtains){o.position.x=x;o.scale.copy(scale)}}},[scene,night,active]);return null}
function CameraRig({room,mode,focus,shelfFocus,cookingFocus,cookingPhase,cookingRecipe,cookingPaused=false,objectFocus,wardrobeFocus=false,growthSession,bathSession,nurserySession,onShelfReady}:{room?:RoomId;mode:Mode;focus:boolean;shelfFocus:boolean;cookingFocus:boolean;cookingPhase?:string;cookingRecipe?:string;cookingPaused?:boolean;objectFocus:ObjectFocus|null;wardrobeFocus?:boolean;growthSession?:GrowthSession|null;bathSession?:BathRoomSession|null;nurserySession?:NurseryRoomSession|null;onShelfReady:()=>void}){
 const {camera,size,gl,scene}=useThree();const c=camera as T.OrthographicCamera;
 const controls=useMemo(()=>new OrbitControls(camera),[camera,gl]);
 const shelfReported=useRef(false),shelfReady=useRef(onShelfReady);shelfReady.current=onShelfReady;
 useEffect(()=>{shelfReported.current=false},[shelfFocus]);
 const previous=useRef<{room?:RoomId;mode:Mode;focus:boolean;shelfFocus:boolean;cookingFocus:boolean;cookingPhase?:string;objectKey?:string;growthKey?:string;nurseryKey?:string;bathKey?:string}|null>(null),tween=useRef<{position:T.Vector3;target:T.Vector3;zoom:number;endPosition:T.Vector3;endTarget:T.Vector3;endZoom:number;elapsed:number}|null>(null);
 useEffect(()=>()=>controls.dispose(),[controls]);
 useEffect(()=>{if(cookingFocus||wardrobeFocus||growthSession||bathSession||nurserySession)controls.disconnect();else controls.connect(gl.domElement)},[controls,cookingFocus,wardrobeFocus,!!growthSession,!!bathSession,!!nurserySession,gl]);
 useEffect(()=>{
  if(wardrobeFocus){controls.enabled=false;tween.current=null;return;}
  const position=c.position.clone(),target=controls.target.clone(),zoom=c.zoom;const last=previous.current;tween.current=null;
  controls.enableDamping=true;controls.dampingFactor=.09;controls.enableRotate=!!room&&mode==='room'&&!shelfFocus&&!cookingFocus;controls.enablePan=!shelfFocus&&!cookingFocus;controls.enableZoom=!cookingFocus;controls.minPolarAngle=.001;controls.maxPolarAngle=Math.PI/2-.025;controls.minZoom=.5;controls.maxZoom=650;
  if(!room||mode==='plan'){
   c.up.set(0,0,1);c.position.set(9.4,35,-7.2);controls.target.set(9.4,0,-7.2);c.zoom=Math.min(size.width/21.2,size.height/17.2)*.94;
  }else{
   const d=rooms[room];c.up.set(0,1,0);c.position.fromArray(d.eye);controls.target.fromArray(d.target);
   if(cookingFocus&&cookingPhase==='collect'&&room==='kitchen'){c.up.set(0,1,0);c.position.set(12,2.12,-7);controls.target.set(12,1.69,-.7);c.zoom=Math.min(size.width/2.4,size.height/2.1);}
   else if(cookingFocus&&room==='kitchen'){
    const shots:Record<string,{target:[number,number,number];span:number}>={wash:{target:[10.926,1.02,-.72],span:2.15},cut:{target:[9.366,1.07,-.824],span:2.05},load:{target:[8.8,1.09,-.78],span:3.5},steam:{target:[7.988,1.22,-.72],span:2.05},blend:{target:[7.988,1.22,-.72],span:2.05},serve:{target:[8.95,1.1,-.8],span:3.5},done:{target:[9.92,1.02,-1.02],span:2.05}};
    const broccoliShot=cookingRecipe==='broccoli'?(['b-soak','b-rinse'].includes(cookingPhase||'')?{target:[10.926,1.02,-.72] as [number,number,number],span:2.15}:['b-boil','b-blanch','b-bowl','b-steam'].includes(cookingPhase||'')?{target:[7.988,1.22,-.72] as [number,number,number],span:2.3}:['b-load','b-water','blend'].includes(cookingPhase||'')?{target:[9.366,1.25,-.876] as [number,number,number],span:2.2}:['b-mix','b-oil','serve','done'].includes(cookingPhase||'')?{target:[9.92,1.02,-1.02] as [number,number,number],span:2.05}:{target:[9.366,1.07,-.824] as [number,number,number],span:2.05}):null;
    const shot=broccoliShot|| (cookingRecipe==='beef'&&['raw-load','raw-water','raw-blend','blend-load','blend'].includes(cookingPhase||'')?{target:[9.366,1.25,-.876] as [number,number,number],span:2.2}:cookingRecipe==='beef'&&['steam-bowl','steam-ginger','remove-ginger'].includes(cookingPhase||'')?{target:[8.8,1.15,-.8] as [number,number,number],span:3.5}:cookingRecipe==='cereal'?{target:[10.55,.92,-3.05] as [number,number,number],span:1.65}:shots[['soak','drain'].includes(cookingPhase||'')?'cut':['mix-cereal','oil'].includes(cookingPhase||'')?'done':cookingPhase==='peel'?'steam':(cookingPhase||'wash')]||{target:[9.92,1.02,-1.02] as [number,number,number],span:2.05});c.up.set(0,1,0);controls.target.fromArray(shot.target);c.position.copy(controls.target).add(cookingRecipe==='cereal'?new T.Vector3(.12,3.0,-2.3):new T.Vector3(.35,3.6,-2.5));c.zoom=Math.min(size.width/shot.span,size.height/(shot.span*.74));if(size.width<600&&size.height>size.width){const view=c.position.clone().sub(controls.target).normalize(),right=new T.Vector3(1,0,0).crossVectors(new T.Vector3(0,1,0),view).normalize();const up=new T.Vector3().crossVectors(view,right).normalize();const offset=up.multiplyScalar(-size.height/c.zoom*.10);c.position.add(offset);controls.target.add(offset)}
   }
   else if(focus&&room==='kitchen'){c.position.set(12,1.52,-7);controls.target.set(12,1.09,-.7);c.zoom=Math.min(size.width/2.4,size.height/2.1);}
   else if(shelfFocus&&room==='playroom'){c.position.set(6.2,1.1,-12.14);controls.target.set(.48,.59,-12.14);c.zoom=Math.min(size.width/2.4,size.height/2.05);}
   else if(nurserySession&&room==='baby'){const t=nurseryZoneTargets[nurserySession.zone]||nurseryZoneTargets.crib;controls.target.fromArray(t);const offset=nurserySession.blank?new T.Vector3(0,.1,-5):nurserySession.zone==='crib'||nurserySession.zone==='mobile'?new T.Vector3(0,6,-1.7):nurserySession.zone==='curtains'?new T.Vector3(-4,1.8,-2):nurserySession.zone==='shelf'?new T.Vector3(0,.8,-4):new T.Vector3(0,2,-5);c.position.copy(controls.target).add(offset);c.zoom=Math.min(size.width/(size.width<700?3.4:4.8),size.height/3.4);const direction=offset.clone().normalize(),right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),direction).normalize(),up=new T.Vector3().crossVectors(direction,right).normalize(),shift=size.width<700?up.multiplyScalar(-size.height/c.zoom*.23):right.multiplyScalar(size.width/c.zoom*.19);controls.target.add(shift);c.position.add(shift);}
   else if(bathSession?.blank&&room==='bath'){controls.target.set(3.9,.95,-1.1);c.position.copy(controls.target).add(new T.Vector3(0,.1,-5));c.zoom=Math.min(size.width/(size.width<700?3.4:4.8),size.height/3.4);const direction=c.position.clone().sub(controls.target).normalize(),right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),direction).normalize(),up=new T.Vector3().crossVectors(direction,right).normalize(),shift=size.width<700?up.multiplyScalar(-size.height/c.zoom*.23):right.multiplyScalar(size.width/c.zoom*.19);controls.target.add(shift);c.position.add(shift);}
   else if(bathSession?.phase==='prepare'&&bathSession.mode==='tub'&&room==='bath'){if(bathSession.zone==='shelf'){controls.target.set(1.5,.88,-.39);c.position.copy(controls.target).add(new T.Vector3(0,.45,-5));c.zoom=Math.min(size.width/2.7,size.height/2.8)}else{c.position.set(3.2,2.9,-11);controls.target.set(3.2,1.25,-1.6);c.zoom=Math.min(size.width/(size.width<700?7.6:8.8),size.height/5.2);}}
   else if(bathSession&&room==='bath'){const t=bathZoneTargets[bathSession.zone]||bathZoneTargets.tub;controls.target.fromArray(t);c.position.copy(controls.target).add(new T.Vector3(bathSession.zone==='sink'?4.5:0,3.4,-6));c.zoom=Math.min(size.width/(bathSession.zone==='overview'?7.8:size.width<700?3.9:5.1),size.height/(bathSession.zone==='overview'?5.5:3.65));const direction=c.position.clone().sub(controls.target).normalize(),right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),direction).normalize(),up=new T.Vector3().crossVectors(direction,right).normalize();const shift=size.width<700?up.multiplyScalar(-size.height/c.zoom*.23):right.multiplyScalar(size.width/c.zoom*.18);controls.target.add(shift);c.position.add(shift);}
   else if(growthSession&&room==='playroom'){controls.target.set(growthSession.zone==='open'?4.6:1.99,.48,-10.17);c.position.copy(controls.target).add(new T.Vector3(5.8,['track','roll'].includes(growthSession.kind)?6.4:4.8,.2));c.zoom=Math.min(size.width/3.4,size.height/3.9);const view=c.position.clone().sub(controls.target).normalize(),right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),view).normalize(),up=new T.Vector3().crossVectors(view,right).normalize();const shift=up.multiplyScalar(-size.height/c.zoom*.06);c.position.add(shift);controls.target.add(shift);}
   else if(objectFocus){controls.target.fromArray(objectFocus.center);c.position.copy(controls.target).add(new T.Vector3().fromArray(d.eye).sub(new T.Vector3().fromArray(d.target)).normalize().multiplyScalar(8));const extent=Math.max(.8,objectFocus.extent);c.zoom=Math.min(size.width/(extent*1.4),size.height/(extent*1.08));}
   else c.zoom=Math.min(size.width/d.span,size.height/(d.span*.62))*1.06;
  }
  c.lookAt(controls.target);c.left=-size.width/2;c.right=size.width/2;c.top=size.height/2;c.bottom=-size.height/2;c.near=.05;c.far=150;c.updateProjectionMatrix();if(!cookingFocus)controls.update();
  if(last&&last.room===room&&last.mode===mode&&(last.nurseryKey!==nurserySession?.zone||last.bathKey!==bathSession?.zone||last.focus!==focus||last.shelfFocus!==shelfFocus||last.cookingFocus!==cookingFocus||last.cookingPhase!==cookingPhase||last.objectKey!==objectFocus?.key||last.growthKey!==(growthSession?growthSession.kind+growthSession.zone:undefined))&&!matchMedia('(prefers-reduced-motion: reduce)').matches){tween.current={position,target,zoom,endPosition:c.position.clone(),endTarget:controls.target.clone(),endZoom:c.zoom,elapsed:0};c.position.copy(position);controls.target.copy(target);c.zoom=zoom;c.updateProjectionMatrix();controls.update()}
  previous.current={nurseryKey:nurserySession?.zone,bathKey:bathSession?.zone,room,mode,focus,shelfFocus,cookingFocus,cookingPhase,objectKey:objectFocus?.key,growthKey:growthSession?growthSession.kind+growthSession.zone:undefined};
  if(room&&mode==='room'){const[x0,x1,y0,y1]=roomBox(room);gl.clippingPlanes=[new T.Plane(new T.Vector3(1,0,0),-x0+.48),new T.Plane(new T.Vector3(-1,0,0),x1+.48),new T.Plane(new T.Vector3(0,0,1),y1+.48),new T.Plane(new T.Vector3(0,0,-1),-y0+.48)];}else gl.clippingPlanes=[];
  (window as any).__chujian3D={room:room||'home',mode,scene,renderer:gl,camera,hiddenFaces:room?hiddenWallFaces(room):[]};
  return()=>{gl.clippingPlanes=[]};
 },[room,mode,focus,shelfFocus,cookingFocus,cookingPhase,cookingRecipe,objectFocus,wardrobeFocus,growthSession?.kind,growthSession?.zone,bathSession?.zone,bathSession?.blank,bathSession?.phase,nurserySession?.zone,nurserySession?.blank,size,controls,c,gl,scene,camera]);
 useFrame((_,dt)=>{if(wardrobeFocus||cookingPaused||bathSession?.paused||nurserySession?.paused||document.querySelector('dialog[open], [aria-modal="true"]:not(.growth-games):not(.bathroom-experience):not(.nursery-experience)'))return;if(cookingFocus||growthSession||bathSession||nurserySession){controls.enabled=false;const move=tween.current;if(move){const t=Math.min((move.elapsed+=Math.min(dt,.05)*1000)/520,1),ease=t*t*(3-2*t);c.position.lerpVectors(move.position,move.endPosition,ease);controls.target.lerpVectors(move.target,move.endTarget,ease);c.zoom=T.MathUtils.lerp(move.zoom,move.endZoom,ease);if(t===1)tween.current=null;}c.up.set(0,1,0);c.lookAt(controls.target);c.updateProjectionMatrix();return;}const move=tween.current;if(move){controls.enabled=false;const t=Math.min((move.elapsed+=Math.min(dt,.05)*1000)/520,1),ease=t*t*(3-2*t);c.position.lerpVectors(move.position,move.endPosition,ease);controls.target.lerpVectors(move.target,move.endTarget,ease);c.zoom=T.MathUtils.lerp(move.zoom,move.endZoom,ease);c.updateProjectionMatrix();if(t===1){tween.current=null;controls.enabled=true}}controls.update();if(shelfFocus&&!tween.current&&!shelfReported.current){shelfReported.current=true;shelfReady.current()}});
 useEffect(()=>{const sync=()=>{controls.enabled=!nurserySession&&!bathSession&&!growthSession&&!cookingFocus&&!wardrobeFocus&&!document.querySelector('dialog[open], [aria-modal="true"]')};const observer=new MutationObserver(sync);observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open'],childList:true});sync();return()=>observer.disconnect()},[controls,cookingFocus,wardrobeFocus,!!growthSession,!!bathSession,!!nurserySession]);
 return null;
}
function sceneInteractionOpen(){return !!document.querySelector('.care-experience,.nursery-experience,.bathroom-experience,.growth-games,.toy-gallery,dialog[open]')}
function RoomModel({id,gltf,bunny,room,mode,open,fridgeAnchor,taken,cooking,wardrobe=false,disableCribHover=false,interactionActive=false,onSelect,onHover}:{id:string;gltf:GLTF;bunny?:GLTF;room?:RoomId;mode:Mode;open:boolean;fridgeAnchor:[number,number,number];taken:FoodId[];cooking:boolean;wardrobe?:boolean;disableCribHover?:boolean;interactionActive?:boolean;onSelect:(r:RoomId|undefined,o:T.Object3D,p:T.Vector3)=>void;onHover:(name:string)=>void}){
 const model=useMemo(()=>{const clone=gltf.scene.clone(true);if(id==='architecture')applyArchitectureFinishes(clone,!room);if(id==='kitchen'&&cooking)removeOriginalBowl(clone);if(id==='kitchen'){clone.updateMatrixWorld(true);const stove=new T.Group();stove.name='Kitchen_TwoBurner_Stove';stove.position.set(7.9,0,0);clone.add(stove);stove.updateMatrixWorld(true);const parts:T.Object3D[]=[];clone.traverse(o=>{if(o instanceof T.Mesh&&/^Kitchen_(Hob|Oven|Burner)/.test(o.name))parts.push(o)});for(const o of parts){stove.attach(o);if(o.name.startsWith('Kitchen_Burner'))o.userData.twoBurnerRemoved=true;}stove.scale.x=1.6;stove.position.x=7.65;for(const [label,x] of [['Left',7.32],['Right',7.988]] as const){const zone=new T.Mesh(new T.RingGeometry(.18,.20,48),new T.MeshBasicMaterial({color:'#cbd5cf',side:T.DoubleSide}));zone.name=`Kitchen_CookZone_${label}`;zone.rotation.x=-Math.PI/2;zone.position.set(x,1.03,-.72);clone.add(zone);}}if(id==='baby'){updateNurserySeating(clone,bunny?.scene);widenNurseryCrib(clone);}if(id==='living'){const ball=clone.getObjectByName('SM_Living_Pastel_Ball');if(ball)ball.visible=false;}if(!room&&['adult','baby','playroom'].includes(id))arrangeOverview(clone,id);return clone},[gltf,id,!!room,bunny,cooking]);
 const{gl}=useThree();
 const sofaHover=useMemo(()=>id==='living'?prepareSofaHover(model):null,[model,id]),sofaActive=useRef(false);
 const objectOutlines=useMemo(()=>id==='architecture'?[]:prepareObjectOutlines(model,roomObjectHoverKey,o=>!isLivingSofaPart(objectName(o))&&!isStaticFurniture(objectName(o))&&!o.userData.web_floor&&!(id==='living'&&/rug|carpet|地毯/i.test(objectName(o)+' '+o.name))),[model,id]),hoverKey=useRef('');
 useEffect(()=>{sofaActive.current=false;hoverKey.current=''},[room,mode,cooking,wardrobe]);
 useLayoutEffect(()=>{if(!disableCribHover&&!interactionActive)return;restoreObjectOutlines(interactionActive?objectOutlines:objectOutlines.filter(e=>e.key==='nursery-crib-and-accessories'));if(interactionActive){sofaActive.current=false;hoverKey.current='';if(sofaHover)animateSofaHover(sofaHover,false,1,true);}if(hoverKey.current==='nursery-crib-and-accessories'){hoverKey.current='';gl.domElement.style.cursor=''}},[disableCribHover,interactionActive,objectOutlines,gl,sofaHover]);
 const[familyArt,setFamilyArt]=useState(()=>readArtworks().length>0);useEffect(()=>{const sync=()=>setFamilyArt(readArtworks().length>0);window.addEventListener('chujian:artworks',sync);return()=>window.removeEventListener('chujian:artworks',sync)},[]);
 const transfers=useRef<{object:T.Object3D;start:T.Vector3;end:T.Vector3;elapsed:number}[]>([]);
 useEffect(()=>{if(id==='fridge-open'){model.position.fromArray(fridgeAnchor);model.updateMatrixWorld(true)}},[model,id,fridgeAnchor]);
 useEffect(()=>{const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>();for(const source of [gltf.scene,bunny?.scene])source?.traverse(o=>{if(o instanceof T.Mesh){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m)}});return()=>{const released=new Set<unknown>();model.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.LineSegments){if(!geometries.has(o.geometry)&&!released.has(o.geometry)){released.add(o.geometry);o.geometry.dispose()}for(const m of Array.isArray(o.material)?o.material:[o.material])if(!materials.has(m)&&!released.has(m)){released.add(m);m.dispose()}}})}},[model,gltf,bunny]);
 useEffect(()=>{model.traverse(o=>{if(o instanceof T.Mesh){o.castShadow=false;o.receiveShadow=false;if(id==='fridge-open')o.userData.fridge=true;const cutawayDecor=room==='playroom'&&mode==='room'&&id==='living'&&/^(Living_decor|Living_growthChart|Living_WallShelf)/.test(o.name);o.visible=!(id==='baby'&&(/^Nursery_(Teddy|Crib_Towel|Towel)/.test(o.name)||/^Nursery_.*Mobile/.test(o.name)))&&!(wardrobe&&id==='baby'&&/^Nursery_Cabinet_/.test(o.name))&&!(id==='living'&&familyArt&&/^Living_decor/.test(o.name))&&o.name!=='SM_Living_Pastel_Ball'&&!o.userData.overviewHidden&&!o.userData.twoBurnerRemoved&&!cutawayDecor&&(id==='architecture'?architectureVisible(o,room,mode):id==='fridge-open'?(open||taken.includes(foodNodes[o.name]))&&!(cooking&&taken.includes(foodNodes[o.name])):!(id==='kitchen'&&open&&isFridge(o)));}})},[model,id,room,mode,open,taken,cooking,wardrobe,familyArt]);
 useEffect(()=>{
  if(id!=='fridge-open')return;
  model.updateMatrixWorld(true);
  model.traverse(o=>{const food=foodNodes[o.name];if(!food)return;o.userData.food=food;
   if(!o.userData.fridgePosition)o.userData.fridgePosition=o.position.toArray();
   const original=new T.Vector3().fromArray(o.userData.fridgePosition);
   if(taken.includes(food)&&!o.userData.onCounter){
    o.position.copy(original);o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o),center=b.getCenter(new T.Vector3()),destination=foodDestinations[food];
    const delta=destination.clone().sub(new T.Vector3(center.x,b.min.y,center.z));const end=original.clone().add(delta);
    o.userData.onCounter=true;o.userData.counterPosition=end.toArray();transfers.current.push({object:o,start:original,end,elapsed:0});
   }else if(!taken.includes(food)){o.position.copy(original);o.userData.onCounter=false;transfers.current=transfers.current.filter(t=>t.object!==o)}
  });
 },[model,id,taken]);
 useFrame((_,dt)=>{animateObjectOutlines(objectOutlines,room&&mode==='room'&&!interactionActive&&!sceneInteractionOpen()&&!cooking&&!wardrobe&&!document.querySelector('.growth-games')&&!(disableCribHover&&hoverKey.current==='nursery-crib-and-accessories')?hoverKey.current:'',dt,matchMedia('(prefers-reduced-motion: reduce)').matches);if(sofaHover)animateSofaHover(sofaHover,sofaActive.current&&!interactionActive&&!sceneInteractionOpen()&&room==='living'&&mode==='room',dt,matchMedia('(prefers-reduced-motion: reduce)').matches);transfers.current=transfers.current.filter(t=>{t.elapsed+=dt;const f=Math.min(t.elapsed/.65,1),ease=f*f*(3-2*f);t.object.position.lerpVectors(t.start,t.end,ease);t.object.position.y+=Math.sin(f*Math.PI)*.25;return f<1})});
 function visible(o:T.Object3D){let n:T.Object3D|null=o;while(n){if(!n.visible)return false;n=n.parent}return true}
 const select=(e:ThreeEvent<MouseEvent>)=>{if(e.delta>5||!visible(e.object))return;e.stopPropagation();if(isStaticFurniture(objectName(e.object)))return;const entry=objectOutlines.find(x=>x.key===roomObjectHoverKey(e.object)),point=e.point.clone();if(entry&&!matchMedia('(prefers-reduced-motion: reduce)').matches)point.y-=.07*entry.amount;restoreObjectOutlines(objectOutlines);hoverKey.current='';gl.domElement.style.cursor='';const r:RoomId|undefined=id==='architecture'?floorRooms[e.object.userData.web_floor]:id as RoomId;onSelect(r,e.object,point)};
 return <primitive object={model} dispose={null} onClick={select} onPointerOver={(e:ThreeEvent<PointerEvent>)=>{if(!visible(e.object)||interactionActive||sceneInteractionOpen())return;e.stopPropagation();const target=roomObjectHoverKey(e.object),interactive=(isLivingSofaPart(objectName(e.object))||objectOutlines.some(x=>x.key===target))&&!(disableCribHover&&target==='nursery-crib-and-accessories');hoverKey.current=e.pointerType!=='touch'&&interactive?target:'';gl.domElement.style.cursor=room&&interactive?'pointer':'';sofaActive.current=e.pointerType!=='touch'&&room==='living'&&isLivingSofaPart(objectName(e.object));const food=foodNodes[e.object.name];if(room&&isBottlePoint(objectName(e.object),e.point)){onHover('点击查看宝宝今日奶粉用量');return;}if(room==='playroom'&&objectName(e.object).includes('toyRack')){onHover('绘本架 · 点击查看');return;}onHover('')}} onPointerOut={()=>{sofaActive.current=false;hoverKey.current='';gl.domElement.style.cursor='';onHover('')}}/>;
}
type Props={nurserySession?:NurseryRoomSession|null;wardrobeSessionId?:string;bathSession?:BathRoomSession|null;growthSession?:GrowthSession|null;room?:RoomId;onRoom?:(room:RoomId)=>void;fridgeOpen?:boolean;onFridgeToggle?:()=>void;focused?:boolean;onObject?:(id:string)=>void;takenIngredients?:FoodId[];onIngredient?:(food:FoodId)=>void;cookingState?:ReturnType<typeof newCooking>;wardrobe?:boolean;wardrobeCity?:string;babyStyle?:string;onWardrobeClose?:()=>void};
export const loadCareAsset=asset;
const noFood:FoodId[]=[];
export function HouseScene({nurserySession,wardrobeSessionId,bathSession,growthSession,room,onRoom,fridgeOpen=false,onFridgeToggle,focused=false,onObject,takenIngredients=noFood,onIngredient,cookingState,wardrobe=false,wardrobeCity='',babyStyle='boy',onWardrobeClose}:Props){
 const wardrobeFlow=useWardrobeFlow(wardrobe,babyStyle);
 const [retry,setRetry]=useState(0),[paintedKey,setPaintedKey]=useState(''),[workbenchReady,setWorkbenchReady]=useState(!cookingState);const failedUrl=useRef('');
 const [mode,setMode]=useState<Mode>(room?'room':'plan');const [assets,setAssets]=useState<Record<string,GLTF>>({});const [error,setError]=useState('');const [hover,setHover]=useState('');const [note,setNote]=useState('');const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const[hoveredRoom,setHoveredRoom]=useState<RoomId|undefined>(undefined);const planLabel=useRef<HTMLDivElement>(null);
 const[shelfFocus,setShelfFocus]=useState(false);const[objectFocus,setObjectFocus]=useState<ObjectFocus|null>(null);
 useEffect(()=>{if(wardrobe){setObjectFocus(null);setShelfFocus(false)}},[wardrobe]);
 useLayoutEffect(()=>{if(nurserySession){setShelfFocus(false);setObjectFocus(null);setHover('');setNote('')}},[!!nurserySession]);
 const immersive=!!nurserySession||!!bathSession||!!growthSession||wardrobe||!!cookingState||shelfFocus||!!objectFocus||focused;
 const viewingRoom=mode==='plan'?undefined:room;
 const ids=useMemo(()=>['architecture',...(!viewingRoom||viewingRoom==='baby'?['nursery-bunny']:[]),...(viewingRoom?[viewingRoom]:roomOrder.map(id=>id+'-overview')),...(viewingRoom==='kitchen'&&(fridgeOpen||takenIngredients.length)?['fridge-open']:[])],[viewingRoom,fridgeOpen,takenIngredients.length]);
 useEffect(()=>{let alive=true;setError('');setAssets(s=>Object.fromEntries(Object.entries(s).filter(([id])=>ids.includes(id))));for(const id of cache.keys())if(id!=='architecture'&&!id.endsWith('-overview')&&!ids.includes(id))cache.delete(id);for(const id of ids)asset(id).then(gltf=>{if(alive)setAssets(s=>({...s,[id]:gltf}))}).catch(()=>{if(alive)setError('场景暂未加载完成，请重试。')});return()=>{alive=false}},[ids,retry]);
 useEffect(()=>{setMode(room?'room':'plan');setNote('');setHover('');setShelfFocus(false);setObjectFocus(null)},[room]);
 useEffect(()=>{const close=()=>{if(timer.current)clearTimeout(timer.current);setObjectFocus(null)};window.addEventListener('chujian:growth-close',close);return()=>{window.removeEventListener('chujian:growth-close',close);if(timer.current)clearTimeout(timer.current)}},[room]);
 useEffect(()=>{const close=()=>{setShelfFocus(false);setObjectFocus(null)};window.addEventListener('chujian:bookshelf-close',close);return()=>window.removeEventListener('chujian:bookshelf-close',close)},[]);
 function select(id:RoomId|undefined,o:T.Object3D,p:T.Vector3){if(cookingState||wardrobe||nurserySession||bathSession||growthSession||document.querySelector('.growth-games'))return;if(!viewingRoom){if(o.name!=='Floor_LIV'||-p.z>=6.2){if(id)navigate(id)}return;}const name=objectName(o);if(isStaticFurniture(name))return;if(viewingRoom==='playroom'&&(o.userData.web_floor||!id))return;if(!o.userData.web_floor){if(viewingRoom==='living'&&/decor|Picture|Frame/i.test(name)){onObject?.('gallery');return;}if(viewingRoom==='living'&&isLivingSofaPart(name)){onObject?.('sofa-hub');return;}if(viewingRoom==='bath'&&/bathtub/i.test(name)){onObject?.('bath-game');return;}if(viewingRoom==='bath'&&/sink/i.test(name)){onObject?.(p.y>1.4?'bath-mirror':'clean-care');return;}if(viewingRoom==='bath'&&/towelSet/i.test(name)){onObject?.('bath-towels');return;}if(viewingRoom==='bath'&&/bathTowel/i.test(name)){onObject?.('after-bath');return;}if(viewingRoom==='bath'&&/shelf|bathroomOverall/i.test(name)){onObject?.('bath-supplies');return;}if(viewingRoom==='living'&&/growthChart/.test(name)){onObject?.('growth-room');return;}if(viewingRoom==='baby'&&/Cabinet|Hanger|ClothingRail|ClothesRail|衣挂/i.test(name+' '+o.name)){onObject?.('wardrobe');return;}if(viewingRoom==='baby'&&/Mobile/i.test(name)){onObject?.('sensory-play');return;}if(viewingRoom==='baby'&&/Curtain/i.test(name)){onObject?.('nursery-environment');return;}if(viewingRoom==='baby'&&/Shelf|Book/i.test(name)){onObject?.('nursery-shelf');return;}if(viewingRoom==='baby'&&/Crib|crib/.test(name)){onObject?.('sleep-hub');return;}if(viewingRoom==='baby'&&/Rocker/.test(name)){onObject?.('soothe');return;}if(viewingRoom==='baby'&&/Mobile/.test(name)){onObject?.('sensory-play');return;}if(['baby','adult'].includes(viewingRoom)&&/book|Book|Shelf|shelf/.test(name)){onObject?.('reading');return;}}if(viewingRoom==='playroom'&&name.includes('toyRack')){setNote('');setHover('');if(!shelfFocus)setShelfFocus(true);else{const row=T.MathUtils.clamp(Math.floor((1.02-p.y)/.29),0,2),column=p.z<-12.14?1:0;onObject?.(`book:${row*2+column}`)}return;}if(viewingRoom==='kitchen'&&/Kitchen_(Sink_Prep_Cabinets|.*Counter|.*Cabinet|Hob|Oven|CookZone)|长条橱柜|长柜/i.test(name+' '+o.name)){onObject?.('cooking-choice');return;}if(isBottlePoint(name,p)){onObject?.('bottles');return;}const food=foodNodes[o.name];if(viewingRoom==='kitchen'&&food){onObject?.('food-discovery');return;}if(viewingRoom==='kitchen'&&(isFridge(o)||o.name.includes('OpenFridge')||o.userData.fridge)){onFridgeToggle?.();return;}if(viewingRoom==='living'&&/table/i.test(name)){onObject?.('family-game');return;}if(viewingRoom==='playroom'&&/toyCabinet/i.test(name)){onObject?.('toy-list');return;}if(viewingRoom==='playroom'&&/play[_ ]?pen|Separated|围栏/i.test(name)){onObject?.('growth-play');return;}if(viewingRoom==='kitchen'&&/chair/i.test(name)){onObject?.('meal-habits');return;}setNote('');setHover('');if(o.userData.web_floor){if(viewingRoom!=='playroom')setObjectFocus(null);return;}const key=focusKey(o);if(objectFocus?.key===key){if(viewingRoom!=='playroom')setObjectFocus(null);return;}let root:T.Object3D=o;while(root.parent)root=root.parent;root.updateMatrixWorld(true);const bounds=new T.Box3();root.traverse(n=>{if(n instanceof T.Mesh&&n.visible&&focusKey(n)===key)bounds.union(new T.Box3().setFromObject(n))});if(bounds.isEmpty())bounds.setFromObject(o);setObjectFocus({key,center:bounds.getCenter(new T.Vector3()).toArray() as [number,number,number],extent:Math.max(...bounds.getSize(new T.Vector3()).toArray())})}
 const ready=ids.every(id=>assets[id]);
 // A cooking step changes the camera and props, not the loaded workbench session.
 const roomKey=ids.join('|'),workbenchKey=`${cookingState?.recipeId}-${retry}`;
 const [preparedCooking,setPreparedCooking]=useState('');
 const paintKey=`${roomKey}-${retry}`;
 useEffect(()=>{setWorkbenchReady(!cookingState);setError('')},[workbenchKey,!!cookingState]);
 const sceneReady=ready&&paintedKey===paintKey&&(!cookingState||workbenchReady)&&!error;
 useEffect(()=>{if(!cookingState)setPreparedCooking('');else if(sceneReady)setPreparedCooking(workbenchKey)},[!!cookingState,sceneReady,workbenchKey]);
 const loadingBusy=!!error||(!sceneReady&&(!cookingState||preparedCooking!==workbenchKey));
 const retryScene=()=>{if(failedUrl.current){useLoader.clear(GLTFLoader,failedUrl.current);failedUrl.current=''}setError('');setAssets({});setPaintedKey('');setWorkbenchReady(!cookingState);setRetry(n=>n+1)};

 const fridgeAnchor=useMemo<[number,number,number]>(()=>{let pivot:[number,number,number]=[12,0,-.7];assets.kitchen?.scene.traverse(o=>{if(isFridge(o)&&o.userData.editor_pivot)pivot=o.userData.editor_pivot});return pivot},[assets.kitchen]);
 function navigate(next:RoomId){if(onRoom)onRoom(next);else window.dispatchEvent(new CustomEvent('chujian:room',{detail:next}));}
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(document.querySelector('.growth-games'))return;if(document.querySelector('.age-knowledge[aria-modal="true"]'))return;if(e.key==='Escape'&&!document.querySelector('dialog[open], .growth-games')){setShelfFocus(false);setObjectFocus(null);return;}if(immersive||document.querySelector('.storybook-loading[data-loading-busy=true]'))return;if(!room||e.repeat||!['ArrowLeft','ArrowRight'].includes(e.key)||/input|textarea|select/i.test((e.target as HTMLElement).tagName)||document.querySelector('dialog[open], [role="dialog"]'))return;e.preventDefault();const index=roomOrder.indexOf(room),step=e.key==='ArrowRight'?1:-1;navigate(roomOrder[(index+step+roomOrder.length)%roomOrder.length]);};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[room,onRoom,immersive]);
 return <div className="house-3d" data-3d-room={room||'home'} data-scene-ready={sceneReady} data-assets-loaded={ids.filter(id=>assets[id]).length} data-assets-total={ids.length} data-load-error={error} data-immersive={immersive} data-bath-focus={bathSession?.zone||''} data-growth-focus={growthSession?.id||''} data-shelf-focus={shelfFocus} data-cooking-focus={!!cookingState} data-object-focus={objectFocus?.key||''} data-hovered-room={hoveredRoom||''}>
  <Canvas orthographic camera={{position:[9.4,35,-6.7],near:.05,far:150,zoom:40}} dpr={nurserySession?.blank?[1,2]:[1,1.5]} shadows={false} gl={{antialias:true,alpha:false,preserveDrawingBuffer:true}} onCreated={({gl})=>{gl.outputColorSpace=T.SRGBColorSpace;gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1;gl.shadowMap.enabled=false}}>
   {(!viewingRoom||viewingRoom==='playroom')&&<PlayroomWallDecor onInspect={o=>{if(!viewingRoom){navigate('playroom');return;}const key=o.name;if(objectFocus?.key===key){if(viewingRoom!=='playroom')setObjectFocus(null);return;}const b=new T.Box3().setFromObject(o);setObjectFocus({key,center:b.getCenter(new T.Vector3()).toArray() as [number,number,number],extent:Math.max(...b.getSize(new T.Vector3()).toArray())})}}/>}
   {!viewingRoom&&<OverviewDressing onRoom={navigate}/>}
   {!viewingRoom&&<PlanHover onChange={setHoveredRoom} labelRef={planLabel}/>}
   {!viewingRoom&&hoveredRoom&&<RoomGlow room={hoveredRoom}/>}
   {(!viewingRoom||viewingRoom==='living')&&<ObjectHoverFeedback disabled={!!nurserySession||!!bathSession||!!growthSession||wardrobe||!!cookingState||shelfFocus}><FamilyArtworkWall onOpen={()=>window.dispatchEvent(new CustomEvent('chujian:activity',{detail:'gallery'}))}/></ObjectHoverFeedback>}<LightRig/><NurseryRoomMood night={!!nurserySession?.night} active={!!nurserySession&&nurserySession.zone==='curtains'}/><CameraRig room={viewingRoom} mode={mode} focus={focused} shelfFocus={shelfFocus} cookingFocus={!!cookingState} cookingPhase={cookingState?.phase} cookingRecipe={cookingState?.recipeId} cookingPaused={!!cookingState?.paused} objectFocus={objectFocus} wardrobeFocus={wardrobe} growthSession={growthSession} bathSession={bathSession} nurserySession={nurserySession} onShelfReady={()=>onObject?.('reading')}/>
   {(!viewingRoom||viewingRoom==='kitchen')&&cookingState?.recipeId!=='cereal'&&<ObjectHoverFeedback disabled={!!nurserySession||!!bathSession||!!growthSession||wardrobe||!!cookingState||shelfFocus}><WarmingBowl onPart={(_part,e)=>select('kitchen',e.object,e.point)}/></ObjectHoverFeedback>}
   {cookingState&&<WorkbenchBoundary key={workbenchKey} onError={e=>{failedUrl.current=e.message.match(/\/models\/[^ :]+\.glb/)?.[0]||'';setError('厨具还没有准备好，请重新加载。')}}><Suspense fallback={null}><CookingWorkbench state={cookingState}/><DrawReady key={workbenchKey} onReady={()=>setWorkbenchReady(true)}/></Suspense></WorkbenchBoundary>}
   <group name='original-room-furniture' visible={!nurserySession?.blank&&!bathSession?.blank}>{ids.filter(id=>id!=='nursery-bunny').map(id=>assets[id]&&<RoomModel key={id} id={id.replace('-overview','')} gltf={assets[id]} bunny={assets['nursery-bunny']} room={viewingRoom} mode={mode} open={fridgeOpen} fridgeAnchor={fridgeAnchor} taken={takenIngredients} wardrobe={wardrobe} interactionActive={!!nurserySession||!!bathSession||!!growthSession||wardrobe||!!cookingState||shelfFocus} disableCribHover={!!nurserySession&&['cry','cry-detail'].includes(nurserySession.page)} cooking={!!cookingState&&cookingState.recipeId!=='cereal'} onSelect={select} onHover={setHover}/>)}</group>
   {nurserySession&&assets.baby&&<NurseryInRoom session={nurserySession}/>}
   {bathSession&&assets.bath&&<BathroomInRoom session={bathSession}/>}
   {growthSession&&assets.playroom&&<GrowthInRoom session={growthSession} gltf={assets.playroom}/>}
   {wardrobe&&assets.baby&&<NurseryWardrobeScene gltf={assets.baby} flow={wardrobeFlow}/>}
   {ready&&<DrawReady key={`${roomKey}-${retry}`} onReady={()=>setPaintedKey(paintKey)}/> }
  </Canvas>
  {!sceneReady&&<div className="house-load" style={{display:'none'}} aria-hidden="true"/>}
  <PlayfulLoading busy={loadingBusy} label={cookingState?'烹饪游戏':room?roomNames[room]:'初见的家'} kind={cookingState?'wash':!viewingRoom?'welcome':undefined} error={error} onRetry={retryScene} loaded={cookingState?undefined:ids.filter(id=>assets[id]).length} total={cookingState?undefined:ids.length}/>

  {wardrobe&&<WardrobeHUD sessionId={wardrobeSessionId} flow={wardrobeFlow} city={wardrobeCity} onClose={()=>onWardrobeClose?.()}/>}
  {viewingRoom&&!immersive&&<div className="house-view-controls" role="group" aria-label="场景视角"><button aria-pressed={mode==='plan'} onClick={()=>{if(room)window.dispatchEvent(new Event('chujian:overview'));else setMode('plan')}}>俯瞰</button>{room&&<button aria-pressed={mode==='room'} onClick={()=>{setMode('room');setShelfFocus(false);setObjectFocus(null)}}>房间</button>}</div>}
  {!nurserySession&&!bathSession&&!growthSession&&!wardrobe&&!cookingState&&(shelfFocus||objectFocus)&&<button className="interaction-back" aria-label="返回" onClick={()=>{setShelfFocus(false);setObjectFocus(null)}}>← 返回</button>}
  {room&&!immersive&&<div className="house-room-label">{roomNames[room]}</div>}
  {!viewingRoom&&hoveredRoom&&<div ref={planLabel} className="plan-room-name">{roomNames[hoveredRoom]}</div>}
  {viewingRoom&&!immersive&&hover&&<div className="house-hover">{hover}</div>}<StatusIndicator message={note} className="house-object-note"/>
 </div>;
}





