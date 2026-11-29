import {AVATAR_REPOSITORY,canonicalAvatarId,validAvatarId} from './avatar-id.mjs';
import {validateAvatarModel} from './avatar-model.mjs';

const raw='https://raw.githubusercontent.com/rockeymen/world-links/main/';
export const AVATAR_CATALOG_URL=raw+'registry/avatars.json';
const builtin=[
 {id:canonicalAvatarId('stick-a'),name:'男火柴人',english:'Dark stick figure',color:'#182a31'},
 {id:canonicalAvatarId('stick-b'),name:'女火柴人',english:'Pink stick figure',color:'#ff80ab'}
];
export const BUILTIN_AVATARS=Object.freeze(builtin.map(Object.freeze));

export function readAvatarCatalog(input){
 if(input?.version!==1||!Array.isArray(input.avatars)||input.avatars.length<1||input.avatars.length>256)throw new Error('Invalid avatar catalog');
 const seen=new Set();
 return input.avatars.map(a=>{
  if(!validAvatarId(a?.id)||!a.id.startsWith(AVATAR_REPOSITORY+'#')||seen.has(a.id))throw new Error('Invalid or duplicate avatar ID');
  seen.add(a.id);
  const slug=a.id.split('#')[1];
  const versions=typeof a.file==='string'&&a.file.match(/^registry\/avatars\/([a-z0-9][a-z0-9_-]{0,47})-v([1-9]\d{0,5})\.json$/);
  if(!versions||versions[0]!==a.file||versions[1]!==slug)throw new Error('Invalid avatar asset path');
  if(!/^#[0-9a-f]{6}$/i.test(a.color??''))throw new Error('Invalid avatar thumbnail color');
  const title=x=>{
   if(typeof x!=='string'||!x.trim()||x.length>60)throw new Error('Invalid avatar label');
   return x.trim();
  };
  return {id:a.id,name:title(a.name),english:title(a.english),color:a.color,file:a.file};
 });
}

async function fetchJSON(url,fetcher,limit){
 const r=await fetcher(url,{mode:'cors',credentials:'omit',cache:'default',redirect:'error',signal:AbortSignal.timeout(3000)});
 // Raw GitHub serves JSON files as text/plain.
 if(!r.ok||!/^\s*(?:application\/json|text\/plain)\b/i.test(r.headers.get('content-type')??''))throw new Error('Avatar resource unavailable');
 const reader=r.body.getReader(),decoder=new TextDecoder();let bytes=0,text='';
 try{
  for(;;){
   const {done,value}=await reader.read();if(done)break;
   bytes+=value.byteLength;if(bytes>limit)throw new Error('Avatar resource too large');
   text+=decoder.decode(value,{stream:true});
  }
  return JSON.parse(text+decoder.decode());
 }finally{void reader.cancel().catch(()=>{});}
}
export function createAvatarLibrary({fetcher=(...args)=>fetch(...args)}={}){
 let entries=BUILTIN_AVATARS,pending;
 const files=new Map(),data=new Map();
 return {
  get entries(){return entries;},
  get started(){return pending!==undefined;},
  refresh(){
   return pending??=fetchJSON(AVATAR_CATALOG_URL,fetcher,98304)
    .then(readAvatarCatalog).then(list=>entries=list).catch(()=>entries);
  },
  get(id){return data.get(canonicalAvatarId(id));},
  async load(value){
   const id=canonicalAvatarId(value);
   await this.refresh();
   const entry=entries.find(a=>a.id===id);
   if(!entry?.file)return null;
   if(!files.has(entry.file))files.set(entry.file,
    fetchJSON(raw+entry.file,fetcher,16384).then(validateAvatarModel).then(model=>{data.set(id,model);return model;}).catch(()=>null));
   return files.get(entry.file);
  }
 };
}
export const sharedAvatars=createAvatarLibrary();
