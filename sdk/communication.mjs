export const PHRASES=Object.freeze({
 hello:Object.freeze({zh:'你好',en:'Hello'}),
 thanks:Object.freeze({zh:'谢谢',en:'Thank you'}),
 goodbye:Object.freeze({zh:'再见',en:'Goodbye'}),
 'nice-to-meet-you':Object.freeze({zh:'很高兴认识',en:'Nice to meet you'}),
 'follow-me':Object.freeze({zh:'跟我来',en:'Follow me'}),
});
export const PHRASE_IDS=Object.freeze(Object.keys(PHRASES));
export const validPhrase=value=>typeof value==='string'&&Object.hasOwn(PHRASES,value);
export const phraseText=(id,language)=>validPhrase(id)?PHRASES[id][language==='zh'?'zh':'en']:null;
// An unset or misspelled mode must never accidentally allow text.
export const communicationMode=value=>value==='free'?'free':'preset';
export function mountPresetCommunication({form,language,subscribe=()=>()=>{},send,focusScene=()=>{}}){
 const doc=form.ownerDocument;
 const btn=doc.createElement('button'),panel=doc.createElement('div');
 const ac=new AbortController(),on=(node,event,handler)=>node.addEventListener(event,handler,{signal:ac.signal});
 btn.type='button';btn.className='communication-toggle';btn.setAttribute('aria-controls','communication-options');
 panel.id='communication-options';panel.className='communication-options';
 const children=PHRASE_IDS.map(id=>{
  const el=doc.createElement('button');el.type='button';el.dataset.phrase=id;panel.append(el);
  on(el,'click',()=>{if(send(id)){setOpen(false);focusScene();}});
  return el;
 });
 function setOpen(value){panel.hidden=!value;btn.setAttribute('aria-expanded',String(value));}
 function refresh(){
  const lang=language();btn.textContent=lang==='zh'?'交流':'Communicate';
  panel.setAttribute('aria-label',lang==='zh'?'预置短语':'Preset phrases');
  children.forEach(node=>{node.textContent=phraseText(node.dataset.phrase,lang);});
 }
 form.replaceChildren(btn,panel);form.dataset.communication='preset';setOpen(false);
 on(btn,'click',()=>setOpen(panel.hidden));
 on(form,'keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();setOpen(false);btn.focus();}});
 on(doc,'pointerdown',e=>{if(!form.contains(e.target))setOpen(false);});
 const off=subscribe(refresh);refresh();
 return {close:()=>setOpen(false),dispose(){off();ac.abort();}};
}
