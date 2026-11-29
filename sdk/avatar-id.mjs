export const AVATAR_REPOSITORY='https://github.com/rockeymen/world-links';
const globalPattern=/^https:\/\/github\.com\/([a-z0-9][a-z0-9-]{0,38})\/([a-z0-9_.-]{1,64})#([a-z0-9][a-z0-9_-]{0,47})$/i;
export function validAvatarId(value){
 if(typeof value!=='string'||value.length>180)return false;
 const m=globalPattern.exec(value);
 return !!m&&m[0]===value&&!['.','..'].includes(m[2])&&!m[2].toLowerCase().endsWith('.git');
}
export function canonicalAvatarId(value){
 return validAvatarId(value)?value:AVATAR_REPOSITORY+'#'+(value==='stick-b'?'stick-b':'stick-a');
}
export function acceptedAvatarId(value){return validAvatarId(value)||value==='stick-b'?value:'stick-a';}
export function legacyAvatarId(value){return value==='stick-b'||value===AVATAR_REPOSITORY+'#stick-b'?'stick-b':'stick-a';}
