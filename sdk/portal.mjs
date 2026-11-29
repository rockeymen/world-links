import * as T from 'three';
import {pointInPortal,portalUrl} from './protocol.mjs';
export function createPortal({scene,world,position=[0,0,0],radius=1.43,previewURL,color=0x48eafa,debug=false}){
  const g=new T.Group();g.position.fromArray(position);g.position.y+=radius+.12;scene.add(g);
  const glow=new T.Color(color), ring=new T.Mesh(new T.TorusGeometry(radius,.095,12,68),new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.66,roughness:.27}));g.add(ring);
  const edge=new T.Mesh(new T.TorusGeometry(radius+.18,.018,7,64),new T.MeshBasicMaterial({color,transparent:true,opacity:.65}));g.add(edge);
  let previewReady=false;
  const core=new T.Mesh(new T.CircleGeometry(radius-.05,64),new T.MeshBasicMaterial({color:0x78a9c3,side:T.DoubleSide,transparent:false,opacity:1}));g.add(core);
  if(previewURL)new T.TextureLoader().load(previewURL,map=>{map.colorSpace=T.SRGBColorSpace;core.material.map=map;core.material.color.set('white');core.material.needsUpdate=true;previewReady=true;},undefined,()=>{});
  const points=[];
  for(let i=0;i<42;i++){const phase=i*2.39996;points.push(Math.cos(phase)*(radius+.05+((i*7)%9)/36),Math.sin(phase)*(radius+.05+((i*7)%9)/36),((i%7)-3)*.045);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  const sparks=new T.Points(geo,new T.PointsMaterial({color:glow,size:.065,transparent:true,opacity:.8}));g.add(sparks);
  const trigger={x:position[0],y:position[1],z:position[2],width:radius*1.32,depth:.65,height:radius*1.45};
  const {x,y,z,width,depth,height}=trigger;
  const outline=new T.Box3Helper(new T.Box3(new T.Vector3(x-width/2,y,z-depth/2),new T.Vector3(x+width/2,y+height,z+depth/2)),0xff8b44);
  outline.visible=debug;scene.add(outline);
  return {group:g,trigger,get previewReady(){return previewReady;},contains:p=>pointInPortal(p,trigger),tick(t){sparks.rotation.z=t*.24;edge.material.opacity=.45+Math.sin(t*3)*.21;ring.material.emissiveIntensity=.65+Math.sin(t*2.2)*.24;},
    destination(profile,options){return portalUrl(world,profile,options);},debug(v){outline.visible=v;}};
}
