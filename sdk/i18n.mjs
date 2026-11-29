const zh={
 app:'世界连线',pilot:'试玩版',menu:'菜单',stage:'可探索的三维场景',solo:'单人探索',connecting:'正在连接',online:'联机',people:'{n} 人',guest:'游客',you:'你',join:'加入联机',cancel:'取消连接',leave:'返回单人',
 full:'房间已满，继续单人探索。',offline:'联机不可用，继续单人探索。',timeout:'联机超时，继续单人探索。',limit:'达到联机体验上限，已留在原地。',protocol:'联机版本不匹配，继续单人探索。',direct:'动作直连',relay:'动作经房间转发',waiting:'等待另一位游客',
 chatLabel:'发一句头顶消息',chatInput:'说点什么…',send:'发送',chatWait:'等一下再发，文字还在。',loading:'正在进入世界',travel:'正在前往 {world}',portal:'穿过光圈 → {world}',keys:'WASD 移动 · Shift 跑 · 空格跳 · 拖动看四周',touch:'摇杆移动 · 拖动转向 · 右下角跳跃',mobile:'触屏控制',pad:'移动摇杆',jump:'跳跃',
 settings:'探索菜单',close:'关闭菜单',tabs:'菜单页面',avatar:'形象',world:'世界',nick:'本次游客昵称',male:'男火柴人',female:'女火柴人',camera:'相机视角',first:'第一人称',third:'第三人称',debug:'显示碰撞体和传送触发区',footer:'默认单人探索；联机时才会与同房间游客同步。',language:'语言',auto:'跟随浏览器',go:'前往',
 noGL:'此浏览器未能启动 3D',glHelp:'请换用支持 WebGL 的浏览器，也可以从菜单跳到另一个世界。'
};
const en={
 app:'World Links',pilot:'Playtest',menu:'Menu',stage:'Explorable 3D world',solo:'Solo exploration',connecting:'Connecting',online:'Multiplayer',people:'{n} players',guest:'Guest',you:'You',join:'Join multiplayer',cancel:'Cancel',leave:'Go solo',
 full:'Room full. You can keep exploring solo.',offline:'Multiplayer unavailable. You can keep exploring solo.',timeout:'Connection timed out. You can keep exploring solo.',limit:'Multiplayer limit reached. You’re still in the same spot.',protocol:'Multiplayer version mismatch. You can keep exploring solo.',direct:'Direct movement sync',relay:'Movement relayed by room',waiting:'Waiting for another guest',
 chatLabel:'Send a message above your avatar',chatInput:'Say something…',send:'Send',chatWait:'Wait a moment. Your message is still here.',loading:'Entering the world',travel:'Heading to {world}',portal:'Walk through the portal → {world}',keys:'WASD move · Shift run · Space jump · Drag to look',touch:'Joystick to move · Drag to look · Tap Jump',mobile:'Touch controls',pad:'Movement joystick',jump:'Jump',
 settings:'Explore menu',close:'Close menu',tabs:'Menu pages',avatar:'Avatar',world:'Worlds',nick:'Guest nickname',male:'Male stick figure',female:'Female stick figure',camera:'Camera view',first:'First person',third:'Third person',debug:'Show colliders and portal triggers',footer:'Explore solo by default. Join multiplayer to see other guests in this room.',language:'Language',auto:'Follow browser',go:'Visit',
 noGL:'This browser couldn’t start 3D',glHelp:'Try a browser with WebGL, or use the menu to visit the other world.'
};
export const validLanguage=v=>['auto','zh','en'].includes(v);
export const browserLanguage=(languages=[])=>/^zh(?:[-_]|$)/i.test(languages.find(Boolean)||'')?'zh':'en';
export function createI18n({root=document,nav=navigator,storage,handoff}={}){
 let saved;try{saved=storage?.getItem('wl-language');}catch{}
 let mode=validLanguage(handoff)?handoff:validLanguage(saved)?saved:'auto';
 const listeners=new Set();
 function language(){return mode==='auto'?browserLanguage(nav.languages?.length?Array.from(nav.languages):[nav.language]):mode;}
 function t(key,values={}){return ((language()==='zh'?zh:en)[key]??key).replace(/\{(\w+)\}/g,(_,k)=>values[k]??'');}
 function refresh(){
  root.documentElement.lang=language()==='zh'?'zh-CN':'en';
  for(const el of root.querySelectorAll('[data-text]'))el.textContent=t(el.dataset.text);
  for(const [key,attr] of [['label','aria-label'],['placeholder','placeholder']])
   for(const el of root.querySelectorAll('[data-'+key+']'))el.setAttribute(attr,t(el.dataset[key]));
  for(const fn of listeners)fn();
 }
 function set(value){if(!validLanguage(value))return;mode=value;try{storage?.setItem('wl-language',mode);}catch{}refresh();}
 if(validLanguage(handoff)){try{storage?.setItem('wl-language',mode);}catch{}}
 return {language,t,refresh,set,get mode(){return mode;},world:w=>language()==='zh'?w.name:w.english,subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn);}};
}
