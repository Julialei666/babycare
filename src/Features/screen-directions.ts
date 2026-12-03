import * as T from 'three';

/** The caregiver's screen direction: negative = left, positive = right. */
export function groundScreenRight(camera:T.Camera,out=new T.Vector3()){
 out.set(1,0,0).applyQuaternion(camera.quaternion);
 out.y=0;
 if(out.lengthSq()<1e-8)out.set(1,0,0);
 return out.normalize();
}

export function screenSideFromGround(point:T.Vector3,origin:T.Vector3,camera:T.Camera,span:number){
 return T.MathUtils.clamp(point.clone().sub(origin).dot(groundScreenRight(camera))/span,-1,1);
}

/** Roll has separately drawn left/right frames: never mirror its body axis. */
export function babyFacingScale(side:number,kind:string){
 return !['imitate','roll'].includes(kind)&&side<-.15?-1:1;
}

/** Only visual-following demonstrations move a target without user input. */
export function demoTargetSide(activity:string,phase:number){
 return ['look','sound','track'].includes(activity)?Math.sin(phase*Math.PI*2)*.75:.75;
}
