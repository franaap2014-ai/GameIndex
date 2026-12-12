import {existsSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
// The original score is a shipped asset, not a database replacement or remote service.
export function originalHomeTrack(){
 if(process.env.GAMEINDEX_ORIGINAL_HOME_MUSIC==='0')return null;
 const sources=[['enter-the-index.ogg','audio/ogg'],['enter-the-index.mp3','audio/mpeg'],['enter-the-index.wav','audio/wav']].filter(([file])=>{
  const path=fileURLToPath(new URL(`../../public/audio/${file}`,import.meta.url));
  return existsSync(path)&&statSync(path).isFile()&&statSync(path).size>1024;
 }).map(([file,type])=>({url:`/audio/${file}`,type}));
 if(!sources.length)return null;
 return {provider:'AUDIO',audioUrl:sources[0].url,sources,label:'Enter the Index · GameIndex',enabled:true,defaultVolume:30,loop:true,original:true,durationSeconds:160};
}
