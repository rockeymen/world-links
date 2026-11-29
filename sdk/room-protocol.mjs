import {guestProfile} from './protocol.mjs';
export const VERSION=1, MAX_FRAME=4096;
export function decode(raw){
 if(typeof raw!=='string'||raw.length>MAX_FRAME)return null;
 try{const o=JSON.parse(raw);return o&&typeof o==='object'&&!Array.isArray(o)?o:null;}catch{return null;}
}
export function pose(o){
 if(!o||!Number.isSafeInteger(o.n)||o.n<0||!['idle','walk','run','jump'].includes(o.state))return null;
 if(![o.x,o.y,o.z,o.yaw].every(x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<10000))return null;
 return {n:o.n,x:o.x,y:o.y,z:o.z,yaw:o.yaw,state:o.state};
}
export function chat(s){
 return typeof s==='string'?[...s.replace(/[\p{C}\s]+/gu,' ').trim()].slice(0,100).join(''):'';
}
export function profile(o){return guestProfile(o&&typeof o==='object'?o:{});}
