/* Compatibility facade only. The shell owns the one GameIndexMusic player. */
(()=>{
 'use strict';
 if(window.GameIndexOriginalTheme)return;
 const player=()=>window.GameIndexMusic;
 window.GameIndexOriginalTheme=Object.freeze({
  start:()=>player()?.play?.()??false,
  stop:()=>player()?.pause?.()??false,
  setVolume:value=>player()?.setVolume(value),
  getState:()=>{const state=player()?.getState?.();return {playing:state?.musicState==='PLAYING',volume:(state?.volume||0)/100,title:'Enter the Index',tempo:84,loopBars:56,delegated:true};}
 });
})();
