import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';

const read=path=>readFileSync(path,'utf8');
const code=read('public/js/cinematic-0991-hf1.js');
const css=read('public/css/cinematic-0991-hf1.css');
const dom=new JSDOM('<!doctype html><body data-page="animation-path"><button id="entry">Open</button><div id="preview"></div></body>',{url:'https://example.test/animation-path.html',runScripts:'outside-only'});
const {window:w}=dom,d=w.document;
try{
  const calls=[];
  let motion=false;
  w.matchMedia=()=>({matches:motion});
  w.GV={api:async path=>{calls.push(path);return {};}};
  w.eval(code);
  const api=w.GameIndexCinematics;
  await api.run();
  assert.deepEqual(calls,[],'Interactive lab must not fetch account queue');
  assert.equal(Object.keys(api.scenes).length,8);
  const host=d.getElementById('preview');
  for(const identity of Object.keys(api.scenes)){
    const controller=new w.AbortController();
    const preview=api.preview({identity,username:'<fixture>'},{host,motion:'reduced',signal:controller.signal});
    assert.equal(host.firstElementChild.dataset.identity,identity);
    assert.equal(host.firstElementChild.dataset.motion,'reduced');
    assert.equal(d.documentElement.classList.contains('gi-cinematic-playing'),false);
    if(identity==='WELCOME')assert.equal(host.querySelector('.gi-cinematic-username').textContent,'@<fixture>');
    controller.abort();
    assert.equal(await preview,false);
    assert.equal(host.children.length,0);
  }
  motion=true;
  const trigger=d.getElementById('entry');trigger.focus();
  const modal=api.preview({identity:'CREATOR'},{motion:'full'});
  assert.equal(d.querySelector('.gi-cinematic-overlay').dataset.motion,'reduced');
  assert.equal(d.activeElement.textContent,'Fechar prévia');
  d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));
  assert.equal(await modal,false);
  assert.equal(d.activeElement,trigger);
  assert.equal(trigger.inert,false);
  assert.deepEqual(calls,[]);
  d.documentElement.dataset.animations='off';d.body.dataset.page='game';
  const name='welcome_session_fixture';
  w.GV.api=async path=>{calls.push(path);return path.endsWith('/queue')?{authenticated:true,queue:[{identity:'WELCOME',eventKey:name}]}:{};};
  await api.run();
  assert.deepEqual(calls,['/api/cinematics/queue','/api/cinematics/'+name+'/start','/api/cinematics/'+name+'/complete','/api/auth/me']);
  assert.equal(d.querySelector('.gi-cinematic-overlay'),null);
  assert.doesNotMatch(css,/mask-image|filter:|transition:\s*all/);
  assert.match(css,/@media\(prefers-reduced-motion: reduce\)/);
  console.log('PASS animation scenes: complete catalog, preview isolation, cancellation/focus, site reduced motion, account lifecycle');
}finally{w.close();}

const authored=new JSDOM('<div id="stage"></div>',{runScripts:'outside-only',pretendToBeVisual:true});
try {
 const w=authored.window,host=w.document.getElementById('stage');
 w.matchMedia=()=>({matches:false});
 w.eval(read('public/js/animation-runtime.js'));
 const player=w.GameIndexAnimationRuntime.create(host,{durationMs:1000,tracks:[{id:'title',component:'TITLE',text:'Cinemática do jogo',keyframes:[
  {time:1000,opacity:1,x:20,glow:.2},{time:0,opacity:0,x:0,glow:0}
 ]}]});
 const element=host.firstElementChild;
 assert.equal(element.style.filter,'none');
 player.seek(500);
 assert.equal(element.textContent,'Cinemática do jogo');
 assert.equal(element.style.opacity,'0.5');
 assert.match(element.style.transform,/10%/);
 assert.match(element.style.filter,/drop-shadow/);
 w.document.documentElement.dataset.animations='off';
 player.play(0);
 assert.deepEqual({...player.getState()},{time:1000,duration:1000,playing:false,loop:false});
 player.destroy();
 assert.equal(host.children.length,0);
 console.log('PASS custom editor preview: original keyframes, interpolation, effects and reduced motion');
} finally {authored.window.close();}
