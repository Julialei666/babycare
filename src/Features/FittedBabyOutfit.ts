import * as T from 'three';

export type BabyOutfit={color:string;placed:boolean;left:boolean;right:boolean;hem:boolean};
/** Fit a garment layer to the supplied baby's own clothes and share its existing skeleton. */
export function createFittedBabyOutfit(root:T.Object3D){
 const entries:{mesh:T.SkinnedMesh;material:T.MeshStandardMaterial;uniforms:{[key:string]:T.IUniform}}[]=[];
 const sources:T.SkinnedMesh[]=[];root.traverse(o=>{if(o instanceof T.SkinnedMesh&&o.name!=='wardrobe-fitted-outfit')sources.push(o)});
 for(const source of sources){
  source.frustumCulled=false;
  const g=source.geometry.clone(),si=g.getAttribute('skinIndex'),sw=g.getAttribute('skinWeight'),p=g.getAttribute('position'),normal=g.getAttribute('normal');if(!si||!sw){g.dispose();continue}
  const zones=new Float32Array(p.count),eligible=new Uint8Array(p.count),index:number[]=[];
  for(let i=0;i<p.count;i++){let torso=0,left=0,right=0;for(let j=0;j<4;j++){const n=source.skeleton.bones[si.getComponent(i,j)]?.name||'',w=sw.getComponent(i,j);if(['pelvis','spine'].includes(n))torso+=w;if(/^L_(upper_arm|forearm)$/.test(n))left+=w;if(/^R_(upper_arm|forearm)$/.test(n))right+=w}eligible[i]=torso+left+right>.48?1:0;zones[i]=left>torso&&left>=right?1:right>torso&&right>left?2:0;if(normal&&eligible[i])p.setXYZ(i,p.getX(i)+normal.getX(i)*.00065,p.getY(i)+normal.getY(i)*.00065,p.getZ(i)+normal.getZ(i)*.00065)}
  const count=g.index?.count??p.count;for(let i=0;i<count;i+=3){const a=g.index?g.index.getX(i):i,b=g.index?g.index.getX(i+1):i+1,c=g.index?g.index.getX(i+2):i+2;if(eligible[a]&&eligible[b]&&eligible[c])index.push(a,b,c)}
  g.setIndex(index);g.clearGroups();g.setAttribute('outfitZone',new T.BufferAttribute(zones,1));g.computeBoundingBox();g.computeBoundingSphere();
  const base=Array.isArray(source.material)?source.material[0]:source.material;
  const material=new T.MeshStandardMaterial({map:(base as T.MeshStandardMaterial).map,color:'#ffffff',roughness:.94,metalness:0,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const uniforms={outfitColor:{value:new T.Color('#bdd8c8')},outfitEnabled:{value:0},outfitLeft:{value:0},outfitRight:{value:0},outfitHem:{value:0}};
  material.onBeforeCompile=shader=>{Object.assign(shader.uniforms,uniforms);shader.vertexShader='attribute float outfitZone; varying float vOutfitZone;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOutfitZone=outfitZone;');shader.fragmentShader='uniform vec3 outfitColor;uniform float outfitEnabled;uniform float outfitLeft;uniform float outfitRight;uniform float outfitHem;varying float vOutfitZone;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   if(outfitEnabled<0.5)discard;
   float low=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));
   float high=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));
   if(low<0.18||(high-low)/max(high,0.001)>0.36)discard;
   float coverage=vOutfitZone>1.5?outfitRight:vOutfitZone>0.5?outfitLeft:1.0;
   if(coverage<0.01)discard;
   vec3 fabric=outfitColor*(0.76+0.24*high);
   diffuseColor.rgb=mix(diffuseColor.rgb,fabric,coverage);
  `)};
  material.customProgramCacheKey=()=> 'baby-fitted-outfit-v1';
  const mesh=new T.SkinnedMesh(g,material);mesh.name='wardrobe-fitted-outfit';mesh.position.copy(source.position);mesh.quaternion.copy(source.quaternion);mesh.scale.copy(source.scale);mesh.bindMode=source.bindMode;mesh.bind(source.skeleton,source.bindMatrix);mesh.frustumCulled=false;mesh.renderOrder=source.renderOrder+1;source.parent!.add(mesh);entries.push({mesh,material,uniforms});
 }
 return{update(outfit:BabyOutfit|undefined,dt:number){for(const e of entries){e.uniforms.outfitEnabled.value=outfit?.placed?1:0;if(outfit)e.uniforms.outfitColor.value.set(outfit.color);e.uniforms.outfitLeft.value=T.MathUtils.damp(e.uniforms.outfitLeft.value,outfit?.left?1:0,10,dt);e.uniforms.outfitRight.value=T.MathUtils.damp(e.uniforms.outfitRight.value,outfit?.right?1:0,10,dt);e.uniforms.outfitHem.value=outfit?.hem?1:0;e.mesh.visible=!!outfit?.placed;}},dispose(){for(const e of entries){e.mesh.removeFromParent();e.mesh.geometry.dispose();e.material.dispose()}}};
}
