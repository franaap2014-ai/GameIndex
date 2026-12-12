import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {JSDOM} from 'jsdom';
const temp=mkdtempSync(path.join(tmpdir(),'gi-rebirth-dexter-'));
Object.assign(process.env,{GAMEINDEX_DB:path.join(temp,'test.sqlite'),GAMEINDEX_DATA_DIR:temp,DATABASE_URL:'',GAMEINDEX_DATABASE_URL:'',GAMEINDEX_TARGET_SCHEMA:'47',NODE_ENV:'test',DEXTER_PROVIDER:'openai',DEXTER_API_KEY:'',OPENAI_API_KEY:'',GAMEINDEX_BACKGROUND_WORKERS:'false'});
for(const key of ['RENDER','RENDER_SERVICE_ID','RENDER_EXTERNAL_HOSTNAME','WEBSITE_SITE_NAME','WEBSITE_INSTANCE_ID','WEBSITE_HOSTNAME'])delete process.env[key];
const {db,migrateDatabase}=await import('../src/database/connection.mjs');
const {upsertGame,setGameEntityClassification}=await import('../src/database/repositories/game-repository.mjs');
const {upsertKnowledge}=await import('../src/database/repositories/knowledge-repository.mjs');
const {upsertSource}=await import('../src/database/repositories/source-repository.mjs');
const {publicDexterConsult,resolveDexterGame}=await import('../src/dexter/public-consult.mjs');
const {dexterModelConfig,dexterModelHealth,dexterModelStructured}=await import('../src/dexter/model-provider-093.mjs');
const {runDexterTask,dexterStatus}=await import('../src/dexter/dexter-service.mjs');
const {providerJson,providerTimeout}=await import('../src/dexter/provider-http.mjs');
let passed=0,failed=0;const originalFetch=globalThis.fetch;
async function test(name,fn){try{await fn();passed++;console.log('PASS',name);}catch(e){failed++;console.error('FAIL',name,e.message);}}
const ask=(question,extra={})=>publicDexterConsult({question,allowResearch:false,...extra});
try{
 migrateDatabase();
 const minecraft=upsertGame({name:'Minecraft',slug:'minecraft',aliases:['MC'],genres:['Sandbox','Survival'],platforms:['PC','Nintendo Switch'],developer:'Mojang',releaseDate:'2011-11-18'});
 upsertGame({name:'Red Dead Redemption 2',slug:'red-dead-redemption-2',aliases:['RDR2'],genres:['Action','Adventure'],platforms:['PC','PlayStation 4'],developer:'Rockstar Games',releaseDate:'2018-10-26'});
 upsertGame({name:'Night Terror',slug:'night-terror',genres:['Adventure','Horror'],platforms:['PC']});
 upsertGame({name:'Sky Adventure',slug:'sky-adventure',genres:['Adventure'],platforms:['Nintendo Switch']});
 const hidden=upsertGame({name:'Secret Adventure',slug:'secret-adventure',aliases:['Secret'],genres:['Adventure'],platforms:['PC']});setGameEntityClassification(hidden.id,{visibility:'PRIVATE'});
 const source=upsertSource({title:'Local fixture manual',url:'https://manual.example.test/minecraft',quality:1,retrievedAt:new Date().toISOString()});
 const fact=(id,title,text,extra={})=>upsertKnowledge({id,gameId:minecraft.id,title,summary:text,topics:['HOW_TO_USE'],confidence:.95,verifiedAt:new Date().toISOString(),claims:[{text,sourceIds:[source.id],confidence:.95}],...extra});
 fact('shield','Shield blocking','Hold the use control to block incoming attacks with a shield.');
 fact('creeper','Creeper explosions','Creepers approach players and explode when close.');
 fact('expired','Expired codes','OUTDATED-CODE-123',{validUntil:'2020-01-01T00:00:00.000Z'});
 fact('unsafe','Unsafe provenance','UNSAFE-SOURCE',{claims:[{text:'UNSAFE-SOURCE',sourceIds:[upsertSource({url:'javascript:alert(1)'}).id],confidence:1}]});
 await test('natural digit spacing and short explicit aliases resolve public games',()=>{assert.equal(resolveDexterGame('Quem fez RDR 2?').game?.slug,'red-dead-redemption-2');assert.equal(resolveDexterGame('Como funciona o escudo no MC?').game?.slug,'minecraft');assert.equal(resolveDexterGame('Secret').game,null);});
 await test('recommendations enforce genre, platform, exclusions and cite their catalog rows',async()=>{const r=await ask('Recomende jogos de aventura para PC sem terror');assert.deepEqual(r.answer.actions.map(a=>a.label),['Red Dead Redemption 2']);assert.equal(r.answer.mode,'CATALOG');assert.equal(r.answer.sources.length,1);});
 await test('similar-to recommendations exclude the named game',async()=>{const r=await ask('Recommend games like Red Dead Redemption 2 for Nintendo Switch without horror');assert.deepEqual(r.answer.actions.map(a=>a.label),['Sky Adventure']);});
 await test('unmatched constraints return an explicit empty result',async()=>{const r=await ask('Recommend horror games for Nintendo Switch');assert.equal(r.answer.actions.length,0);assert.equal(r.answer.confidence,0);});
 await test('unsupported price and multiplayer constraints are identified',async()=>{const r=await ask('Recomende aventura grátis e cooperativa para PC');assert.ok(r.answer.constraints.unverified.includes('price'));assert.ok(r.answer.constraints.unverified.includes('multiplayer'));assert.match(r.answer.notice,/verific|confirm/i);});
 await test('natural mechanics query retrieves a relevant sourced claim',async()=>{const r=await ask('Pode explicar como bloquear com escudo no MC?');assert.match(r.answer.directAnswer,/shield/);assert.ok(!r.answer.details.some(x=>x.includes('Creepers')));assert.equal(r.answer.sources[0].url,source.url);assert.equal(r.answer.mode,'KNOWLEDGE');assert.equal(r.dexter.used,false);});
 await test('unrelated or invalid-source knowledge is never presented as an answer',async()=>{for(const q of ['Minecraft: orbital quantum banana?', 'Minecraft unsafe provenance']){const r=await ask(q);assert.equal(r.answer.confidence,0);assert.equal(r.memory.count,0);}});
 await test('expired current information is withheld',async()=>{const r=await ask('Minecraft codes today');assert.equal(r.answer.confidence,0);assert.ok(!JSON.stringify(r).includes('OUTDATED-CODE-123'));});
 await test('followups retain context only for the same owner and conversation',async()=>{const scope={conversationId:'conversation_123',contextScope:'owner_a'};await ask('Quem desenvolveu RDR2?',scope);assert.match((await ask('E o lançamento?',scope)).answer.directAnswer,/2018/);assert.equal((await ask('E o lançamento?',{...scope,contextScope:'owner_b'})).answer.game,null);assert.equal((await ask('E o lançamento?',{...scope,conversationId:'conversation_456'})).answer.game,null);assert.equal((await ask('E o lançamento?',{...scope,saveHistory:false})).answer.game,null);});
 await test('pre-cancelled requests neither answer nor save context',async()=>{const c=new AbortController();c.abort();await assert.rejects(ask('Quem desenvolveu RDR2?',{signal:c.signal,contextScope:'cancel_owner',conversationId:'cancel_test_123'}),e=>e.status===499);assert.equal(db.prepare("SELECT COUNT(*) n FROM ai3_context_sessions WHERE conversation_id LIKE 'cancel_owner:%'").get().n,0);});
 await test('trusted capability denies unauthorized tool links',async()=>{const denied=await ask('Como usar o Image Manager?');const allowed=await ask('Como usar o Image Manager?',{capabilities:['image_management']});assert.ok(!denied.answer.actions.some(a=>a.href.includes('image-library')));assert.ok(allowed.answer.actions.some(a=>a.href.includes('image-library')));});
 await test('provider rejects redirects and keeps credentials out of metadata',async()=>{process.env.DEXTER_API_KEY='test-secret';process.env.DEXTER_API_BASE_URL='https://provider.example.test/v1';process.env.DEXTER_MODEL='fixture-model';let opts;globalThis.fetch=async(_url,options)=>{opts=options;return new Response('',{status:302,headers:{location:'https://another.example.test'}});};await assert.rejects(dexterModelStructured({prompt:'fixture'}));assert.equal(opts.redirect,'error');assert.ok(!JSON.stringify(dexterModelConfig()).includes('test-secret'));});
 await test('provider bounds streamed response before consuming entire body',async()=>{let reads=0;globalThis.fetch=async()=>new Response(new ReadableStream({pull(c){reads++;c.enqueue(new Uint8Array(300000));if(reads===20)c.close();}}));await assert.rejects(dexterModelStructured({prompt:'fixture'}),e=>e.code==='DEXTER_RESPONSE_TOO_LARGE');assert.ok(reads<10);});
 await test('provider pre-cancellation performs no network request',async()=>{let calls=0;globalThis.fetch=async()=>{calls++;throw new Error('unexpected fetch');};const c=new AbortController();c.abort();await assert.rejects(dexterModelStructured({signal:c.signal}),e=>e.code==='DEXTER_CANCELLED');assert.equal(calls,0);});
 await test('provider malformed JSON and errors use safe stable codes',async()=>{globalThis.fetch=async()=>new Response('SECRET PROVIDER MESSAGE',{status:429});await assert.rejects(dexterModelStructured({}),e=>e.code==='DEXTER_PROVIDER_HTTP_429'&&!e.message.includes('SECRET'));globalThis.fetch=async()=>new Response('not json');await assert.rejects(dexterModelStructured({}),e=>e.code==='DEXTER_PROVIDER_BAD_JSON');});
 await test('Ollama cancellation uses the same public cancellation code',async()=>{process.env.DEXTER_PROVIDER='ollama';const c=new AbortController();c.abort();let calls=0;globalThis.fetch=async()=>{calls++;throw new Error('unexpected');};await assert.rejects(dexterModelStructured({signal:c.signal}),e=>e.code==='DEXTER_CANCELLED');assert.equal(calls,0);process.env.DEXTER_PROVIDER='openai';});
 await test('provider timeout aborts the request and invalid timeout configuration stays bounded',async()=>{
  let aborted=false;globalThis.fetch=(_url,options)=>new Promise((_,reject)=>options.signal.addEventListener('abort',()=>{aborted=true;reject(new DOMException('aborted','AbortError'));},{once:true}));
  await assert.rejects(providerJson('https://provider.example.test',{timeoutMs:15}),e=>e.code==='DEXTER_PROVIDER_TIMEOUT');assert.equal(aborted,true);process.env.DEXTER_TIMEOUT_STANDARD_MS='not-a-number';assert.equal(providerTimeout('STANDARD'),45000);delete process.env.DEXTER_TIMEOUT_STANDARD_MS;
 });
 await test('cancelled queued tasks settle promptly and do not open the provider circuit',async()=>{
  let release,started;const ready=new Promise(r=>started=r);let calls=0;globalThis.fetch=async()=>{calls++;started();return new Promise(r=>release=()=>r(new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({directAnswer:'Fixture answer',details:[],confidence:.9})}}]}))));};
  const first=runDexterTask({taskType:'PUBLIC_ANSWER',input:{question:'first'}});await ready;
  for(let i=0;i<3;i++){const controller=new AbortController();const queued=runDexterTask({taskType:'PUBLIC_ANSWER',input:{question:'queued'},signal:controller.signal});controller.abort();const result=await Promise.race([queued,new Promise((_,reject)=>setTimeout(()=>reject(new Error('queued cancel did not settle')),250))]);assert.equal(result.reasonCode,'DEXTER_CANCELLED');assert.equal(result.task.status,'CANCELLED');}
  assert.equal(calls,1);assert.equal((await dexterStatus({probe:false})).circuit.open,false);release();assert.equal((await first).ok,true);
 });
 await test('only valid source-indexed model output receives generative mode',async()=>{
  const modelResult=evidenceIds=>JSON.stringify({choices:[{message:{content:JSON.stringify({directAnswer:'MODEL-FIXTURE: shield blocking',details:[],confidence:.9,evidenceIds})}}]});
  let evidenceIds=[0],messages;globalThis.fetch=async(url,options)=>{if(String(url).endsWith('/models'))return new Response(JSON.stringify({data:[{id:'fixture-model'}]}));messages=JSON.parse(options.body).messages;return new Response(modelResult(evidenceIds));};
  const generated=await ask('How do I block with a shield in Minecraft?');assert.equal(generated.answer.mode,'GENERATIVE');assert.equal(generated.dexter.used,true);assert.equal(generated.dexter.invoked,true);assert.match(messages[0].content,/untrusted/);assert.match(messages[1].content,/Hold the use control/);
  evidenceIds=[999];const rejected=await ask('How do I block with a shield in Minecraft?');assert.equal(rejected.answer.mode,'KNOWLEDGE');assert.equal(rejected.dexter.used,false);assert.ok(!rejected.answer.directAnswer.includes('MODEL-FIXTURE'));
 });
 await test('frontend cancel/new/retry ignores late responses and respects history permission',async()=>{
  const dom=new JSDOM('<form id="brainForm"><input id="brainInput"><button type="submit">Ask</button></form><select id="gameSelect"><option value="AUTOMATIC">Auto</option></select><p id="contextHint"></p><button id="forceResearch"></button><button id="dexterCancel"></button><button id="dexterRetry"></button><button id="dexterNew"></button><div id="brainOutput"></div><p id="dexterMode"></p><div id="dexterHistory"></div>',{url:'https://fixture.test/ai.html',runScripts:'outside-only'});
  const w=dom.window,$=id=>w.document.getElementById(id),pending=[];w.GV={safe:s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),lang:'pt-BR',api:async()=>({entries:[]})};w.fetch=(_url,o)=>new Promise(resolve=>pending.push({resolve,body:JSON.parse(o.body)}));w.eval(readFileSync(new URL('../public/js/ai.js',import.meta.url),'utf8'));w.document.dispatchEvent(new w.Event('DOMContentLoaded'));await new Promise(r=>setTimeout(r,0));
  const submit=q=>{$('brainInput').value=q;$('brainForm').dispatchEvent(new w.Event('submit',{cancelable:true}));};
  submit('first');$('dexterCancel').click();submit('second');assert.equal(pending.length,2);pending[0].resolve({ok:true,json:async()=>({answer:{directAnswer:'STALE',mode:'KNOWLEDGE'},history:{enabled:true}})});pending[1].resolve({ok:true,json:async()=>({answer:{directAnswer:'CURRENT',mode:'CATALOG',modeLabel:'Catálogo'},history:{enabled:true}})});await new Promise(r=>setTimeout(r,0));assert.ok(!$('brainOutput').textContent.includes('STALE'));assert.ok($('brainOutput').textContent.includes('CURRENT'));assert.match($('dexterMode').textContent,/Catálogo/);assert.ok($('dexterHistory').textContent.includes('second'));
  submit('third');$('dexterNew').click();pending[2].resolve({ok:true,json:async()=>({answer:{directAnswer:'LATE'},history:{enabled:true}})});await new Promise(r=>setTimeout(r,0));assert.ok(!$('brainOutput').textContent.includes('LATE'));assert.equal($('brainInput').value,'');assert.equal($('dexterHistory').querySelectorAll('button').length,0);
  submit('private');pending[3].resolve({ok:true,json:async()=>({answer:{directAnswer:'private answer'},history:{enabled:false}})});await new Promise(r=>setTimeout(r,0));assert.equal($('dexterHistory').querySelectorAll('button').length,0);
  submit('retry me');pending[4].resolve({ok:false,json:async()=>({})});await new Promise(r=>setTimeout(r,0));$('dexterRetry').click();assert.deepEqual(pending[5].body,pending[4].body);pending[5].resolve({ok:true,json:async()=>({answer:{directAnswer:'retried'},history:{enabled:false}})});await new Promise(r=>setTimeout(r,0));assert.ok($('brainOutput').textContent.includes('retried'));dom.window.close();
 });
 console.log(JSON.stringify({suite:'rebirth-dexter',passed,failed}));if(failed)process.exitCode=1;
}finally{globalThis.fetch=originalFetch;db.close();rmSync(temp,{recursive:true,force:true});}
