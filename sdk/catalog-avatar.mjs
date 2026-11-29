import * as T from 'three';
import {DEFAULT_AVATAR_PACK} from './avatar-defaults.mjs';
import {sharedAvatars} from './avatar-catalog.mjs';
import {canonicalAvatarId,legacyAvatarId} from './avatar-id.mjs';

// Two original 3D pictograms: round, detached head, broad simple limbs, solid silhouettes.
function buildAvatar(pack){
 const root=new T.Group(), body=new T.Group();root.add(body);
 const ink=new T.MeshStandardMaterial({color:0x182a31,roughness:.82});
 const geometries=[];
 function mesh(geometry,parent,name){
  geometries.push(geometry);
  const m=new T.Mesh(geometry,ink);m.name=name;m.castShadow=true;parent.add(m);return m;
 }
 function solid(girl,parent){
  const s=new T.Shape();
  const {outline,depth}=pack.styles[Number(girl)];
  for(const [cmd,...args] of outline)s[cmd==='M'?'moveTo':cmd==='L'?'lineTo':'quadraticCurveTo'](...args);
  s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.018,bevelThickness:.019,bevelSegments:2,curveSegments:6});
  g.translate(0,0,-depth/2);
  mesh(g,parent,girl?'skirt':'rounded-torso');
 }
 function limb(parent,name,r,total,x,y){
  const joint=new T.Group();joint.name=name;joint.position.set(x,y,0);parent.add(joint);
  const m=mesh(new T.CapsuleGeometry(r,total-2*r,3,8),joint,name+'-shape');
  m.position.y=-total/2+r*.55;
  return joint;
 }
 function build(girl){
  const figure=new T.Group();figure.name=girl?'pink-pictogram':'dark-pictogram';body.add(figure);
  solid(girl,figure);
  const style=pack.styles[Number(girl)];
  const head=mesh(new T.SphereGeometry(pack.head[0],16,12),figure,'round-head');
  head.position.y=pack.head[1];
  const sides=[-1,1].map(side=>({side,
   arm:limb(figure,side<0?'arm-left':'arm-right',style.arm[0],style.arm[1],side*style.arm[2],style.arm[3]),
   leg:limb(figure,side<0?'leg-left':'leg-right',style.leg[0],style.leg[1],side*style.leg[2],style.leg[3])
  }));
  return {figure,sides};
 }
 const dark=build(false),pink=build(true);let female=false;
 pink.figure.visible=false;
 const setStyle=id=>{
  female=id==='stick-b';pink.figure.visible=female;dark.figure.visible=!female;
  ink.color.setHex(pack.styles[Number(female)].color);
 };
 function animate(time,state='idle'){
  const run=state==='run',walk=run||state==='walk',jump=state==='jump';
  const walkCycle=walk?Math.sin(time*(run?14:9)):0;
  body.position.y=jump?.015:walk?Math.abs(walkCycle)*(run?.055:.032):0;
  body.rotation.x=run?.105:0;
  for(const {arm,leg,side} of (female?pink:dark).sides){
   const swing=walkCycle*side;
   arm.rotation.set(jump?-1.05:-swing*(run?.77:.42),0,side*(female?.19:.045)+(jump?side*.20:0));
   leg.rotation.set(jump?.34*side:swing*(run?.70:.41),0,0);
  }
 }
 animate(0);setStyle('stick-a');
 return {root,animate,setStyle,dispose(){for(const g of geometries)g.dispose();ink.dispose();}};
}

// Keep the scene/room root stable while model data loads or the user changes style.
export function createAvatar({library=sharedAvatars}={}){
 const root=new T.Group();
 let current=buildAvatar(DEFAULT_AVATAR_PACK),selected,remote=false,time=0,state='idle',disposed=false;
 root.add(current.root.children[0]);
 function replace(model){
  const variants=[...DEFAULT_AVATAR_PACK.styles];
  variants[Number(model.motion==='stick-b')]=model.style;
  const next=buildAvatar({head:model.head,styles:variants});
  next.setStyle(model.motion);next.animate(time,state);
  root.remove(root.children[0]);current.dispose();current=next;remote=true;root.add(current.root.children[0]);
 }
 return {root,
  setStyle(value){
   const id=canonicalAvatarId(value);if(disposed||id===selected)return;
   selected=id;
   const ready=library.get(id);
   if(ready){replace(ready);return;}
   if(remote){
    root.remove(root.children[0]);current.dispose();current=buildAvatar(DEFAULT_AVATAR_PACK);
    remote=false;root.add(current.root.children[0]);
   }
   current.setStyle(legacyAvatarId(id));current.animate(time,state);
   // Legacy aliases keep the bundled renderer without network, unless the host has requested the directory.
   if(!library.started)return;
   void library.load(id).then(model=>{if(!disposed&&selected===id&&model)replace(model);}).catch(()=>{});
  },
  animate(t,s='idle'){time=t;state=s;current.animate(t,s);},
  dispose(){if(!disposed){disposed=true;current.dispose();}}
 };
}
