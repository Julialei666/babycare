import * as T from 'three';
/** Keep the real sofa's meshes, materials and world transforms intact. */
export function prepareSofaHover(model:T.Object3D){
 const found=model.getObjectByName('living-sofa-hover');if(found)return found as T.Group;
 model.updateMatrixWorld(true);const root=new T.Group();root.name='living-sofa-hover';model.add(root);root.updateMatrixWorld(true);
 const parts:T.Mesh[]=[];model.traverse(o=>{if(!(o instanceof T.Mesh))return;let n:T.Object3D|null=o;while(n){if(/Sofa|sofa|^Living_bunny/.test(String(n.userData.web_object_id||n.name))){parts.push(o);break}n=n.parent}});
 for(const mesh of parts){let n:T.Object3D=mesh;while(n.parent&&!n.userData.web_object_id)n=n.parent;mesh.userData.web_object_id=n.userData.web_object_id||n.name;root.attach(mesh);
  const outline=new T.Mesh(mesh.geometry,new T.MeshBasicMaterial({color:'#ffffff',side:T.BackSide,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));outline.name='sofa-soft-outline';outline.scale.setScalar(1.018);outline.raycast=()=>{};outline.renderOrder=1;mesh.add(outline);
 }
 root.userData.baseY=root.position.y;root.userData.hoverAmount=0;root.userData.sofaParts=parts.length;return root;
}
export function animateSofaHover(root:T.Group,target:boolean,dt:number,reduced:boolean){
 const amount=T.MathUtils.damp(Number(root.userData.hoverAmount)||0,target?1:0,15,Math.min(dt,.05));root.userData.hoverAmount=amount;
 root.position.y=root.userData.baseY+(reduced?0:amount*.07);
 root.traverse(o=>{if(o instanceof T.Mesh&&o.name==='sofa-soft-outline')(o.material as T.MeshBasicMaterial).opacity=amount*.36});
}
export type ObjectOutline={key:string;outline:T.Mesh|T.LineSegments;amount:number;source?:T.Mesh;applied:T.Vector3;expected:T.Vector3};
/** Keep the original hierarchy and pivots; moving parts remain animation-safe. */
export function prepareObjectOutlines(root:T.Object3D,keyFor:(o:T.Object3D)=>string,include:(o:T.Mesh)=>boolean=()=>true){
 const entries:ObjectOutline[]=[],parts:T.Mesh[]=[];root.traverse(o=>{if(o instanceof T.Mesh&&!/soft-outline/.test(o.name)&&include(o))parts.push(o)});
 for(const mesh of parts){let outline=mesh.children.find(o=>o.name==='interaction-soft-outline') as T.Mesh|T.LineSegments|undefined;
  if(!outline){mesh.geometry.computeBoundingBox();const dim=mesh.geometry.boundingBox!.getSize(new T.Vector3()),flat=Math.min(dim.x,dim.y,dim.z)<.00001;
   outline=flat?new T.LineSegments(new T.EdgesGeometry(mesh.geometry),new T.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false,toneMapped:false})):new T.Mesh(mesh.geometry,new T.MeshBasicMaterial({color:'#ffffff',side:T.BackSide,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));outline.name='interaction-soft-outline';outline.visible=false;outline.scale.setScalar(1.014);outline.raycast=()=>{};outline.renderOrder=1;mesh.add(outline)}
  // A child mesh already follows a lifted mesh ancestor: never lift it twice.
  const key=keyFor(mesh);let parent=mesh.parent,source:T.Mesh|undefined=mesh;
  while(parent&&parent!==root){if(parent instanceof T.Mesh&&parts.includes(parent)&&keyFor(parent)===key){source=undefined;break}parent=parent.parent}
  entries.push({key,outline,amount:0,source,applied:new T.Vector3(),expected:mesh.position.clone()});
 }return entries;
}
function removeLift(e:ObjectOutline){if(e.source&&e.source.position.distanceToSquared(e.expected)<1e-12)e.source.position.sub(e.applied);e.applied.set(0,0,0)}
export function restoreObjectOutlines(entries:ObjectOutline[]){for(const e of entries){removeLift(e);e.amount=0;(e.outline.material as T.Material).opacity=0;e.outline.visible=false}}
export function animateObjectOutlines(entries:ObjectOutline[],key:string,dt:number,reduced=false){for(const e of entries){const goal=e.key===key?1:0;if(!goal&&e.amount===0&&e.applied.lengthSq()===0){e.outline.visible=false;continue;}
 removeLift(e);e.amount=T.MathUtils.damp(e.amount,goal,17,Math.min(dt,.05));if(e.amount<.0001)e.amount=0;
 if(e.source){if(!reduced&&e.amount>0){const parent=e.source.parent;if(parent){parent.updateWorldMatrix(true,false);const base=parent.worldToLocal(new T.Vector3());e.applied.copy(parent.worldToLocal(new T.Vector3(0,.07*e.amount,0))).sub(base)}else e.applied.set(0,.07*e.amount,0);e.source.position.add(e.applied)}e.expected.copy(e.source.position)}
 (e.outline.material as T.Material).opacity=e.amount*.36;e.outline.visible=e.amount>.001;
}}
