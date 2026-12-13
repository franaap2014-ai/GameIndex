import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import net from 'node:net';
import {setTimeout as sleep} from 'node:timers/promises';
const dir=mkdtempSync(join(tmpdir(),'gi-community-'));
const listener=net.createServer();
listener.listen(0,'127.0.0.1');await once(listener,'listening');
const port=listener.address().port;await new Promise(resolve=>listener.close(resolve));
const base='http://127.0.0.1:'+port;
let child,logs='';
async function stop(){
 if(!child||child.exitCode!==null||child.signalCode!==null)return;
 const exited=once(child,'exit');child.kill();await exited;
}
async function start(){
 child=spawn(process.execPath,['server.mjs'],{cwd:new URL('..',import.meta.url),env:{
  PATH:process.env.PATH,HOME:dir,NODE_ENV:'production',PORT:String(port),GAMEINDEX_DB:join(dir,'data.sqlite'),GAMEINDEX_DATA_DIR:dir,
  GAMEINDEX_SETUP_CODE:'test-setup-dexter-only',PERFORMANCE_MODE:'true',GAMEINDEX_BACKGROUND_WORKERS:'false',
  GAMEINDEX_IMAGE_REPAIR_WORKER:'false',GAMEVAULT_AUTOGEN_ENABLED:'false',GAMEINDEX_CONSTRUCTION_ENABLED:'false',
  GAMEINDEX_FULL_BUILD_ENABLED:'false',DEXTER_PROVIDER:'openai',OLLAMA_ENABLED:'false'
 }});
 child.stdout.on('data',d=>{logs+=d;});child.stderr.on('data',d=>{logs+=d;});
 for(let i=0;i<150;i++){
  if(child.exitCode!==null)throw Error('Server exited');
  try{if((await fetch(base+'/api/health')).ok)return;}catch{}
  await sleep(150);
 }
 throw Error('Server startup timeout');
}
async function req(path,status,{data,cookie,origin}={}){
 const r=await fetch(base+path,{method:data?'POST':'GET',headers:{
  ...(data?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{}),...(origin?{Origin:origin}:{})
 },body:data?JSON.stringify(data):undefined});
 const body=await r.json();
 assert.equal(r.status,status,path+': '+JSON.stringify(body));
 return {r,body,cookie:r.headers.getSetCookie()[0]?.split(';')[0]};
}
const submit='/api/dexter/corrections',queue='/api/admin/dexter/corrections';
const question='Quem desenvolveu Red Dead Redemption 2?';
const correction={question,answer:'Foi a Rockstar Games. Resposta revisada de teste.',sourceUrl:'https://www.rockstargames.com/reddeadredemption2',language:'pt-BR'};
const consult=(q=question,lang='pt-BR')=>req('/api/ai/consult',200,{data:{question:q,language:lang}});
try {
 await start();
 const owner=await req('/api/setup/first-admin',201,{data:{setupCode:'test-setup-dexter-only',email:'dexter-admin@example.test',password:'OnlyForFixture123',username:'dexteradmin'}});
 const member=await req('/api/auth/register',201,{data:{email:'dexter-user@example.test',password:'OnlyForFixture124',username:'dexteruser'}});
 await req('/api/games',201,{cookie:owner.cookie,data:{name:'Red Dead Redemption 2',slug:'red-dead-redemption-2',developer:'Rockstar Games',status:'PUBLISHED'}});
 await req(submit,401,{data:correction});
 await req(submit,403,{cookie:member.cookie,data:correction,origin:'https://other.example.test'});
 await req(submit,400,{cookie:member.cookie,data:{...correction,sourceUrl:'http://rockstargames.com'}});
 await req(submit,400,{cookie:member.cookie,data:{...correction,question:'Qual o código atual de Red Dead Redemption 2?'}});
 const pending=await req(submit,201,{cookie:member.cookie,data:{...correction,conversationId:'NEVER_PERSIST_THIS',privateAnswer:'NEVER_PERSIST_EITHER'}});
 assert.equal(pending.body.status,'PENDING');
 await req(submit,409,{cookie:member.cookie,data:correction});
 const initial=await consult();assert.equal(initial.body.answer.mode,'CATALOG');
 const review=queue+'/'+pending.body.id+'/review';
 await req(queue,401);
 await req(queue,403,{cookie:member.cookie});
 await req(review,403,{cookie:member.cookie,data:{action:'approve'}});
 await req(review,403,{cookie:owner.cookie,data:{action:'approve'},origin:'https://other.example.test'});
 const listed=await req(queue,200,{cookie:owner.cookie});
 assert.match(listed.r.headers.get('cache-control'),/no-store/);
 assert.equal(listed.body.entries[0].question,question);
 assert.doesNotMatch(JSON.stringify(listed.body),/NEVER_PERSIST|dexter-user@example/);
 await req(review,200,{cookie:owner.cookie,data:{action:'approve'}});
 const used=await consult('Quem DESENVOLVEU Red Dead Redemption 2');
 assert.equal(used.body.answer.mode,'COMMUNITY');
 assert.equal(used.body.answer.directAnswer,correction.answer);
 assert.equal(used.body.answer.sources[0].url,correction.sourceUrl);
 assert.equal(used.body.dexter.invoked,false);
 assert.doesNotMatch(JSON.stringify(used.body),/NEVER_PERSIST|reviewer_id|user_id|diagnostics/);
 assert.equal((await consult(question,'en-US')).body.answer.mode,'CATALOG');
 await stop();await start();
 assert.equal((await consult()).body.answer.mode,'COMMUNITY','approved correction survived restart');
 await req(review,200,{cookie:owner.cookie,data:{action:'withdraw'}});
 assert.equal((await consult()).body.answer.mode,'CATALOG');
 const second=await req(submit,201,{cookie:member.cookie,data:correction});
 await req(queue+'/'+second.body.id+'/review',200,{cookie:owner.cookie,data:{action:'reject'}});
 assert.equal((await consult()).body.answer.mode,'CATALOG');
 console.log('PASS Dexter: authentication, scoped moderation, reviewed source, language, restart, withdrawal, rejection, no conversation in queue');
}catch(e){if(logs)console.error(logs.slice(-8000));throw e;}finally{await stop();rmSync(dir,{recursive:true,force:true});}
