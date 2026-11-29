import {createAvatar as createCatalogAvatar} from './catalog-avatar.mjs';
import {createAvatar} from './avatar.mjs';
import {joinRoom} from './room.mjs';
import {guestProfile,portalUrl,readArrival} from './protocol.mjs';
export {createAvatar} from './avatar.mjs';
export {createCatalogAvatar};
export {AVATAR_CATALOG_URL,BUILTIN_AVATARS,createAvatarLibrary,sharedAvatars} from './avatar-catalog.mjs';
export {PHRASES,PHRASE_IDS,phraseText,communicationMode,mountPresetCommunication} from './communication.mjs';
export {canonicalAvatarId,validAvatarId} from './avatar-id.mjs';
export {createController} from './controller.mjs';
export {createPortal} from './portal.mjs';
export {guestProfile,portalUrl,readArrival,portalArrival,initialHudExpanded} from './protocol.mjs';

const MARK='#wl-transfer:';
const LOCAL=new Set(['localhost','127.0.0.1','[::1]']);
// Read before initializing a hash router. Returns null for links not created by this helper.
export function consumeArrival(loc=globalThis.location,nav=globalThis.history){
 const hash=loc.hash;
 if(!hash)return null;
 const params=hash.startsWith(MARK)?new URLSearchParams(hash.slice(MARK.length)):null;
 const arrival=readArrival(params?params.get('transfer'):hash);
 if(!arrival)return null;
 const original=params?.get('original')||'';
 const url=new URL(loc.href);url.hash=original.slice(0,4096);
 nav.replaceState(nav.state,'',url.href);
 return arrival;
}
export function createTravelURL(world,profile,options={}){
 const url=portalUrl(world,profile,options);
 const original=new URL(world.url).hash;
 if(original)url.hash=MARK.slice(1)+new URLSearchParams({transfer:url.hash,original}).toString();
 return url;
}
function validateRoomURL(value,allowLocal){
 if(!value)return null;
 const u=new URL(value);
 const ssl=u.protocol==='wss:'||(allowLocal&&LOCAL.has(u.hostname)&&u.protocol==='ws:');
 if(!ssl||u.pathname!=='/room'||u.username||u.password||u.hash||u.search)throw new TypeError('Expected a wss://…/room endpoint');
 return u.href;
}

// Keep authoritative local pose, the camera, collisions and render loop in the host app.
export function mountWorldLinks({
 scene, roomURL, allowLocal=false, profile, arrival, avatarHeight=1.72, avatarLibrary, chatMode, rtc=true, iceServers=[],
 onState=()=>{}, onChat=()=>{}, onPhrase=()=>{}, onPeerLeave=()=>{},
 navigate=url=>globalThis.location.assign(url.href)
}={}){
 if(!scene?.add)throw new TypeError('A Three.js Scene is required');
 if(avatarLibrary)void avatarLibrary.refresh();
 const endpoint=validateRoomURL(roomURL,allowLocal), peers=new Map();
 let current=guestProfile({...profile,...arrival}), room=null, disposed=false, mode='solo';
 const height=Number.isFinite(avatarHeight)&&avatarHeight>0?avatarHeight:1.72;
 function handleState(next,count,direct,reason=''){
  mode=next;
  if(next==='solo')room=null;
  onState({mode,count:next==='online'?count+1:0,direct,reason});
 }
 function addPeer(id,info){
  let p=peers.get(id);
  if(!p){
   const actor=avatarLibrary?createCatalogAvatar({library:avatarLibrary}):createAvatar();actor.root.visible=false;
   actor.root.scale.setScalar(height/1.72);scene.add(actor.root);
   p={actor,pose:null};peers.set(id,p);
  }
  p.profile=info;p.actor.setStyle(info.avatar);
 }
 function removePeer(id){
  const p=peers.get(id);if(!p)return;
  p.actor.root.removeFromParent();p.actor.dispose();peers.delete(id);onPeerLeave(id);
 }
 function connect(){
  if(disposed||room)return false;
  if(!endpoint){handleState('solo',0,false,'offline');return false;}
  try{
   room=joinRoom({url:endpoint,rtc,iceServers,chatMode,getProfile:()=>current,onMode:handleState,onPeer:addPeer,onLeave:removePeer,
   onPose(id,pose){const p=peers.get(id);if(!p)return;if(!p.pose)p.actor.root.position.set(pose.x,pose.y,pose.z);p.pose=pose;p.actor.root.visible=true;},
   onPhrase(id,phrase){const p=peers.get(id);onPhrase({id,phrase,profile:id?p?.profile:current,avatar:p?.actor.root??null});},
   onChat(id,text){if(text){const p=peers.get(id);onChat({id,text,profile:id?p?.profile:current,avatar:p?.actor.root??null});}}});
   return true;
  }catch{handleState('solo',0,false,'offline');return false;}
 }
 let elapsed=0;
 return {
  get profile(){return {...current};},
  get mode(){return mode;},
  connect, leave(){room?.close();},
  setProfile(patch){current=guestProfile({...current,...patch});room?.profile(current);return {...current};},
  sendPhrase(id){return room?.phrase(id)??false;},
  sendChat(text){return room?.chat(text)??false;},
  travel(world,{fromPortal,languageMode}={}){
   if(disposed)return;
   navigate(createTravelURL(world,current,{allowLocal,fromPortal,languageMode,joinMultiplayer:mode==='online'}));
  },
  update(pose,dt,now=performance.now()){
   if(disposed)return;
   const delta=Math.min(.05,Math.max(0,Number.isFinite(dt)?dt:0));elapsed+=delta;
   room?.tick(pose,now);
   for(const {actor,pose:v} of peers.values())if(v){
    const p=actor.root.position,k=1-Math.exp(-18*delta);
    p.x+=(v.x-p.x)*k;p.y+=(v.y-p.y)*k;p.z+=(v.z-p.z)*k;
    actor.root.rotation.y=v.yaw;actor.animate(elapsed,v.state);
   }
  },
  dispose(){if(disposed)return;disposed=true;room?.close();for(const id of peers.keys())removePeer(id);}
 };
}
