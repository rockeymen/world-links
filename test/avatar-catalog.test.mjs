import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createAvatarLibrary,readAvatarCatalog,BUILTIN_AVATARS,AVATAR_CATALOG_URL} from '../sdk/avatar-catalog.mjs';
import {createAvatar} from '../sdk/catalog-avatar.mjs';
import {canonicalAvatarId,validAvatarId} from '../sdk/avatar-id.mjs';
import {portalUrl,readArrival,guestProfile} from '../sdk/protocol.mjs';
import {profile} from '../sdk/room-protocol.mjs';
const disk=async path=>JSON.parse(await readFile(new URL('../'+path,import.meta.url)));
const reply=value=>new Response(JSON.stringify(value),{headers:{'Content-Type':'text/plain; charset=utf-8'}});
const manifest=await disk('registry/avatars.json');
const example=await disk(manifest.avatars[0].file);

test('built-ins are catalog-backed; global IDs survive portal and room transport',async()=>{
 assert.deepEqual(readAvatarCatalog(manifest).map(a=>a.id),BUILTIN_AVATARS.map(a=>a.id));
 const id='https://github.com/example/other-world#fox';
 const url=portalUrl({url:'https://example.com'},guestProfile({avatar:id}));
 assert.equal(new URLSearchParams(url.hash.slice(1)).get('a'),'stick-a');
 assert.equal(profile(readArrival(url.hash)).avatar,id);
 for(const bad of ['https://github.com@evil.test/a#b','https://github.com/a/b/../c#d','https://github.com/a/b#i\n'])assert.equal(validAvatarId(bad),false);
 assert.equal(guestProfile({avatar:'stick-b'}).avatar,'stick-b');
});

test('seven entries, coalesced downloads, authorized paths only, and fallback',async()=>{
 const seven={version:1,avatars:[...manifest.avatars,...Array.from({length:5},(_,i)=>({...manifest.avatars[0],id:canonicalAvatarId('stick-a').replace('#stick-a','#extra-'+i),file:'registry/avatars/extra-'+i+'-v1.json'}))]};
 const calls=[];
 const lib=createAvatarLibrary({fetcher:async(url,opts)=>{
  assert.equal(opts.credentials,'omit');assert.equal(opts.mode,'cors');calls.push(url);
  return reply(url===AVATAR_CATALOG_URL?seven:example);
 }});
 assert.equal(lib.entries.length,2);assert.equal((await lib.refresh()).length,7);
 const id=seven.avatars[6].id;
 const [a,b]=await Promise.all([lib.load(id),lib.load(id)]);
 assert.equal(a,b);assert.equal(calls.length,2);
 assert.equal(await lib.load('https://github.com/evil/repo#x'),null);assert.equal(calls.length,2);
 const offline=createAvatarLibrary({fetcher:async()=>{throw new Error('offline');}});
 assert.equal(await offline.refresh(),BUILTIN_AVATARS);assert.equal(await offline.load(id),null);
 const broken=createAvatarLibrary({fetcher:async url=>reply(url===AVATAR_CATALOG_URL?seven:{version:0})});
 assert.equal(await broken.load(id),null);
 assert.throws(()=>readAvatarCatalog({version:1,avatars:[{...seven.avatars[0],file:'//evil.example/x'}]}));
});

test('late catalog model keeps the same root, with per-player color and pose',async()=>{
 let finish;
 const lib=createAvatarLibrary({fetcher:async url=>url===AVATAR_CATALOG_URL?reply(manifest):new Promise(r=>{finish=r;})});
 await lib.refresh();
 const actor=createAvatar({library:lib}),root=actor.root;
 const id=BUILTIN_AVATARS[0].id;actor.setStyle(id);actor.animate(.22,'walk');root.position.set(2,3,4);
 const load=lib.load(id);await Promise.resolve();
 finish(reply({...example,style:{...example.style,color:0x4499ff}}));await load;await Promise.resolve();
 assert.equal(actor.root,root);assert.deepEqual(root.position.toArray(),[2,3,4]);
 assert.equal(root.getObjectByName('rounded-torso').material.color.getHex(),0x4499ff);
 actor.dispose();
});
