import * as T from 'three';
/** Edit private scene-clone geometries only. The source GLB remains intact. */
export function updateNurserySeating(model:T.Object3D,bunny?:T.Object3D){model.updateMatrixWorld(true);const parts:T.Mesh[]=[];model.traverse(o=>{if(o instanceof T.Mesh&&o.name.startsWith('Nursery_Rocker_'))parts.push(o)});if(!parts.length)return;const box=new T.Box3();parts.forEach(o=>box.union(new T.Box3().setFromObject(o)));const center=box.getCenter(new T.Vector3());
 let removed=0;
 for(const mesh of parts){const src=mesh.geometry,a=src.getAttribute('position'),index=src.index,out:number[]=[],v=new T.Vector3(),points:T.Vector3[]=[];for(let i=0;i<a.count;i++)points.push(v.fromBufferAttribute(a,i).applyMatrix4(mesh.matrixWorld).clone());const count=index?index.count:a.count;for(let i=0;i<count;i+=3){const ids=[0,1,2].map(k=>index?index.getX(i+k):i+k);const c=ids.reduce((sum,id)=>sum.add(points[id]),new T.Vector3()).multiplyScalar(1/3);const oldRabbit=c.x>17.55&&c.x<17.79&&c.y>.46&&c.y<.79&&c.z> -3.35&&c.z< -3.06;if(oldRabbit){removed++;continue}out.push(...ids)}const geometry=src.clone();geometry.setIndex(out);geometry.computeBoundingBox();geometry.computeBoundingSphere();mesh.geometry=geometry;mesh.userData.originalSofaBunnyRemoved=true;}
 const group=new T.Group();group.name='Nursery_Enlarged_Seating';group.position.set(center.x,box.min.y,center.z);model.add(group);group.updateMatrixWorld(true);parts.forEach(o=>group.attach(o));group.scale.setScalar(1.25);group.userData={uniformScale:1.25,removedOriginalBunnyTriangles:removed};
 if(bunny){const copy=bunny.clone(true);copy.name='Nursery_Rocker_Bunny_Copy';copy.position.set(17.668-center.x,.44, -3.21-center.z);copy.rotation.y=-Math.PI/2;copy.traverse(o=>{o.name='Nursery_Rocker_Bunny_Copy';o.userData={...o.userData,web_room:'baby',web_object_id:'Nursery_Rocker_Bunny_Copy',source:'Living_bunny_original_copy'};if(o instanceof T.Mesh){o.castShadow=false;o.receiveShadow=false}});group.add(copy);model.updateMatrixWorld(true);
  // Keep the cushion under the replacement rabbit and seat its feet on the real surface.
  const bunnyBox=new T.Box3().setFromObject(copy),foot=new T.Vector3(),vertex=new T.Vector3();let soleVertices=0;
  copy.traverse(o=>{if(o instanceof T.Mesh){const positions=o.geometry.getAttribute('position');for(let i=0;i<positions.count;i++){vertex.fromBufferAttribute(positions,i).applyMatrix4(o.matrixWorld);if(vertex.y<=bunnyBox.min.y+.008){foot.add(vertex);soleVertices++;}}}});
  if(soleVertices)foot.multiplyScalar(1/soleVertices);else bunnyBox.getCenter(foot);foot.y=bunnyBox.min.y;
  const ray=new T.Raycaster(new T.Vector3(foot.x,foot.y+.04,foot.z),new T.Vector3(0,-1,0),0,.35);let seat=ray.intersectObjects(parts,false)[0];
  if(!seat){for(const dx of [-.08,-.12,.08]){ray.ray.origin.x=foot.x+dx;const hit=ray.intersectObjects(parts,false)[0];if(hit&&hit.point.y<foot.y+.02){seat=hit;break;}}}
  if(seat){const origin=group.worldToLocal(foot.clone()),contact=group.worldToLocal(new T.Vector3(foot.x,seat.point.y-.002,foot.z));copy.position.add(contact.sub(origin));copy.userData.seatedOnCushion=true;}
 }model.updateMatrixWorld(true);
}
