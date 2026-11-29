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

import {createTourMode} from '../sdk/tour.mjs';
test('tour lifecycle offers a host default, portal override and an always-tour policy',()=>{
 const states=[];
 const tour=createTourMode({defaultHudExpanded:false,onChange:v=>states.push(v)});
 assert.equal(tour.active,false);
 assert.equal(tour.enter(),true);
 assert.equal(tour.exit(),true);
 assert.deepEqual(states,[false,true,false]);
 assert.equal(createTourMode({arrival:{avatar:'stick-b'},defaultHudExpanded:false}).active,true);
 const locked=createTourMode({allowTourToggle:false,defaultHudExpanded:false});
 assert.equal(locked.active,true);
 assert.equal(locked.canToggle,false);
 assert.equal(locked.exit(),false);
 assert.equal(locked.active,true);
});
