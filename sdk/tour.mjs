// Host owns camera and controls. This state machine only changes the presentation mode.
import {initialHudExpanded} from './protocol.mjs';
export function createTourMode({arrival,defaultHudExpanded=true,allowTourToggle=true,onChange=()=>{}}={}){
 const canToggle=allowTourToggle!==false;
 let active=!canToggle||initialHudExpanded({arrival,defaultHudExpanded});
 onChange(active);
 function set(next){
  if(!canToggle||active===next)return false;
  active=next;onChange(active);return true;
 }
 return {get active(){return active;},canToggle,enter:()=>set(true),exit:()=>set(false),toggle:()=>set(!active)};
}
