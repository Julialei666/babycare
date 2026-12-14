import {StepPill,useGameSound} from './ImmersiveGame';
import {CerealScene,CerealHUD} from './CerealLesson';
import {GamePause} from './GamePause';
import {BroccoliScene,BroccoliHUD} from './BroccoliRecipe';
import {RecipeIngredients,BabyBowl,CuttingKnife} from './CookingAssets';
import {BeefScene,BeefHUD} from './BeefRecipe';
import {BeefPiece,BeefBlender} from './BeefTools';
import {Suspense,useEffect,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame,useLoader,useThree,type ThreeEvent} from '@react-three/fiber';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {cookingLabels,gamePhases,newCooking} from './cooking-machine.mjs';
import './CookingGame.css';
import './ImmersiveGame.css';
type State=ReturnType<typeof newCooking>;
type Action={type:string;value?:string};
type Props={state:State;dispatch:(a:Action)=>void;ingredients:boolean;onGetIngredients:()=>void;onFinish:()=>void;onReset:()=>void;inline?:boolean;onClose?:()=>void;soundEnabled?:boolean;onToggleSound?:()=>void};
type SceneProps={state:State;holding:boolean;action:(type:string,value?:string)=>void;startHold:()=>void;stopHold:()=>void;inKitchen?:boolean};
function CookingCamera(){const{camera,size,scene,gl}=useThree();useEffect(()=>{const c=camera as T.OrthographicCamera;c.position.set(5,6,8);c.lookAt(0,.65,0);c.zoom=Math.min(size.width/8.5,size.height/5.1);c.updateProjectionMatrix();(window as any).__chujianCooking={...(window as any).__chujianCooking,camera,scene,renderer:gl}},[camera,size,scene,gl]);return null}
function Asset({name,size=1,...props}:{name:string;size?:number;position?:[number,number,number];rotation?:[number,number,number]}){
 const gltf=useLoader(GLTFLoader,`/models/cooking/${name}.glb`);
 const {model,scale}=useMemo(()=>{const model=gltf.scene.clone(true),box=new T.Box3().setFromObject(model),extent=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());model.position.sub(new T.Vector3(center.x,box.min.y,center.z));model.traverse(o=>{if(o instanceof T.Mesh){o.castShadow=false;o.receiveShadow=false}});return{model,scale:size/Math.max(extent.x,extent.y,extent.z)}},[gltf,size]);
 return <group name={`cook-${name}`} {...props} scale={scale}><primitive object={model} dispose={null}/></group>;
}
function dragPoint(e:ThreeEvent<PointerEvent>,camera:T.Camera,canvas:HTMLCanvasElement,plane:T.Plane,out:T.Vector3,_locked=false){camera.updateMatrixWorld(true);const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.nativeEvent.clientX-r.left)/r.width*2-1,-(e.nativeEvent.clientY-r.top)/r.height*2+1),camera);return ray.ray.intersectPlane(plane,out)}
function shown(o:T.Object3D){let n:T.Object3D|null=o;while(n){if(!n.visible)return false;n=n.parent}return true}
function DragFood({children,position,resetKey,name,inKitchen=false}:{children:React.ReactNode;position:[number,number,number];resetKey:string;name:string;inKitchen?:boolean}){
 const {camera,gl}=useThree();const group=useRef<T.Group>(null),drag=useRef(false),plane=useRef(new T.Plane()),offset=useRef(new T.Vector3());
 useEffect(()=>{group.current?.position.fromArray(position)},[resetKey]);
 return <group ref={group} name={name} position={position} onPointerDown={e=>{if(!shown(e.object))return;e.stopPropagation();const g=group.current!;drag.current=true;const world=g.getWorldPosition(new T.Vector3());plane.current.setFromNormalAndCoplanarPoint(new T.Vector3(0,1,0),world);const v=dragPoint(e,camera,gl.domElement,plane.current,new T.Vector3(),inKitchen);if(v)offset.current.copy(world).sub(v);(e.target as any).setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(!drag.current)return;e.stopPropagation();const g=group.current!,v=dragPoint(e,camera,gl.domElement,plane.current,new T.Vector3(),inKitchen);if(v){v.add(offset.current);g.parent?.worldToLocal(v);g.position.x=T.MathUtils.clamp(v.x,-3.9,3.2);g.position.z=T.MathUtils.clamp(v.z,-1.1,1.1)}}} onPointerUp={e=>{e.stopPropagation();drag.current=false;try{(e.target as any).releasePointerCapture(e.pointerId)}catch{}}} onPointerCancel={()=>{drag.current=false}}>{children}</group>
}
const potPosition=new T.Vector3(2.1,1.08,0),boardPosition=new T.Vector3(-.55,.72,.2);
function GameScene({state:s,holding,action,startHold,stopHold,inKitchen=false}:SceneProps){
 const {camera,gl}=useThree();const {phase}=s,cereal=s.recipeId==='cereal',foodColor=({beef:s.steam>=20?'#aa7e68':'#c5605c',chicken:'#e2c4a8',egg:'#f1d887',broccoli:'#89ac72',pear:'#e8e3b5',mix2:'#a9ab78'} as Record<string,string>)[s.recipeId]||'#f2b759',knife=useRef<T.Group>(null),spoon=useRef<T.Group>(null),chunks=useRef<T.Group>(null),flow=useRef<T.Group>(null),steam=useRef<T.Group>(null);const dragging=useRef(false),chopAt=useRef(-100),previousCuts=useRef(s.cuts),stirAngle=useRef(0),plane=useMemo(()=>new T.Plane(new T.Vector3(0,1,0),inKitchen?-(.68+.78*.52):-.78),[inKitchen]);
 const waterSurface=useRef<T.Mesh>(null),pour=useRef<T.Group>(null),pourTime=useRef(10);
 useEffect(()=>{if(s.water)pourTime.current=0},[s.water]);
 const chunkOffsets=useMemo(()=>Array.from({length:9},(_,i)=>new T.Vector3((i%3-1)*.22,0,(Math.floor(i/3)-1)*.22)),[]);
 useEffect(()=>{if(s.cuts!==previousCuts.current){chopAt.current=performance.now()/1000;previousCuts.current=s.cuts}},[s.cuts]);
 useFrame(({clock},dt)=>{if(s.paused)return;const t=clock.elapsedTime;pourTime.current+=dt;if(waterSurface.current)waterSurface.current.position.y=T.MathUtils.damp(waterSurface.current.position.y,1.08,4,dt);if(pour.current){pour.current.visible=s.water&&!s.lid&&phase==='steam'&&pourTime.current<1.3;pour.current.children.forEach((o,i)=>{o.position.y=2-((t*1.7+i*.12)%.9)})}if(knife.current){const elapsed=performance.now()/1000-chopAt.current;knife.current.position.y=.85-(elapsed<.35?Math.sin(elapsed/.35*Math.PI)*.22:0);knife.current.rotation.z=elapsed<.35?Math.sin(elapsed/.35*Math.PI)*-.25:0}
  if(spoon.current){if(phase==='blend'&&holding)stirAngle.current+=dt*5;spoon.current.position.set((cereal?-1.61:2.1)+Math.cos(stirAngle.current)*.12,cereal?.94:1.35,(cereal?.57:0)+Math.sin(stirAngle.current)*.12);spoon.current.rotation.set(.1,.4,1.62)}
  if(chunks.current&&!dragging.current){const target=s.recipeId==='beef'&&['blend','serve','done'].includes(phase)?new T.Vector3(-.55,.95,.3):['steam','peel','blend-load','blend','serve','done'].includes(phase)?potPosition:boardPosition;chunks.current.position.lerp(target,Math.min(1,dt*7))}
  flow.current?.children.forEach((o,i)=>{o.position.y=1.68-((t*1.7+i*.19)%.9)});
  steam.current?.children.forEach((o,i)=>{const f=(t*.55+i*.17)%1;o.position.set(2.1+Math.sin(t+i)*.24,1.15+f*.9,Math.cos(t+i)*.2);o.scale.setScalar(.08+f*.1);(o as T.Mesh<T.SphereGeometry,T.MeshBasicMaterial>).material.opacity=(1-f)*.36});
 });
 const hold=(e:ThreeEvent<PointerEvent>)=>{if(!shown(e.object))return;e.stopPropagation();(e.target as any).setPointerCapture(e.pointerId);startHold()};
 const dragStart=(e:ThreeEvent<PointerEvent>)=>{if(phase!=='load')return;e.stopPropagation();dragging.current=true;(e.target as any).setPointerCapture(e.pointerId)};
 const dragMove=(e:ThreeEvent<PointerEvent>)=>{if(!dragging.current||!chunks.current)return;e.stopPropagation();const v=new T.Vector3();if(dragPoint(e,camera,gl.domElement,plane,v,inKitchen)){chunks.current.parent?.worldToLocal(v);chunks.current.position.copy(v)}};
 const dragEnd=(e:ThreeEvent<PointerEvent>)=>{if(!dragging.current)return;e.stopPropagation();dragging.current=false;try{(e.target as any).releasePointerCapture(e.pointerId)}catch{}if(chunks.current&&Math.hypot(chunks.current.position.x-2.1,chunks.current.position.z)<.8)action('load')};
 const mixture=phase==='blend'||phase==='serve'||phase==='done';
 if(s.recipeId==='broccoli')return <BroccoliScene s={s} action={action} hold={hold} stop={stopHold} holding={holding}/>;
 if(s.recipeId==='beef')return <BeefScene s={s} action={action} hold={hold} stop={stopHold} holding={holding}/>;
 if(cereal)return <><group name="cook-collected-liquid" position={[-2.6,.58,.25]} onClick={e=>{e.stopPropagation();if(phase==='water')action('water')}}><mesh><cylinderGeometry args={[.13,.13,.4,16]}/><meshStandardMaterial color="#dce9e1"/></mesh><mesh position={[0,.24,0]}><cylinderGeometry args={[.1,.1,.08,16]}/><meshStandardMaterial color="#a9c8b5"/></mesh></group><group onClick={e=>{e.stopPropagation();if(phase==='serve')action('serve')}}><BabyBowl fill={cereal?s.scoops>0:s.served} color={cereal?(s.water?'#ede4bf':'#ead7a0'):foodColor}/></group><group name="cook-cereal-packet" position={[-.75,.68,.25]} onClick={e=>{e.stopPropagation();if(phase==='measure')action('scoop')}}><mesh><boxGeometry args={[.34,.6,.22]}/><meshStandardMaterial color="#e8d8ac"/></mesh><mesh position={[0,0,.115]}><planeGeometry args={[.23,.3]}/><meshBasicMaterial color="#f7f2df" side={T.DoubleSide}/></mesh></group><group ref={spoon} visible={phase==='blend'} onPointerDown={hold} onPointerUp={stopHold}><Asset name="cooking-spoon" size={1.05}/></group></>;
 return <>
  {!inKitchen&&<><color attach="background" args={['#f2eee4']}/><ambientLight intensity={2}/><hemisphereLight args={[0xffffff,0xffffff,.7]}/><directionalLight position={[3,7,4]} intensity={1.8}/><directionalLight position={[-4,4,-2]} intensity={1.1}/>
  <mesh position={[0,.17,0]}><boxGeometry args={[7.4,.25,3.2]}/><meshStandardMaterial color="#eee7d4" roughness={1}/></mesh>
  <mesh position={[0,-.4,0]}><boxGeometry args={[7.15,.9,2.9]}/><meshStandardMaterial color="#cee0d1" roughness={1}/></mesh>
  <mesh position={[-3.55,.34,0]}><boxGeometry args={[1.55,.1,1.8]}/><meshStandardMaterial color="#bed5db"/></mesh>
  <mesh position={[-3.55,.4,0]}><boxGeometry args={[1.25,.06,1.45]}/><meshStandardMaterial color="#9ebfc6"/></mesh>
  </>}
  <group onPointerDown={phase==='wash'?hold:undefined} onPointerUp={stopHold} onPointerCancel={stopHold}>
   {inKitchen&&<mesh position={[-3.55,1.2,-.7]}><boxGeometry args={[.45,.7,.35]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>}
   {!inKitchen&&<>
   <mesh position={[-3.55,1.23,-.65]}><cylinderGeometry args={[.055,.055,1.2,16]}/><meshStandardMaterial color="#a5b4b0" roughness={.5}/></mesh>
   <mesh position={[-3.55,1.78,-.4]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.055,.055,.55,16]}/><meshStandardMaterial color="#a5b4b0"/></mesh>
   <mesh position={[-3.55,1.72,-.13]}><cylinderGeometry args={[.065,.065,.18,16]}/><meshStandardMaterial color="#a5b4b0"/></mesh>
   <mesh position={[-2.15,1.04,-.65]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.075,.075,.25,16]}/><meshStandardMaterial color={holding?'#82bdd2':'#e1c58c'}/></mesh></>}
  </group>
  <group ref={flow} visible={phase==='wash'&&holding}>{Array.from({length:6},(_,i)=><mesh key={i} position={[-3.55+(i%2)*.035,1.5,-.13]}><sphereGeometry args={[.026,8,8]}/><meshBasicMaterial color="#83c3d8" transparent opacity={.75}/></mesh>)}</group>
  <group visible={phase==='wash'||phase==='cut'}>
   <DragFood inKitchen={inKitchen} name="cook-draggable-pumpkin" resetKey={phase} position={phase==='wash'?[-3.55,.45,0]:[-.55,.46,.2]}><RecipeIngredients recipe={s.recipeId==='mix1'?'pumpkin':s.recipeId}/></DragFood>
  </group>
  {!(s.recipeId==='beef'&&['blend-load','blend','serve','done'].includes(phase))&&<Asset name="cutting-board" size={1.2} rotation={[0,Math.PI/2,0]} position={[-.55,.33,.2]}/>}
  {phase==='cut'&&<CuttingKnife paused={!!s.paused} cuts={s.cuts} onCut={e=>{e.stopPropagation();action('cut')}}/>}
  <group name="cook-pumpkin-chunks" ref={chunks} position={[-.55,.72,.2]} visible={['load','steam','peel','blend-load','blend'].includes(phase)} onPointerDown={dragStart} onPointerMove={dragMove} onPointerUp={dragEnd}>
   {s.recipeId==='egg'&&['steam','peel'].includes(phase)?<mesh position={[0,0,0]} scale={[.25,.33,.25]}><sphereGeometry args={[1,20,16]}/><meshStandardMaterial color="#f4eddc"/></mesh>:chunkOffsets.map((v,i)=><mesh key={i} position={v.toArray()} scale={phase==='blend'?Math.max(.02,1-s.blend/24):1}><boxGeometry args={[.2,.18,.2]}/><meshStandardMaterial color={s.recipeId==='mix2'?(i%2?'#8caf70':s.steam>=20?'#aa7e68':'#c5605c'):foodColor} roughness={1}/></mesh>)}
  </group>
  {!inKitchen&&<mesh position={[2.1,.34,0]}><cylinderGeometry args={[.68,.7,.12,32]}/><meshStandardMaterial color="#9aa9a0"/></mesh>}
  <mesh position={[2.1,.69,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.42,.53,32]}/><meshBasicMaterial color={s.heat==='off'?'#667b6e':s.heat==='high'?'#e58964':'#f2be77'}/></mesh>
  <group onPointerDown={phase==='blend'?hold:undefined} onPointerUp={stopHold} onClick={e=>{e.stopPropagation();if(phase==='steam'&&!s.water)action('water');else if(phase==='steam'&&s.water&&!s.lid)action('lid');else if(phase==='blend-load')action('blend-load');else if(phase==='serve')action('serve')}}><Asset name="pot" size={1.55} position={[2.1,.65,0]}/></group>
  {s.water&&!s.served&&<mesh ref={waterSurface} position={[2.1,.9,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.49,40]}/><meshStandardMaterial color={mixture?foodColor:'#c4dce0'} transparent opacity={mixture?1:.45} depthWrite={mixture} roughness={1}/></mesh>}
  <group ref={pour} visible={false}>{Array.from({length:7},(_,i)=><mesh key={i} position={[2.1,1.9,0]}><sphereGeometry args={[.035,8,8]}/><meshBasicMaterial color="#8bc4d8" transparent opacity={.8}/></mesh>)}</group>
  <group name="cook-lid-interaction" onClick={e=>{e.stopPropagation();if(phase==='steam')action('lid')}}><Asset name="pot-lid" size={1.2396} position={phase==='steam'&&s.lid?[2.1,1.3303,0]:[3.4,.71,0]}/></group>
  <group ref={steam} visible={phase==='steam'&&s.water&&s.lid&&s.heat!=='off'}>{Array.from({length:5},(_,i)=><mesh key={i}><sphereGeometry args={[1,10,10]}/><meshBasicMaterial color="#ffffff" transparent opacity={.3} depthWrite={false}/></mesh>)}</group>
  {s.recipeId==='beef'&&['blend-load','blend','serve','done'].includes(phase)&&<BeefBlender running={phase==='blend'&&holding} progress={s.blend} served={s.served} onHold={phase==='blend'?hold:()=>{}} onStop={stopHold} onLoad={()=>{if(phase==='blend-load')action('blend-load')}}/>}
  <group ref={spoon} visible={s.recipeId!=='beef'&&(phase==='blend'||phase==='serve')} onPointerDown={phase==='blend'?hold:undefined} onPointerUp={stopHold}><Asset name="cooking-spoon" size={1.05}/></group>
  <group onClick={e=>{e.stopPropagation();if(phase==='serve')action('serve')}}><BabyBowl fill={cereal?s.scoops>0:s.served} color={cereal?(s.water?'#ede4bf':'#ead7a0'):foodColor}/></group>
  {s.recipeId==='mix1'&&<group position={[-2.6,.36,.6]}><RecipeIngredients recipe="cereal"/></group>}
  <group visible={s.recipeId==='legacy'&&['wash','cut','load'].includes(phase)}><DragFood inKitchen={inKitchen} name="cook-draggable-millet" resetKey={phase} position={[-1.1,.6,.65]}><mesh><cylinderGeometry args={[.16,.15,.35,16]}/><meshStandardMaterial color="#f0dca2"/></mesh></DragFood></group>
 </>;
}
export function CookingGame({state:original,shopping=false,dispatch,ingredients,onGetIngredients,onFinish,onReset,inline=false,onClose,soundEnabled=false,onToggleSound}:Props & {shopping?:boolean}){
 const state=shopping?{...original,paused:true}:original;
 useGameSound(soundEnabled,state.phase);
 const [holding,setHolding]=useState(false),[running,setRunning]=useState(false),[cutBusy,setCutBusy]=useState(false);const cutTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined),cutLock=useRef(false),finishLock=useRef(false);const phase=state.phase,phases=gamePhases(state),index=phases.indexOf(phase);
 useEffect(()=>{(window as any).__chujianCooking={...(window as any).__chujianCooking,state}},[state]);
 useEffect(()=>{const stop=()=>setHolding(false);window.addEventListener('pointerup',stop);window.addEventListener('pointercancel',stop);window.addEventListener('blur',stop);return()=>{window.removeEventListener('pointerup',stop);window.removeEventListener('pointercancel',stop);window.removeEventListener('blur',stop)}},[]);
 useEffect(()=>{setHolding(false)},[phase]);
 useEffect(()=>{if(!ingredients||!holding||state.paused)return;const type=phase==='c-stir'?'lesson-stir':['wash','b-rinse'].includes(phase)?'wash':['blend','raw-blend'].includes(phase)?'blend':null;if(!type)return;const timer=setInterval(()=>dispatch({type}),120);return()=>clearInterval(timer)},[ingredients,holding,phase,state.paused,dispatch]);
 useEffect(()=>{if(state.paused||!ingredients||phase!=='steam'||!state.water||!state.lid||state.heat!=='medium')return;const timer=setInterval(()=>dispatch({type:'tick'}),250);return()=>clearInterval(timer)},[ingredients,phase,state.water,state.lid,state.heat,state.paused,dispatch]);
 useEffect(()=>()=>{if(cutTimer.current)clearTimeout(cutTimer.current)},[]);
 function action(type:string,value?:string){if(!ingredients||state.paused)return;if(type==='cut'){if(cutLock.current)return;cutLock.current=true;setCutBusy(true);window.dispatchEvent(new CustomEvent('chujian:knife-cut',{detail:{index:state.cuts}}));cutTimer.current=setTimeout(()=>{dispatch({type,value});cutLock.current=false;setCutBusy(false)},340);return;}if(type==='serve'&&(phase==='serve'||phase==='c-summary')){if(finishLock.current)return;finishLock.current=true;onFinish();}dispatch({type,value})}
 useEffect(()=>{if(['collect','c-intro'].includes(phase))finishLock.current=false;if(state.paused||!['cut','b-trim'].includes(phase)){setHolding(false);if(cutTimer.current)clearTimeout(cutTimer.current);cutLock.current=false;setCutBusy(false)}},[phase,state.paused]);
 const pause=shopping?null:<GamePause paused={!!original.paused} onChange={v=>dispatch({type:'pause',value:v as any})} onReset={onReset} soundEnabled={soundEnabled} onToggleSound={onToggleSound}/>;
 const startHold=()=>{if(ingredients&&!state.paused)setHolding(true)},stopHold=()=>setHolding(false);
 useEffect(()=>{if(!inline)return;const receive=(e:Event)=>{const a=(e as CustomEvent).detail;if(a.type==='hold-start')startHold();else if(a.type==='hold-stop')stopHold();else action(a.type,a.value)};window.addEventListener('chujian:cook',receive);return()=>window.removeEventListener('chujian:cook',receive)},[inline,ingredients,phase,state.paused,state.cuts,dispatch]);
 useEffect(()=>{window.dispatchEvent(new CustomEvent('chujian:cook-holding',{detail:holding}))},[holding]);
 if(state.recipeId==='cereal')return <><CerealHUD s={state} action={action} holding={holding} startHold={startHold} stopHold={stopHold} onClose={onClose}/>{pause}</>;
 if(state.recipeId==='broccoli')return <><BroccoliHUD cutting={cutBusy} s={state} action={action} hold={e=>{e.stopPropagation();if(typeof e.pointerId==='number')e.currentTarget?.setPointerCapture?.(e.pointerId);startHold()}} stop={stopHold} onClose={onClose} onReset={onReset}/>{pause}</>;
 if(state.recipeId==='beef')return <><BeefHUD cutting={cutBusy} s={state} action={action} hold={e=>{e.stopPropagation();if(typeof e.pointerId==='number')e.currentTarget?.setPointerCapture?.(e.pointerId);startHold()}} stop={stopHold} onClose={onClose} onReset={onReset}/>{pause}</>;
 const progress=phase==='wash'?state.wash/12:phase==='cut'?state.cuts/5:phase==='steam'?state.steam/20:phase==='blend'?state.blend/24:phase==='done'?1:0;
 const instructions:Record<string,string>={collect:state.recipeId==='cereal'?'点击冰箱中的本次谷物配料；储存与冲调按实际产品说明。':`点击冰箱里的食材，取出${state.recipeTitle}所需配料。`,measure:'点击台面谷物包，分3次加入碗中。游戏动作不代表实际克数，实际按包装说明。',water:'核对包装说明后加入适用液体；不自行改变冲调比例。',peel:'鸡蛋充分煮熟后去壳，取少量蛋体压泥。',wash:'食材可自由拖动；按住水龙头冲洗食材。',cut:'点击刀具，完成 5 次切块。',load:'把切好的食材拖入锅中；食材留在锅内，再加入清水。',steam:'点击锅体加入清水，点击锅盖盖好，再选择中火。游戏进度不代表实际时长；食材需充分熟制。','blend-load':'牛肉熟制后，将熟牛肉块移入破壁机。',blend:state.recipeId==='beef'?'按住破壁机或下方按钮，把熟牛肉打成细腻泥状。':'按住搅拌勺或下方按钮，把食材搅拌成糊。',serve:'点击台面上的小碗，盛出做好的辅食。',done:'做好啦！这一碗温柔，已经记在辅食记录里。'};
 return <section className={`cooking-game ${inline?'cooking-inline':''}`} aria-busy={cutBusy} aria-label={`${state.recipeTitle}三维小游戏`}>
  {inline&&<button className="cooking-back" onClick={onClose} aria-label="返回">← 返回</button>}
  <div className="cooking-trail" aria-label="烹饪步骤"><StepPill index={index} total={phases.length-1} label={(cookingLabels as Record<string,string>)[phase]}/></div>
  {!inline&&<div className="cooking-canvas"><Canvas orthographic camera={{position:[5,6,8],zoom:70,near:.1,far:50}} shadows={false} dpr={[1,1.5]} onCreated={({camera,gl})=>{camera.lookAt(0,.65,0);gl.shadowMap.enabled=false;gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.05;setRunning(true)}}><CookingCamera/><Suspense fallback={null}><GameScene state={state} holding={holding} action={action} startHold={startHold} stopHold={stopHold}/></Suspense></Canvas>{!running&&<div className="cooking-load">正在准备厨具…</div>}{!ingredients&&<div className="cooking-ingredients"><p>先到冰箱取出南瓜和小米</p><button className="primary-button" onClick={onGetIngredients}>去冰箱取食材</button></div>}</div>}
  {inline&&!ingredients&&phase!=='collect'&&<div className="cooking-inline-ingredients"><button className="primary-button" onClick={onGetIngredients}>去冰箱取南瓜和小米</button></div>}
  <div className="cooking-instruction" aria-live="polite"><div><h3>{state.recipeTitle} · {(cookingLabels as Record<string,string>)[phase]}</h3><p>{instructions[phase]}</p></div><span>{phase==='done'?'完成':`${Math.min(index+1,phases.length-1)} / ${phases.length-1}`}</span></div>
  {['wash','cut','steam','blend'].includes(phase)&&<progress aria-label="当前烹饪进度" max="1" value={progress}/>}
  <div className="cooking-actions">
   {phase==='collect'&&<button className="primary-button" onClick={()=>window.dispatchEvent(new Event('chujian:collect-game-food'))}>取出本次配料</button>}
   {phase==='measure'&&<button className="primary-button" onClick={()=>action('scoop')}>加入谷物 · {state.scoops} / 3</button>}
   {phase==='water'&&<button className="primary-button" onClick={()=>action('water')}>按包装说明加入液体</button>}
   {phase==='blend-load'&&<button className="primary-button" onClick={()=>action('blend-load')}>把熟牛肉放入破壁机</button>}
   {phase==='peel'&&<button className="primary-button" onClick={()=>action('peel')}>全熟后去壳，准备压泥</button>}
   {phase==='wash'&&<button className="primary-button" disabled={!ingredients} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);startHold()}} onPointerUp={stopHold} onPointerCancel={stopHold} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();startHold()}}} onKeyUp={stopHold}>按住冲洗食材</button>}
   {phase==='cut'&&<button className="primary-button" disabled={!ingredients||cutBusy} onClick={()=>action('cut')}>切下一刀 · {state.cuts} / 5</button>}
   {phase==='load'&&<button className="primary-button" onClick={()=>action('load')}>将切好的食材放入锅中</button>}
   {phase==='steam'&&<><button className="primary-button" disabled={state.water} onClick={()=>action('water')}>{state.water?'已加入清水':'加入清水'}</button><button className="primary-button" disabled={!state.water||state.lid} onClick={()=>action('lid')}>{state.lid?'已盖好锅盖':'盖上锅盖'}</button><div className="cooking-heat" role="group" aria-label="火候">{[['off','关闭'],['low','小火'],['medium','中火'],['high','大火']].map(([value,label])=><button key={value} aria-pressed={state.heat===value} disabled={!state.water||!state.lid} onClick={()=>action('heat',value)}>{label}</button>)}</div>{state.heat==='high'&&<span role="status">火力偏大，调到中火。</span>}</>}
   {phase==='blend'&&<button className="primary-button" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);startHold()}} onPointerUp={stopHold} onPointerCancel={stopHold} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();startHold()}}} onKeyUp={stopHold}>{state.recipeId==='beef'?'按住破壁机打泥':'按住搅拌'}</button>}
   {phase==='serve'&&<button className="primary-button" onClick={()=>action('serve')}>盛入小碗</button>}
   {phase==='done'&&<button className="primary-button" onClick={onClose}>完成</button>}
  </div>
  {pause}<p className="cooking-note">游戏进度仅用于交互练习，不代表实际烹饪时长。厨具与食材：<a href="https://kenney.nl/assets/food-kit" target="_blank" rel="noreferrer">Kenney Food Kit · CC0</a>。</p>
 </section>;
}

