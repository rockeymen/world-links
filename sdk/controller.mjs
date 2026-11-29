import * as T from 'three';
import {createAvatar} from './avatar.mjs';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export function createController({scene,camera,canvas,spawn=[0,0,0],spawnYaw=0,ground=0,colliders=[],cameraColliders=[],avatarHeight=1.72,movementAdapter,walking=3.3,running=6.1,zoomMin=1.35,zoomMax=5.8}){
  const actor=createAvatar();scene.add(actor.root);
  avatarHeight=Number.isFinite(avatarHeight)&&avatarHeight>0?avatarHeight:1.72;
  actor.root.scale.setScalar(avatarHeight/1.72);
  const p=V(...spawn),keys=new Set(),debug=new T.Group(),radius=avatarHeight*.19;
  let time=0,vertical=0,yaw=Number.isFinite(spawnYaw)?spawnYaw:0,pitch=-.12,view='third',paused=false,drag=null,stick=[0,0],jump=false;
  const nearZoom=Number.isFinite(zoomMin)?Math.max(.6,zoomMin):1.35;
  const farZoom=Number.isFinite(zoomMax)?Math.max(nearZoom,zoomMax):Math.max(nearZoom,5.8);
  let zoom=T.MathUtils.clamp(2.35,nearZoom,farZoom),targetZoom=zoom,pinch=0;
  const touches=new Map();
  const gap=()=>{const [a,b]=touches.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0;};
  function scaleZoom(factor){if(view==='third'&&!paused)targetZoom=T.MathUtils.clamp(targetZoom*factor,nearZoom,farZoom);}
  function clearPointers(){drag=null;touches.clear();pinch=0;}
  scene.add(debug); debug.visible=false;
  for(const b of colliders){
    const mesh=new T.Box3Helper(new T.Box3(V(...b.min),V(...b.max)),0xffff55);debug.add(mesh);
  }
  const cameraBoxes=[...colliders,...cameraColliders].map(b=>new T.Box3(V(...b.min),V(...b.max)));
  const event=new AbortController(),on=(target,name,handler)=>target.addEventListener(name,handler,{signal:event.signal});
  const map=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Space'];
  function active(e){return !paused&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!(e.target instanceof Element&&e.target.closest('input,textarea,select,button,[contenteditable]'));}
  on(window,'keydown',e=>{if(active(e)&&map.includes(e.code)){e.preventDefault();keys.add(e.code);if(e.code==='Space'&&!e.repeat)jump=true;}});
  on(window,'keyup',e=>keys.delete(e.code));on(window,'blur',()=>{keys.clear();stick=[0,0];jump=false;clearPointers();});
  const look=(x,y)=>{if(!paused){yaw-=x*.005;pitch=T.MathUtils.clamp(pitch-y*.004,-1.05,.85);}};
  canvas.addEventListener('wheel',e=>{
    if(paused||view!=='third'||!Number.isFinite(e.deltaY)||e.deltaY===0)return;
    e.preventDefault();
    const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);
    scaleZoom(Math.exp(T.MathUtils.clamp(pixels,-240,240)*.0019));
  },{signal:event.signal,passive:false});
  on(canvas,'pointerdown',e=>{
    if(paused||e.button!==0)return;
    const point={id:e.pointerId,x:e.clientX,y:e.clientY};
    if(e.pointerType==='touch'){
      touches.set(e.pointerId,point);
      if(touches.size===1)drag=point;
      else{drag=null;pinch=gap();}
    }else drag=point;
    canvas.setPointerCapture(e.pointerId);
  });
  on(canvas,'pointermove',e=>{
    const point=touches.get(e.pointerId);
    if(point&&touches.size>1){
      point.x=e.clientX;point.y=e.clientY;
      const next=gap();
      if(pinch>4&&next>4)scaleZoom(pinch/next);
      pinch=next;return;
    }
    if(drag?.id===e.pointerId){look(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY;}
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])on(canvas,name,e=>{
    if(touches.delete(e.pointerId)){
      pinch=gap();drag=touches.size===1?touches.values().next().value:null;
    }else if(drag?.id===e.pointerId)drag=null;
  });
  function overlap(x,z,b,r=radius){return x+r>b.min[0]&&x-r<b.max[0]&&z+r>b.min[2]&&z-r<b.max[2];}
  function hits(x,z){return colliders.some(b=>overlap(x,z,b)&&p.y+.035<b.max[1]&&p.y+avatarHeight*.91>b.min[1]);}
  function groundAt(y){let floor=ground;for(const b of colliders){if(overlap(p.x,p.z,b,radius*.8)&&b.max[1]<=y+.055)floor=Math.max(floor,b.max[1]);}return floor;}
  function update(dt){
    dt=Math.min(dt,.05);time+=dt;zoom+=(targetZoom-zoom)*(1-Math.exp(-17*dt));
    let state='idle';
    if(movementAdapter){
      const s=movementAdapter.read();
      p.set(s.x,s.y,s.z);yaw=s.yaw??yaw;pitch=s.pitch??pitch;state=s.state??'idle';
    } else{
      let x=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+stick[0];
      let z=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-stick[1];
      if(paused)x=z=0;
      const mag=Math.min(1,Math.hypot(x,z)),run=keys.has('ShiftLeft')||keys.has('ShiftRight')||Math.hypot(...stick)>.89;
      const div=Math.max(1,Math.hypot(x,z)),velocity=(run?running:walking)*dt/div;
      const dx=(x*Math.cos(yaw)-z*Math.sin(yaw))*velocity,dz=(-x*Math.sin(yaw)-z*Math.cos(yaw))*velocity;
      if(!hits(p.x+dx,p.z))p.x+=dx;if(!hits(p.x,p.z+dz))p.z+=dz;
      const floor=groundAt(p.y);
      if(!paused&&jump&&p.y<=floor+.02)vertical=5.7;
      jump=false;
      if(vertical>0){
        const head=p.y+avatarHeight*.93;const targetHead=head+vertical*dt;
        const ceiling=colliders.find(b=>overlap(p.x,p.z,b)&&head<=b.min[1]&&targetHead>=b.min[1]);
        if(ceiling){p.y=ceiling.min[1]-avatarHeight*.93;vertical=0;}
      }
      vertical-=14*dt;p.y+=vertical*dt;
      if(p.y<=floor){p.y=floor;vertical=0;}
      state=p.y>floor+.035?'jump':mag>.1?(run?'run':'walk'):'idle';
    }
    actor.root.position.copy(p);actor.root.rotation.y=yaw;actor.root.visible=view==='third';actor.animate(time,state);
    const lookDir=V(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
    const eye=p.clone().add(V(0,avatarHeight*.92,0));
    if(view==='first'){camera.position.copy(eye);camera.lookAt(eye.clone().add(lookDir));}
    else{
      const target=p.clone().add(V(0,avatarHeight*.72,0));
      const ideal=eye.clone().addScaledVector(lookDir,-avatarHeight*zoom).add(V(0,avatarHeight*.51,0));
      const delta=ideal.clone().sub(target),far=delta.length(),ray=new T.Ray(target,delta.normalize());
      let nearest=far;
      for(const b of cameraBoxes){const hit=ray.intersectBox(b,V());if(hit)nearest=Math.min(nearest,Math.max(.12,hit.distanceTo(target)-.15));}
      camera.position.copy(ray.at(nearest,V()));camera.lookAt(target);
    }
    return {x:p.x,y:p.y,z:p.z,yaw,state};
  }
  return {update,position:p,look,style:id=>actor.setStyle(id),
    get zoom(){return targetZoom;},get view(){return view;},setView(next){view=next==='first'?'first':'third';},
    setPaused(v){if(paused===v)return;paused=v;keys.clear();stick=[0,0];jump=false;clearPointers();movementAdapter?.setPaused?.(v);},
    setStick(x,y){if(!paused)stick=[x,y];},jump(){if(!paused)jump=true;},debug(v){debug.visible=v;},
    dispose(){event.abort();debug.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});debug.removeFromParent();actor.root.removeFromParent();actor.dispose();}};
}
