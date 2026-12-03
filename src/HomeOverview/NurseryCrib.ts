import * as T from 'three';

export const nurseryCribWidthScale=1.4;
/** Widen private crib geometries around their shared center; keep height, length and placement. */
export function widenNurseryCrib(scene:T.Object3D){
 scene.updateMatrixWorld(true);
 const parts:T.Mesh[]=[],box=new T.Box3();
 scene.traverse(o=>{if(o instanceof T.Mesh&&/^Nursery_Crib_/.test(o.name)){parts.push(o);box.union(new T.Box3().setFromObject(o))}});
 if(!parts.length||parts.every(o=>o.userData.nurseryWidthScale===nurseryCribWidthScale))return;
 const z=box.getCenter(new T.Vector3()).z;
 const world=new T.Matrix4().makeTranslation(0,0,z).multiply(new T.Matrix4().makeScale(1,1,nurseryCribWidthScale)).multiply(new T.Matrix4().makeTranslation(0,0,-z));
 for(const mesh of parts){if(mesh.userData.nurseryWidthScale===nurseryCribWidthScale)continue;const local=mesh.matrixWorld.clone().invert().multiply(world).multiply(mesh.matrixWorld);mesh.geometry=mesh.geometry.clone().applyMatrix4(local);mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere();mesh.userData.nurseryWidthScale=nurseryCribWidthScale;}
}