// Mounted in the existing kitchen canvas; no second scene or canvas.
export function CookingWorkbench({state}:{state:State}){
 const workbench=useRef<T.Group>(null);useFrame(()=>{workbench.current?.traverse(o=>{if(o instanceof T.Mesh)o.renderOrder=100})});
 const[holding,setHolding]=useState(false);
 useEffect(()=>{const receive=(e:Event)=>setHolding((e as CustomEvent<boolean>).detail);window.addEventListener('chujian:cook-holding',receive);return()=>window.removeEventListener('chujian:cook-holding',receive)},[]);
 const action=(type:string,value?:string)=>window.dispatchEvent(new CustomEvent('chujian:cook',{detail:{type,value}}));
 if(state.recipeId==='cereal')return <CerealScene s={state}/>;
 if(state.phase==='collect')return <group name="cook-fridge-ingredient" userData={{recipeId:state.recipeId}} position={[12,1.35,-1.07]} scale={.48} rotation={[-.35,0,0]} onClick={e=>{e.stopPropagation();window.dispatchEvent(new Event('chujian:collect-game-food'))}}><RecipeIngredients recipe={state.recipeId}/></group>;
 return <group ref={workbench} name="kitchen-cooking-workbench" position={[9.08,.68,-.72]} rotation={[0,Math.PI,0]} scale={.52}><GameScene state={state} holding={holding} action={action} startHold={()=>action('hold-start')} stopHold={()=>action('hold-stop')} inKitchen/></group>;
}

