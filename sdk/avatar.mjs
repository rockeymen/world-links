import * as T from 'three';
export function createAvatar(){
  const root=new T.Group(), slope=new T.Group();root.add(slope);
  const variants=['stick-a','stick-b'];
  let style='stick-a';
  const ink=new T.MeshStandardMaterial({color:0x16313a,roughness:.75});
  const geo=new T.CylinderGeometry(.043,.043,1,8), skull=new T.SphereGeometry(.134,14,10);
  const sphere=new T.Mesh(skull,ink);slope.add(sphere);
  const bead=new T.SphereGeometry(1,10,8);
  const ties=new T.MeshStandardMaterial({color:0xb55f57,roughness:.83});
  const braids=[-1,1].map(side=>{
    const g=new T.Group();g.name=side<0?'braid-left':'braid-right';slope.add(g);
    for(let i=0;i<7;i++){
      const m=new T.Mesh(bead,i===5?ties:ink), w=i===6?.042:i===5?.043:.054-i*.0028;
      m.scale.set(w,i===5?.023:i===6?.045:.049,w*.96);
      m.position.set(side*(i<3?i*.021:.044+(i-2)*.006)+(i%2?.008:-.008),-i*.049,i*.011);
      m.rotation.z=(i%2?1:-1)*.34;g.add(m);
    }
    return {g,side};
  });
  const segments=Array.from({length:9},()=>{const m=new T.Mesh(geo,ink);m.castShadow=true;slope.add(m);return m;});
  const v=(x,y,z=0)=>new T.Vector3(x,y,z);
  function stroke(idx,a,b){const m=segments[idx];m.position.copy(a).lerp(b,.5);m.scale.y=a.distanceTo(b);m.quaternion.setFromUnitVectors(v(0,1),b.clone().sub(a).normalize());}
  function animate(time,state='idle'){
    const phase=time*(state==='run'?15:9);const wave=state==='walk'||state==='run'?Math.sin(phase):0;
    const jump=state==='jump', amp=state==='run'?.34:.21, bob=jump?-.07:(wave?Math.abs(wave)*.06:Math.sin(time*2)*.013);
    const hip=v(0,.86+bob), neck=v(0,1.39+bob), sh=style==='stick-b'?.23:.28;
    sphere.position.set(0,1.58+bob,0);
    for(const {g,side} of braids){
      g.visible=style==='stick-b';g.position.set(side*.105,1.63+bob,.058);
      g.rotation.set(wave*.24+Math.sin(time*2.2)*.038,0,side*(.14+Math.abs(wave)*.13));
    }
    stroke(0,hip,neck);
    for(const [i,sign] of [[0,-1],[1,1]]){
      const f=wave*sign*amp;
      const knee=v(sign*.12,.45+bob,jump?-.23:-f*.58);
      const foot=v(sign*.14,jump?.27:Math.max(.045,.045+Math.max(0,-wave*sign)*.14),jump?.06:-f);
      stroke(1+i*2,hip.clone().add(v(sign*.07,0)),knee);stroke(2+i*2,knee,foot);
      const shoulder=v(sign*sh*.53,1.34+bob);
      const elbow=v(sign*sh,1.04+bob,jump?-.15:f*.48);
      const hand=v(sign*sh*1.16,jump?1.44:.82+bob+(state==='run'?.14:0),jump?-.34:f);
      stroke(5+i*2,shoulder,elbow);stroke(6+i*2,elbow,hand);
    }
    slope.rotation.x=state==='run'?-.16:0;
  }
  return {root,animate,setStyle(id){style=variants.includes(id)?id:variants[0];ink.color.setHex(style==='stick-b'?0xff80ab:0x16313a);ties.color.setHex(style==='stick-b'?0xc84b7a:0xb55f57);},dispose(){geo.dispose();skull.dispose();bead.dispose();ink.dispose();ties.dispose();}};
}
