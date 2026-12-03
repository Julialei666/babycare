import {useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
type V=[number,number,number];
const loader=new GLTFLoader();let clothes:Promise<[GLTF,GLTF]>|undefined;
export function loadNurseryClothes(){if(!clothes){clothes=Promise.all([loader.loadAsync('/care/models/light-shirt.glb'),loader.loadAsync('/care/models/soft-jacket.glb')]);clothes.catch(()=>{clothes=undefined})}return clothes}
export function NurseryGarment({gltf,p=[0,0,0],span=.65,color='#c1d8cc',yaw=0,onClick}:{gltf:GLTF;p?:V;span?:number;color?:string;yaw?:number;onClick?:()=>void}){
 const model=useMemo(()=>{const copy=gltf.scene.clone(true),materials:T.Material[]=[];copy.traverse(o=>{if(o instanceof T.Mesh){const recolor=(m:T.Material)=>{const c=m.clone();if(c instanceof T.MeshStandardMaterial||c instanceof T.MeshBasicMaterial){c.color.set(color);c.map=null}if(c instanceof T.MeshStandardMaterial){c.roughness=.95;c.metalness=0}materials.push(c);return c};o.material=Array.isArray(o.material)?o.material.map(recolor):recolor(o.material);o.castShadow=false;o.receiveShadow=false}});copy.updateMatrixWorld(true);const firstSize=new T.Box3().setFromObject(copy).getSize(new T.Vector3());if(firstSize.z>firstSize.x*1.6){copy.rotation.y+=Math.PI/2;copy.updateMatrixWorld(true)}const b=new T.Box3().setFromObject(copy),center=b.getCenter(new T.Vector3()),size=b.getSize(new T.Vector3()),root=new T.Group();root.add(copy);copy.position.add(new T.Vector3(-center.x,-b.min.y,-center.z));root.scale.setScalar(span/Math.max(size.x,size.y,size.z));return{root,materials}},[gltf,span,color]);
 useEffect(()=>()=>model.materials.forEach(m=>m.dispose()),[model]);return <group position={p} rotation={[0,yaw,0]} name="nursery-real-garment" onClick={onClick?e=>{e.stopPropagation();onClick()}:undefined}><primitive object={model.root} dispose={null}/></group>
}
export function NurseryWardrobe({gltf,open,onToggle,children,p=[-1.7,0,-.5],frontSign=1}:{gltf:GLTF;open:boolean;onToggle:()=>void;children?:React.ReactNode;p?:V;frontSign?:number}){
 const left=useRef<T.Group>(null),right=useRef<T.Group>(null);
 const model=useMemo(()=>{
  const meshes:T.Mesh[]=[];gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(o=>{if(o instanceof T.Mesh&&/^Nursery_Cabinet_/.test(o.name))meshes.push(o)});
  const bounds=new T.Box3();meshes.forEach(m=>bounds.union(new T.Box3().setFromObject(m)));const center=bounds.getCenter(new T.Vector3()),width=bounds.max.x-bounds.min.x,front=(frontSign>0?bounds.max.z:bounds.min.z)-center.z;
  const body=new T.Group(),doors=[new T.Group(),new T.Group()],geometries:T.BufferGeometry[]=[];
  for(const mesh of meshes){
   const src=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone();src.applyMatrix4(mesh.matrixWorld);src.translate(-center.x,-bounds.min.y,-center.z);
   const pos=src.getAttribute('position'),normal=src.getAttribute('normal'),uv=src.getAttribute('uv');const buckets=Array.from({length:3},()=>({p:[] as number[],n:[] as number[],uv:[] as number[]}));
   for(let i=0;i<pos.count;i+=3){const x=(pos.getX(i)+pos.getX(i+1)+pos.getX(i+2))/3,y=(pos.getY(i)+pos.getY(i+1)+pos.getY(i+2))/3,z=(pos.getZ(i)+pos.getZ(i+1)+pos.getZ(i+2))/3;const door=Math.abs(x)<width*.43&&y>.22&&y<1.98&&frontSign*z>frontSign*front-.115;const bucket=buckets[door?(x<0?1:2):0];for(let k=0;k<3;k++){const j=i+k;bucket.p.push(pos.getX(j),pos.getY(j),pos.getZ(j));if(normal)bucket.n.push(normal.getX(j),normal.getY(j),normal.getZ(j));if(uv)bucket.uv.push(uv.getX(j),uv.getY(j))}}
   buckets.forEach((bucket,i)=>{if(!bucket.p.length)return;const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(bucket.p,3));if(bucket.n.length)geo.setAttribute('normal',new T.Float32BufferAttribute(bucket.n,3));if(bucket.uv.length)geo.setAttribute('uv',new T.Float32BufferAttribute(bucket.uv,2));const m=new T.Mesh(geo,mesh.material);m.name=i?'Nursery_original_door_'+i:mesh.name;geometries.push(geo);if(i){m.position.set(-(i===1?-1:1)*width*.44,0,-front+.05*frontSign);doors[i-1].add(m)}else body.add(m)});src.dispose();
  }
  return{body,doors,geometries,width,front};
 },[gltf,frontSign]);
 useEffect(()=>()=>model.geometries.forEach(g=>g.dispose()),[model]);
 useFrame((_,dt)=>{if(left.current)left.current.rotation.y=T.MathUtils.damp(left.current.rotation.y,open?-1.55*frontSign:0,8,dt);if(right.current)right.current.rotation.y=T.MathUtils.damp(right.current.rotation.y,open?1.55*frontSign:0,8,dt)});
 return <group position={p} name="nursery-original-wardrobe" onClick={e=>{e.stopPropagation();onToggle()}}>
  <primitive object={model.body} dispose={null}/><group ref={left} position={[-model.width*.44,0,model.front-.05*frontSign]}><primitive object={model.doors[0]} dispose={null}/></group><group ref={right} position={[model.width*.44,0,model.front-.05*frontSign]}><primitive object={model.doors[1]} dispose={null}/></group>
  {open&&<group onClick={e=>e.stopPropagation()}><mesh position={[0,1.08,model.front-.16*frontSign]}><boxGeometry args={[model.width*.82,1.68,.14]}/><meshStandardMaterial color="#e8e7d8" roughness={1}/></mesh><mesh position={[0,1.64,model.front+.015*frontSign]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.018,.018,model.width*.76,16]}/><meshStandardMaterial color="#d8bf96" roughness={.9}/></mesh>{children}</group>}
 </group>
}
