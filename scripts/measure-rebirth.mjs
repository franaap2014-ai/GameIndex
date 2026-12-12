import {spawn,execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import net from 'node:net';
import assert from 'node:assert/strict';
const root=path.resolve(import.meta.dirname,'..'),temp=mkdtempSync(path.join(tmpdir(),'gi-rebirth-http-'));
const port=await new Promise(resolve=>{const server=net.createServer();server.listen(0,'127.0.0.1',()=>{const p=server.address().port;server.close(()=>resolve(p));});});
const base='http://127.0.0.1:'+port,start=performance.now();
const child=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:String(port),NODE_ENV:'test',DATABASE_URL:'',GAMEINDEX_DATABASE_URL:'',RENDER:'',RENDER_SERVICE_ID:'',GAMEINDEX_DATA_DIR:temp,GAMEINDEX_DB:path.join(temp,'qa.sqlite'),GAMEINDEX_TARGET_SCHEMA:'47',GAMEINDEX_BACKGROUND_WORKERS:'false',GAMEINDEX_IMAGE_REPAIR_WORKER:'false',GAMEINDEX_STARTUP_VISUAL_SCAN:'false',GAMEINDEX_CONSTRUCTION_ENABLED:'false',GAMEINDEX_FULL_BUILD_ENABLED:'false',OLLAMA_ENABLED:'false'},stdio:'ignore'});
try{
 let ready=false;for(let i=0;i<120;i++){try{if((await fetch(base+'/api/health')).ok){ready=true;break;}}catch{}if(child.exitCode!==null)throw new Error('Server exited');await new Promise(r=>setTimeout(r,250));}assert.ok(ready);const startupMs=performance.now()-start;
 const routes=['/','/games.html','/ai.html','/game.html?slug=minecraft','/api/discovery/home?limit=8','/api/discovery/games?page=1&limit=24','/api/music/home'];const measurements=[];
 for(const route of routes){const times=[];let bytes,status;for(let i=0;i<5;i++){const t=performance.now(),res=await fetch(base+route);status=res.status;bytes=(await res.arrayBuffer()).byteLength;assert.equal(status,200,route);times.push(performance.now()-t);}times.sort((a,b)=>a-b);measurements.push({route,status,decodedBytes:bytes,medianMs:Number(times[2].toFixed(2)),maxMs:Number(times[4].toFixed(2))});}
 const music=await(await fetch(base+'/api/music/home')).json();assert.ok(music.profile.original);const audio=await fetch(base+music.profile.audioUrl,{headers:{Range:'bytes=0-4095'}});assert.equal(audio.status,206);assert.equal((await audio.arrayBuffer()).byteLength,4096);
 const denied=await fetch(base+'/admin.html');assert.ok([401,403,302].includes(denied.status));
 const old=['public/css/remaster-093.css','public/js/remaster-093.js','public/css/remastered-13.css','public/js/remastered-13.js','public/js/remastered-soundtrack.js'];const before=old.reduce((n,p)=>n+execFileSync('git',['show','aac0242:'+p],{cwd:root}).byteLength,0);const after=['public/css/remastered-13.css','public/js/remastered-13.js'].reduce((n,p)=>n+readFileSync(path.join(root,p)).byteLength,0);
 const report={environment:'isolated SQLite, localhost HTTP, Node '+process.version,startupMs:Math.round(startupMs),measurements,audioRangeRequest:'206 / 4096 bytes',remasterLayerBytes:{before,after,saved:before-after},limits:'Not a browser LCP/CLS/FPS benchmark, not production/network speed, and not an audio audition.'};
 const dest=process.argv[2]||path.join(root,'docs/remastered/PERFORMANCE.json');writeFileSync(dest,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}finally{child.kill('SIGTERM');await new Promise(r=>{child.once('exit',r);setTimeout(r,1500).unref();});rmSync(temp,{recursive:true,force:true});}
