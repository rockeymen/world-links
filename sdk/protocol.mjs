import {acceptedAvatarId,legacyAvatarId,validAvatarId} from './avatar-id.mjs';
export const AVATARS=Object.freeze(['stick-a','stick-b']);
export function guestProfile(value={}){
  if(!value||typeof value!=='object')value={};
  return {avatar:acceptedAvatarId(value.avatar),
    nickname:typeof value.nickname==='string'?Array.from(value.nickname.trim().replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/gu,'')).slice(0,24).join('')||'游客':'游客'};
}
function checkedWorld(world,allowLocal=false){
  if(!world||typeof world.url!=='string')throw new Error('Missing destination');
  const url=new URL(world.url);
  if(url.username||url.password||!(url.protocol==='https:'||(allowLocal&&url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname))))throw new Error('Destination must be HTTPS');
  return url;
}
export function portalUrl(world,profile,options={}){
  const url=checkedWorld(world,options.allowLocal);
  // This is a visual hint, not identity or authentication. Keep it out of server logs.
  const p=guestProfile(profile);
  const handoff=new URLSearchParams({wl:'1',a:legacyAvatarId(p.avatar),n:p.nickname});
  if(validAvatarId(p.avatar))handoff.set('aid',p.avatar);
  if(['auto','zh','en'].includes(options.languageMode))handoff.set('l',options.languageMode);
  if(options.joinMultiplayer===true)handoff.set('m','1');
  if(isPortalKey(options.fromPortal))handoff.set('from',options.fromPortal);
  url.hash=handoff.toString();
  return url;
}
const isPortalKey=value=>typeof value==='string'&&/^[a-z0-9][a-z0-9_-]{0,63}$/.test(value);
export function readArrival(hash){
  if(typeof hash!=='string'||hash.length>1024)return null;
  const p=new URLSearchParams(hash.replace(/^#/,''));
  if(p.get('wl')!=='1')return null;
  const profile=guestProfile({avatar:validAvatarId(p.get('aid'))?p.get('aid'):p.get('a'),nickname:p.get('n')}), from=p.get('from');
  const lang=p.get('l');
  return {...profile,...(isPortalKey(from)?{fromPortal:from}:{}),...(p.get('m')==='1'?{joinMultiplayer:true}:{}),...(['auto','zh','en'].includes(lang)?{languageMode:lang}:{})};
}
// Portal handoff wins over the host's preference for direct visits; unrelated to the room connection.
export function initialHudExpanded({arrival,defaultHudExpanded=true}={}){
 return arrival!=null||defaultHudExpanded!==false;
}
export function pointInPortal(p,trigger){
  return Math.abs(p.x-trigger.x)<=trigger.width/2&&Math.abs(p.z-trigger.z)<=trigger.depth/2&&Math.abs(p.y-(trigger.y??0))<=(trigger.height??2);
}

// Destination owns pose; the URL carries a portal identifier, never coordinates.
export function portalArrival(trigger,{side=-1,clearance=1.65}={}){
  const sign=side===1?1:-1;
  return {spawn:[trigger.x,trigger.y,trigger.z+sign*(trigger.depth/2+Math.max(.3,clearance))],spawnYaw:sign<0?0:Math.PI};
}
