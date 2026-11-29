import {communicationMode,validPhrase} from '../sdk/communication.mjs';
import {VERSION,decode,pose,chat,profile} from '../sdk/room-protocol.mjs';
export function createRoom({capacity=2,maxRelayPerMinute=1440,sessionMs=30*60_000,now=Date.now,chatMode}={}){
 const communication=communicationMode(chatMode);
 const seats=new Map();let relayWindow=0,relayed=0;
 const send=(p,m)=>{try{p.io.send(JSON.stringify(m));}catch{}};
 const broadcast=(m,except)=>{for(const p of seats.values())if(p.ready&&p!==except)send(p,m);};
 function stampBudget(){const stamp=now();if(stamp-relayWindow>=60_000){relayWindow=stamp;relayed=0;}return relayed>=maxRelayPerMinute;}
 function attach(io){
  if(seats.size>=capacity){try{io.send(JSON.stringify({t:'end',reason:'full'}));}finally{io.close(4004,'full');}return null;}
  const p={id:crypto.randomUUID(),io,created:now(),ready:false,last:{},lastPose:-1};
  seats.set(p.id,p);
  function leave(){if(seats.delete(p.id)&&p.ready)broadcast({t:'leave',id:p.id});}
  function end(reason){send(p,{t:'end',reason});leave();io.close(4000,reason);}
  p.end=end;
  function receive(raw){
   if(!seats.has(p.id))return;
   if(now()-p.created>=sessionMs){end('limit');return;}
   const m=decode(raw);if(!m)return;
   if(!p.ready){
    if(stampBudget()){end('limit');return;}
    if(m.t!=='hello'||m.v!==VERSION){end('protocol');return;}
    p.profile=profile(m.profile);
    send(p,{t:'welcome',v:VERSION,id:p.id,communication,peers:[...seats.values()].filter(q=>q.ready).map(q=>({id:q.id,profile:q.profile}))});
    p.ready=true;broadcast({t:'join',id:p.id,profile:p.profile},p);return;
   }
   const stamp=now();
   const limited=(kind,ms)=>{if(stamp-(p.last[kind]??-Infinity)<ms)return true;p.last[kind]=stamp;return false;};
   if(m.t==='pose'){
    const value=pose(m.pose);if(!value||limited('pose',95)||value.n<=p.lastPose)return;
    p.lastPose=value.n;
    if(stampBudget()){for(const q of [...seats.values()])q.end('limit');return;}
    relayed++;broadcast({t:'pose',id:p.id,pose:value},p);
   }else if(m.t==='profile'&&!limited('profile',350)){
    p.profile=profile(m.profile);broadcast({t:'profile',id:p.id,profile:p.profile},p);
   }else if(m.t==='chat'&&communication==='free'){
    const text=chat(m.text);if(text&&!limited('chat',850))broadcast({t:'chat',id:p.id,text});
   }else if(m.t==='phrase'&&communication==='preset'){
    if(validPhrase(m.phrase)&&!limited('chat',850))broadcast({t:'phrase',id:p.id,phrase:m.phrase});
   }else if(m.t==='signal'){
    const peer=seats.get(m.to);if(!peer?.ready||peer===p||!m.signal||typeof m.signal!=='object')return;
    const signal=m.signal;
    if(!['offer','answer','ice'].includes(signal.kind))return;
    if(stamp-(p.signalStart??-Infinity)>10_000){p.signalStart=stamp;p.signals=0;}
    if(p.signals++>=48)return;
    send(peer,{t:'signal',id:p.id,signal});
   }
  }
  return {receive,leave,expire(){if(now()-p.created>=sessionMs||(!p.ready&&now()-p.created>5000))end('limit');}};
 }
 return {attach,get size(){return seats.size;}};
}
