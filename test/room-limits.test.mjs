import test from 'node:test';
import assert from 'node:assert/strict';
import {roomCapacity} from '../room/limits.mjs';
import {createRoom} from '../room/core.mjs';
test('room limits are independent and reject invalid settings',()=>{
 for(const bad of ['',0,11,'oops','2.5',undefined])assert.equal(roomCapacity(bad),2);
 const a=createRoom({capacity:roomCapacity('1')}),b=createRoom({capacity:roomCapacity('4')});
 const io={send(){},close(){}};
 assert.ok(a.attach(io));assert.equal(a.attach(io),null);
 for(let i=0;i<4;i++)assert.ok(b.attach(io));
 assert.equal(b.attach(io),null);assert.equal(a.size,1);assert.equal(b.size,4);
});
