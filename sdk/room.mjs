import {communicationMode,validPhrase} from './communication.mjs';
import {VERSION,decode,pose,chat,profile} from './room-protocol.mjs';
export function joinRoom({url,getProfile,onMode,onPeer,onLeave,onPose,onChat=()=>{},onPhrase=()=>{},chatMode,rtc=true,iceServers=[]}){
 const socket=new WebSocket(url), peers=new Map();
 const requested=communicationMode(chatMode);let communication=requested;
 let id=null,timer,done=false,lastSend=-Infinity,n=0;
 const send=m=>{if(socket.readyState!==1||socket.bufferedAmount>=8192)return false;try{socket.send(JSON.stringify(m));return true;}catch{return false;}};
 const refresh=()=>{if(id&&!done)onMode('online',peers.size,[...peers.values()].some(p=>p.channel?.readyState==='open'));};
 function finish(reason){
  if(done)return;done=true;clearTimeout(timer);
  for(const [key,p] of peers){p.pc?.close();onLeave(key);}peers.clear();
  try{socket.close();}catch{}onMode('solo',0,false,reason);
 }
 function bind(p,c){p.channel=c;c.onopen=refresh;c.onclose=refresh;c.onmessage=e=>{
  if(done||!peers.has(p.id))return;const o=decode(e.data),v=pose(o?.pose);if(o?.t==='pose'&&v)acceptPose(p,v);
 };}
 function acceptPose(p,v){if(v.n>p.n){p.n=v.n;onPose(p.id,v);}}
 function signal(p,value){send({t:'signal',to:p.id,signal:value});}
 function added(o){
  if(!o.id||peers.has(o.id))return;
  const p={id:o.id,n:-1,ice:[],chain:Promise.resolve()};peers.set(p.id,p);onPeer(o.id,profile(o.profile));
  if(rtc&&globalThis.RTCPeerConnection){
   try{
    const pc=p.pc=new RTCPeerConnection({iceServers});
    pc.onicecandidate=e=>{if(e.candidate)signal(p,{kind:'ice',candidate:e.candidate.toJSON()});};
    pc.ondatachannel=e=>{if(e.channel.label==='wl-pose')bind(p,e.channel);else e.channel.close();};
    if(id.localeCompare(p.id)<0){
     bind(p,pc.createDataChannel('wl-pose',{ordered:false,maxRetransmits:0}));
     pc.createOffer().then(o=>pc.setLocalDescription(o)).then(()=>signal(p,{kind:'offer',sdp:pc.localDescription.sdp})).catch(()=>{});
    }
   }catch{}
  }refresh();
 }
 async function handleSignal(p,s){
  if(!p.pc||done||!s)return;
  if(s.kind==='ice'){
   if(!s.candidate)return;
   if(!p.pc.remoteDescription){if(p.ice.length<32)p.ice.push(s.candidate);}else await p.pc.addIceCandidate(s.candidate);
  }else if((s.kind==='offer'||s.kind==='answer')&&typeof s.sdp==='string'){
   await p.pc.setRemoteDescription({type:s.kind,sdp:s.sdp});
   for(const c of p.ice.splice(0))await p.pc.addIceCandidate(c).catch(()=>{});
   if(s.kind==='offer'){await p.pc.setLocalDescription(await p.pc.createAnswer());signal(p,{kind:'answer',sdp:p.pc.localDescription.sdp});}
  }
 }
 onMode('connecting',0,false);
 timer=setTimeout(()=>finish('timeout'),5000);
 socket.onopen=()=>send({t:'hello',v:VERSION,profile:getProfile()});
 socket.onerror=()=>finish('offline');
 socket.onclose=e=>finish(e.code===4004?'full':e.reason==='limit'?'limit':'offline');
 socket.onmessage=e=>{
  if(done)return;const m=decode(e.data);if(!m)return;
  if(m.t==='end'){finish(m.reason);return;}
  if(m.t==='welcome'&&!id&&m.v===VERSION){
   clearTimeout(timer);id=m.id;communication=m.communication===undefined?requested:m.communication;for(const p of m.peers??[])added(p);refresh();return;
  }
  if(!id)return;
  if(m.t==='join')added(m);
  const p=peers.get(m.id);
  if(m.t==='leave'&&p){peers.delete(p.id);p.pc?.close();onLeave(p.id);refresh();}
  if(m.t==='profile'&&p)onPeer(p.id,profile(m.profile));
  if(m.t==='pose'&&p){const v=pose(m.pose);if(v)acceptPose(p,v);}
  if(m.t==='chat'&&requested==='free'&&communication==='free'&&(p||m.id===id))onChat(m.id===id?null:m.id,chat(m.text));
  if(m.t==='phrase'&&requested==='preset'&&communication==='preset'&&(p||m.id===id)&&validPhrase(m.phrase))onPhrase(m.id===id?null:m.id,m.phrase);
  if(m.t==='signal'&&p)p.chain=p.chain.then(()=>handleSignal(p,m.signal)).catch(()=>{});
 };
 return {close:()=>finish('left'),profile(value){send({t:'profile',profile:value});},
 phrase(value){return !!id&&requested==='preset'&&communication==='preset'&&validPhrase(value)&&send({t:'phrase',phrase:value});},
 chat(s){if(!id||requested!=='free'||communication!=='free')return false;const value=chat(s);return !!value&&send({t:'chat',text:value});},
 tick(value,stamp){
  if(!id||done||!peers.size||stamp-lastSend<110)return;
  const v=pose({...value,n:++n});if(!v)return;lastSend=stamp;
  const msg={t:'pose',pose:v};let needRelay=false;
  for(const p of peers.values()){
   if(p.channel?.readyState==='open'){try{if(p.channel.bufferedAmount<4096)p.channel.send(JSON.stringify(msg));}catch{needRelay=true;}}
   else needRelay=true;
  }
  if(needRelay)send(msg);
 }};
}
