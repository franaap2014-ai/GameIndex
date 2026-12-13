import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';

const html=readFileSync('public/admin.html','utf8');
const script=readFileSync('public/js/admin.js','utf8');
const pause=()=>new Promise(resolve=>setTimeout(resolve,20));
const boot=async(hash='',fail='')=>{
  const dom=new JSDOM(html,{url:'https://gameindex.example.test/admin.html'+hash,runScripts:'outside-only'});
  const w=dom.window;
  const calls=[];
  w.GV={safe:value=>String(value).replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v])),
    async api(path){
      calls.push(path);
      if(path===fail)throw new Error('Teste sem resposta');
      if(path==='/api/admin/me')return {user:{username:'admin-fixture'}};
      if(path==='/api/admin/i5/overview')return {summary:{users:3,games:2}};
      return {entries:[]};
    }
  };
  await new Promise(resolve=>w.document.addEventListener('DOMContentLoaded',()=>resolve(),{once:true}));
  w.eval(script);
  w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
  await pause();
  return {w,calls,find:selector=>w.document.querySelector(selector)};
};

const basic=await boot();
try{
  const {w,calls,find}=basic;
  assert.equal(find('#adminPanel').hidden,false);
  assert.equal(find('#adminMore').open,false);
  assert.equal(w.document.querySelectorAll('.gi-admin-primary > button').length,4);
  assert.equal(w.document.querySelectorAll('[data-admin-section]').length,9);
  assert.deepEqual(calls,['/api/admin/me','/api/admin/i5/overview']);
  find('[data-admin-go=users]').click();
  await pause();
  assert.equal(find('[data-admin-panel=users]').hidden,false);
  assert.equal(find('[data-admin-section=users]').getAttribute('aria-current'),'page');
  assert.ok(calls.includes('/api/creator-control/users?q=&limit=30'));
  assert.equal(find('[data-admin-panel=overview]').hidden,true);
  find('#adminMore').open=true;
  find('[data-admin-section=connections]').focus();
  find('[data-admin-section=connections]').click();
  await pause();
  assert.equal(find('#adminMore').open,false);
  assert.equal(w.document.activeElement,find('#adminMore summary'));
  assert.match(find('#adminMoreCurrent').textContent,/Conexões/);
  assert.equal(find('[data-admin-panel=connections]').hidden,false);
  assert.ok(calls.includes('/api/admin-connections'));
  w.location.hash='#cinematics';
  await pause();
  assert.equal(find('[data-admin-panel=cinematics]').hidden,false);
  assert.equal(find('[data-admin-panel=connections]').hidden,true);
  assert.match(find('#adminMoreCurrent').textContent,/Cinemáticas/);
}finally{basic.w.close();}

const deep=await boot('#advanced','/api/admin/i5/overview');
try{
  assert.equal(deep.find('#adminPanel').hidden,false);
  assert.equal(deep.find('[data-admin-panel=advanced]').hidden,false);
  assert.ok(deep.calls.includes('/api/admin/i6/release'));
  assert.match(deep.find('#adminMessage').textContent,/Teste sem resposta/);
}finally{deep.w.close();}

const denied=await boot('#advanced','/api/admin/me');
try{
  assert.equal(denied.find('#adminPanel').hidden,true);
  assert.deepEqual(denied.calls,['/api/admin/me']);
  assert.match(denied.find('.empty-state').textContent,/Acesso administrativo necessário/);
}finally{denied.w.close();}
console.log('Admin simplificado: 9 destinos, navegação, URL direta, busca de usuários sob demanda e bloqueio de acesso.');

