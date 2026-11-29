import {DurableObject} from 'cloudflare:workers';
import {createRoom} from '../room/core.mjs';
import {roomCapacity} from '../room/limits.mjs';
const upgrade=req=>req.method==='GET'&&req.headers.get('Upgrade')?.toLowerCase()==='websocket';
function bounded(raw,fallback,min,max){const n=Number(raw);return Number.isInteger(n)&&n>=min&&n<=max?n:fallback;}
export default {
 fetch(req,env){
   const u=new URL(req.url);
   if(u.pathname!=='/room')return new Response('Not found',{status:404});
   let allowed;
   try {const configured=new URL(env.WORLD_ORIGIN);if(configured.protocol!=='https:')throw Error();allowed=configured.origin;}
   catch{return new Response('Configure WORLD_ORIGIN',{status:503});}
   if(req.headers.get('Origin')!==allowed)return new Response('Origin not allowed',{status:403});
   if(!upgrade(req))return new Response('WebSocket required',{status:426});
   return env.ROOM.get(env.ROOM.idFromName('primary-v1')).fetch(req);
 }
};
export class WorldRoom extends DurableObject {
 constructor(ctx,env){
  super(ctx,env);
  this.room=createRoom({capacity:roomCapacity(env.WL_MAX_PLAYERS),chatMode:env.WL_CHAT_MODE,maxRelayPerMinute:bounded(env.WL_RELAY_BUDGET,1440,0,1440),
    sessionMs:bounded(env.WL_SESSION_MS,1800000,10000,1800000)});
 }
 fetch(req){
  if(!upgrade(req))return new Response('WebSocket required',{status:426});
  const [client,server]=Object.values(new WebSocketPair());
  server.accept();
  const seat=this.room.attach({send:m=>server.send(m),close:(c,r)=>server.close(c,r)});
  if(seat){
   const timer=setInterval(()=>seat.expire(),1000);
   function cleanup(){clearInterval(timer);seat.leave();}
   server.addEventListener('message',e=>{if(typeof e.data==='string')seat.receive(e.data);});
   server.addEventListener('close',cleanup);
   server.addEventListener('error',cleanup);
  }
  return new Response(null,{status:101,webSocket:client});
 }
}
