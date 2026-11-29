import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,Group} from 'three';
import {mountWorldLinks, consumeArrival, createTravelURL, createPortal} from 'world-links';

function consume(url){
 const nav={state:{host:'preserve'},replaceState(state,title,href){assert.deepEqual(state,this.state);this.url=new URL(href);}};
 return {arrival:consumeArrival(url,nav),url:nav.url};
}

test('host-owned Three.js scene: portal, guest appearance and hash routing',()=>{
 const world={name:'Fixture',url:'https://destination.example/walk?q=1#/current-scene'};
 const scene=new Scene(),hostGroup=new Group();scene.add(hostGroup);
 let traveled;
 const links=mountWorldLinks({scene,profile:{avatar:'stick-b',nickname:'Alex'},navigate:u=>traveled=u});
 const gate=createPortal({scene,world,position:[8,0,2]});
 assert.equal(gate.contains({x:8,y:0,z:2}),true);
 links.travel(world,{fromPortal:'fixture',languageMode:'en'});
 const arrival=consume(traveled);
 assert.equal(arrival.url.href,world.url);
 assert.deepEqual(arrival.arrival,{avatar:'stick-b',nickname:'Alex',fromPortal:'fixture',languageMode:'en'});
 assert.equal(consume(new URL(world.url)).arrival,null);
 links.dispose();assert.equal(hostGroup.parent,scene);
});

test('host client integrates room events, renders remote avatars, preserves online intent, and releases the room',()=>{
 const original=globalThis.WebSocket, sockets=[];
 globalThis.WebSocket=class{
  readyState=1;bufferedAmount=0;sent=[];
  constructor(url){this.url=url;sockets.push(this);}
  send(raw){this.sent.push(JSON.parse(raw));}
  close(){this.readyState=3;}
  receive(o){this.onmessage({data:JSON.stringify(o)});}
 };
 try{
  const scene=new Scene(),state=[],chats=[];
  let traveled;
  const links=mountWorldLinks({scene,roomURL:'wss://room.example/room',chatMode:'free',rtc:false,navigate:u=>traveled=u,onState:s=>state.push(s),onChat:m=>chats.push(m)});
  assert.equal(links.connect(),true);
  const s=sockets[0];s.onopen();
  assert.equal(s.sent[0].t,'hello');
  s.receive({t:'welcome',v:1,id:'self',peers:[{id:'peer',profile:{nickname:'Peer',avatar:'stick-b'}}]});
  s.receive({t:'pose',id:'peer',pose:{x:1,y:0,z:2,yaw:0,state:'walk',n:1}});
  assert.equal(scene.children.length,1);assert.equal(scene.children[0].visible,true);
  s.receive({t:'chat',id:'peer',text:'<b>plain text</b>'});
  assert.equal(chats[0].text,'<b>plain text</b>');assert.equal(chats[0].profile.nickname,'Peer');
  assert.equal(links.sendChat('hello'),true);
  links.update({x:0,y:0,z:0,yaw:0,state:'idle'},1/60,1000);
  assert.equal(s.sent.at(-1).t,'pose');
  links.travel({url:'https://two.example/'});
  assert.equal(consume(traveled).arrival.joinMultiplayer,true);
  assert.equal(state.at(-1).count,2);
  links.dispose();
  assert.equal(scene.children.length,0);assert.equal(s.readyState,3);
  assert.equal(links.mode,'solo');
 }finally{globalThis.WebSocket=original;}
});
