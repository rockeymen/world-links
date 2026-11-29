import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRoom} from '../room/core.mjs';
import {PHRASE_IDS,phraseText,communicationMode} from '../sdk/communication.mjs';

function guest(room){
 const inbox=[];
 const seat=room.attach({send:m=>inbox.push(JSON.parse(m)),close(){}});
 const emit=m=>seat.receive(JSON.stringify(m));
 emit({t:'hello',v:1,profile:{nickname:'Guest'}});
 return {inbox,emit};
}
test('preset mode delivers exactly the five allowlisted IDs, not arbitrary payloads',()=>{
 let clock=0;
 const room=createRoom({now:()=>clock}),a=guest(room),b=guest(room);
 assert.equal(a.inbox[0].communication,'preset');
 assert.deepEqual(PHRASE_IDS.map(id=>phraseText(id,'zh')),['你好','谢谢','再见','很高兴认识','跟我来']);
 for(const id of PHRASE_IDS){
  clock+=1000;
  a.emit({t:'chat',text:'arbitrary text'});
  a.emit({t:'phrase',phrase:'custom text'});
  a.emit({t:'phrase',phrase:'__proto__'});
  a.emit({t:'phrase',phrase:id,text:'SHOULD NOT BE RELAYED'});
  a.emit({t:'phrase',phrase:id});
 }
 assert.deepEqual(b.inbox.filter(x=>x.t==='phrase').map(x=>x.phrase),PHRASE_IDS);
 assert.deepEqual(b.inbox.filter(x=>x.t==='chat'),[]);
 assert.ok(b.inbox.filter(x=>x.t==='phrase').every(x=>!Object.hasOwn(x,'text')));
});
test('explicit free mode ignores phrase messages and accepts free text; typo stays preset',()=>{
 assert.equal(communicationMode('FREE'),'preset');
 const room=createRoom({chatMode:'free'}),a=guest(room),b=guest(room);
 assert.equal(a.inbox[0].communication,'free');
 a.emit({t:'phrase',phrase:'hello'});a.emit({t:'chat',text:'test free mode'});
 assert.equal(b.inbox.filter(x=>x.t==='phrase').length,0);
 assert.deepEqual(b.inbox.filter(x=>x.t==='chat').map(x=>x.text),['test free mode']);
});
