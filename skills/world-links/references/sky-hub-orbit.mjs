import * as T from 'three';

export const ORBIT_CAMERA=Object.freeze({fov:58,pitch:-.12,yawSpeed:.005,pitchSpeed:.004,minPitch:-1.05,maxPitch:.85,zoom:2.35,minZoom:1.35,maxZoom:5.8});
export const smoothOrbitZoom=(zoom,target,dt)=>zoom+(target-zoom)*(1-Math.exp(-17*Math.min(dt,.05)));
export const orbitWheelScale=(event,height)=>{
 const pixels=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?height:1);
 return Math.exp(T.MathUtils.clamp(pixels,-240,240)*.0019);
};
export function createOrbitCameraRig(){
 const look=new T.Vector3(),target=new T.Vector3(),ideal=new T.Vector3(),direction=new T.Vector3();
 return (camera,feet,height,yaw,pitch,zoom,clearance)=>{
  const cp=Math.cos(pitch);
  look.set(-Math.sin(yaw)*cp,Math.sin(pitch),-Math.cos(yaw)*cp);
  target.copy(feet);target.y+=height*.72;
  ideal.copy(feet);ideal.y+=height*.92;
  ideal.addScaledVector(look,-height*zoom);ideal.y+=height*.51;
  direction.subVectors(ideal,target);
  const far=direction.length();
  direction.normalize();
  const travel=clearance?T.MathUtils.clamp(clearance(target,direction,far),0,far):far;
  camera.position.copy(target).addScaledVector(direction,travel);
  camera.lookAt(target);
 };
}
