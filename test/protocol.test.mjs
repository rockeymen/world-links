import test from 'node:test';
import assert from 'node:assert/strict';
import {guestProfile,portalUrl,readArrival,pointInPortal,portalArrival} from '../sdk/protocol.mjs';
test('guests keep their visual profile on cross-origin portal hop',()=>{
 const u=portalUrl({url:'https://world-b.example/room?locale=zh'},{avatar:'stick-b',nickname:'松鼠 / 访客 🚀'});
 assert.equal(u.origin,'https://world-b.example');assert.equal(u.search,'?locale=zh');
 assert.deepEqual(readArrival(u.hash),{avatar:'stick-b',nickname:'松鼠 / 访客 🚀'});
 assert.equal(u.searchParams.has('n'),false);
});
test('untrusted input is bounded and the portal requires HTTPS',()=>{
 assert.deepEqual(guestProfile(null),{avatar:'stick-a',nickname:'游客'});
 assert.deepEqual(readArrival('#wl=1&a=fake&n=%00abc'),{avatar:'stick-a',nickname:'abc'});
 assert.equal(Array.from(guestProfile({nickname:'🚀'.repeat(50)}).nickname).length,24);
 for(const url of ['javascript:alert(1)','http://example.com','https://name:pass@example.com'])
   assert.throws(()=>portalUrl({url},{},{allowLocal:true}));
 assert.equal(readArrival('#section'),null);
 assert.equal(readArrival('#wl=1&n='+'a'.repeat(1024)),null);
});
test('portal trigger only fires inside the configured opening',()=>{
 const p={x:0,y:0,z:0,width:2,depth:.65,height:2};
 assert.equal(pointInPortal({x:.1,y:1,z:.3},p),true);
 assert.equal(pointInPortal({x:1.1,y:1,z:0},p),false);
 assert.equal(pointInPortal({x:0,y:1,z:.4},p),false);
});

test('door handoff only carries the key and destination sets a safe exit',()=>{
 const u=portalUrl({url:'https://world-b.example/'},{nickname:'旅人'},{fromPortal:'world-a'});
 assert.equal(readArrival(u.hash).fromPortal,'world-a');
 assert.equal(readArrival('#wl=1&from=%2E%2E%2Fbad').fromPortal,undefined);
 const trigger={x:4,y:1,z:-3,width:2,depth:.65,height:2};
 const {spawn:[x,y,z],spawnYaw}=portalArrival(trigger);
 assert.equal(x,4);assert.equal(y,1);assert.ok(z<trigger.z-trigger.depth/2);
 assert.equal(spawnYaw,0);assert.equal(pointInPortal({x,y,z},trigger),false);
});
