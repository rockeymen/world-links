import test from 'node:test';
import assert from 'node:assert/strict';
import {initialHudExpanded,readArrival,portalUrl} from '../sdk/protocol.mjs';
test('portal arrival overrides direct-visit default independently of room membership',()=>{
 assert.equal(initialHudExpanded(),true);
 assert.equal(initialHudExpanded({arrival:readArrival('#other'),defaultHudExpanded:false}),false);
 for (const joinMultiplayer of [false,true]){
  const url=portalUrl({url:'https://example.com/'},{avatar:'stick-b'},{fromPortal:'a',joinMultiplayer});
  const arrival=readArrival(url.hash);
  assert.equal(initialHudExpanded({arrival,defaultHudExpanded:false}),true);
  assert.equal(Boolean(arrival.joinMultiplayer),joinMultiplayer);
 }
});
