import test from 'node:test';
import assert from 'node:assert/strict';
import {createRoom} from '../room/core.mjs';
const hello={t:'hello',v:1,profile:{nickname:'湖畔游客',avatar:'stick-b'}};
const init=(room)=>{
 const frames=[],closed=[];
 const s=room.attach({send:v=>frames.push(JSON.parse(v)),close:(...v)=>closed.push(v)});
 return {frames,closed,s,send:o=>s?.receive(JSON.stringify(o))};
};
test('capacity, signal targeting, sender identity, chat limits, cleanup',()=>{
 let now=60_000; const room=createRoom({now:()=>now,chatMode:"free"}),a=init(room),b=init(room);
 a.send(hello);b.send(hello);const denied=init(room);
 assert.equal(denied.frames[0].reason,'full');assert.equal(denied.closed[0][0],4004);
 const aId=a.frames[0].id,bId=b.frames[0].id;
 assert.deepEqual(b.frames[0].peers,[{id:aId,profile:hello.profile}]);
 a.send({t:'chat',text:'  <b>hi</b>\n这里 ',id:bId});
 assert.deepEqual(b.frames.at(-1),{t:'chat',id:aId,text:'<b>hi</b> 这里'});
 a.send({t:'chat',text:'too fast'});assert.notEqual(b.frames.at(-1).text,'too fast');
 a.send({t:'signal',to:bId,signal:{kind:'offer',sdp:'demo'}});assert.equal(b.frames.at(-1).id,aId);
 const pose={n:1,x:0,y:0,z:-2,yaw:0,state:'walk'};
 a.send({t:'pose',pose});assert.deepEqual(b.frames.at(-1),{t:'pose',id:aId,pose});
 now+=200;a.send({t:'pose',pose:{...pose,n:0,z:3}});assert.equal(b.frames.at(-1).pose.z,-2);
 a.s.leave();assert.deepEqual(b.frames.at(-1),{t:'leave',id:aId});assert.ok(init(room).s);
});
test('budget exhausts room and blocks rejoin until next window',()=>{
 let now=60_000;const room=createRoom({now:()=>now,maxRelayPerMinute:1});
 const a=init(room),b=init(room);
 a.send(hello);b.send(hello);
 const pose={n:1,x:0,y:0,z:-2,yaw:0,state:'walk'};
 a.send({t:'pose',pose});now+=101;a.send({t:'pose',pose:{...pose,n:2}});
 assert.equal(a.frames.at(-1).reason,'limit');assert.equal(b.frames.at(-1).reason,'limit');
 const c=init(room);c.send(hello);assert.equal(c.frames.at(-1).reason,'limit');
 now+=60_000;const d=init(room);d.send(hello);assert.equal(d.frames.at(-1).t,'welcome');
});
test('inactive handshake and active sessions both release seats',()=>{
 let now=60000;const room=createRoom({now:()=>now,sessionMs:6000});
 const a=init(room);now+=5001;a.s.expire();assert.equal(room.size,0);
 const b=init(room);b.send(hello);now+=6001;b.s.expire();assert.equal(b.frames.at(-1).reason,'limit');
 assert.equal(room.size,0);
});
