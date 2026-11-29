import test from 'node:test';
import assert from 'node:assert/strict';
import {browserLanguage,createI18n} from '../sdk/i18n.mjs';
import {portalUrl,readArrival} from '../sdk/protocol.mjs';

test('primary browser language is used by default and a manual choice persists',()=>{
 const nav={languages:['zh-TW','en-US']}, root={documentElement:{},querySelectorAll:()=>[]}, prefs=new Map();
 const storage={getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v)};
 assert.equal(browserLanguage(['en-US','zh-CN']),'en');
 assert.equal(browserLanguage(['ja-JP']),'en');
 const i=createI18n({root,nav,storage});
 i.refresh();assert.equal(i.language(),'zh');assert.equal(i.t('join'),'加入联机');
 i.set('en');assert.equal(i.t('join'),'Join multiplayer');assert.equal(root.documentElement.lang,'en');
 assert.equal(createI18n({root,nav,storage}).mode,'en');
 i.set('auto');assert.equal(i.language(),'zh');
 nav.languages=['en-US'];i.refresh();assert.equal(i.language(),'en');
});
test('cross-origin world hopping preserves selected language and still hides it from the server',()=>{
 const url=portalUrl({url:'https://two.example/'},{avatar:'stick-b',nickname:'Alex'},{languageMode:'zh',fromPortal:'a'});
 assert.equal(url.search,'');
 assert.deepEqual(readArrival(url.hash),{avatar:'stick-b',nickname:'Alex',languageMode:'zh',fromPortal:'a'});
 assert.equal(readArrival(url.hash.replace('l=zh','l=invalid')).languageMode,undefined);
});

test('multiplayer intent travels without a room ID and solo by default',()=>{
 const world={url:'https://two.example/'}, profile={avatar:'stick-a',nickname:'Guest'};
 assert.equal(readArrival(portalUrl(world,profile).hash).joinMultiplayer,undefined);
 const target=portalUrl(world,profile,{joinMultiplayer:true});
 assert.equal(readArrival(target.hash).joinMultiplayer,true);
 assert.equal(target.search,'');
 assert.equal(readArrival(target.hash.replace('m=1','m=0')).joinMultiplayer,undefined);
});
