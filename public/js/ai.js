(()=>{
 'use strict';
 const $=id=>document.getElementById(id),params=new URLSearchParams(location.search),esc=value=>GV.safe(value??'');
 let conversationId=crypto.randomUUID(),forceResearch=false,request=null,lastRequest=null,turn=0,history=[],historyAllowed=false;
 try{const storage=window.GIStorage?.session||sessionStorage;conversationId=storage.getItem('gi_dexter_conversation')||conversationId;storage.setItem('gi_dexter_conversation',conversationId);}catch{}
 const setText=(id,text)=>{if($(id))$(id).textContent=text;};
 const hidden=(id,value)=>{if($(id))$(id).hidden=value;};
 function syncContext(){const select=$('gameSelect');setText('contextHint',select.value==='AUTOMATIC'?'Identifico o jogo pela pergunta e pelos próximos assuntos da conversa.':`Conversando sobre ${select.selectedOptions[0]?.textContent||''}`);}
 function safeSource(url){if(/^\/game\.html\?/.test(url))return true;try{const u=new URL(url);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password;}catch{return false;}}
 function renderAnswer(payload,question,id){
  const a=payload.answer||{};
  return `<article class="brain-turn" id="dexter-turn-${id}" tabindex="-1"><div class="user-question"><span>VOCÊ</span><p translate="no">${esc(question)}</p></div><div class="brain-answer-card"><div class="answer-head"><strong>Dexter</strong>${a.game?`<span>${esc(a.game.name)}${a.game.parent?' · '+esc(a.game.parent.name):''}</span>`:''}</div>${a.modeLabel?`<small class="dexter-answer-mode">${esc(a.modeLabel)}</small>`:''}<section class="answer-main" translate="no"><p>${esc(a.directAnswer)}</p></section>${a.details?.length?`<ul translate="no">${a.details.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${a.notice?`<small>${esc(a.notice)}</small>`:''}${a.sources?.some(s=>safeSource(s.url))?`<details><summary>Fontes consultadas</summary>${a.sources.filter(s=>safeSource(s.url)).map(s=>`<p><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title||'Fonte')}</a>${s.retrievedAt?` <small>${esc(String(s.retrievedAt).slice(0,10))}</small>`:''}</p>`).join('')}</details>`:''}${a.actions?.length?`<div class="answer-actions">${a.actions.filter(x=>/^\/(?:games|game|languages|profile-settings|settings|social|image-library|cinematic-test-lab|universe-builder)\.html(?:\?|$)/.test(x.href)).map(x=>`<a class="button ghost-button" href="${esc(x.href)}">${esc(x.label)}</a>`).join('')}</div>`:''}${a.suggestions?.length?`<div class="dexter-followups">${a.suggestions.slice(0,6).map(q=>`<button type="button" class="button ghost-button" data-dexter-prompt="${esc(q)}">${esc(q)}</button>`).join('')}</div>`:''}<button type="button" class="button ghost-button dexter-correct-button" data-dexter-correct>Corrigir resposta</button></div></article>`;
 }
 function busy(value){const submit=$('brainForm').querySelector('[type="submit"]')||$('brainForm').querySelector('button');if(submit)submit.disabled=value;hidden('dexterCancel',!value);$('brainForm').setAttribute('aria-busy',String(value));}
 function renderHistory(){
  const host=$('dexterHistory');if(!host)return;host.replaceChildren();
  const note=document.createElement('p');note.textContent=historyAllowed?'Nesta página · perguntas da conversa atual':'O histórico aparece aqui quando autorizado nas configurações.';host.append(note);
  for(const item of history){const button=document.createElement('button');button.type='button';button.textContent=item.question;button.className='dexter-history-item';button.onclick=()=>{const target=$(`dexter-turn-${item.id}`);target?.scrollIntoView?.({block:'nearest'});target?.focus();};host.append(button);}
 }
 function stop(reason='user'){
  if(!request)return;
  const old=request;request=null;turn++;clearTimeout(old.timer);old.controller.abort(reason);busy(false);
  old.progress.textContent=reason==='timeout'?'A consulta demorou mais que o esperado. Tente novamente.':'Consulta cancelada. Sua pergunta foi preservada.';
  $('brainInput').value=old.snapshot.question;hidden('dexterRetry',false);setText('dexterMode',reason==='timeout'?'Consulta interrompida pelo limite de tempo':'Consulta cancelada');
 }
 async function ask(question,retry=null){
  if(request)return;
  const snapshot=retry||{question,selected:$('gameSelect').value,forceResearch,conversationId};lastRequest=snapshot;
  const id=++turn,controller=new AbortController(),progress=document.createElement('p');progress.className='brain-progress';progress.setAttribute('role','status');progress.textContent='Consultando o catálogo e as fontes disponíveis…';$('brainOutput').append(progress);
  const current={controller,progress,snapshot,timer:null};request=current;busy(true);hidden('dexterRetry',true);setText('dexterMode','Consultando…');
  current.timer=setTimeout(()=>{if(request===current)stop('timeout');},90000);
  try{
   const response=await fetch('/api/ai/consult',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},signal:controller.signal,body:JSON.stringify({question:snapshot.question,selectedGame:snapshot.selected,currentGame:snapshot.selected==='AUTOMATIC'?'':snapshot.selected,conversationId:snapshot.conversationId,language:GV.lang,forceResearch:snapshot.forceResearch})});
   const payload=await response.json();if(id!==turn)return;if(!response.ok||!payload.answer||typeof payload.answer.directAnswer!=='string')throw new Error('unavailable');
   progress.remove();$('brainOutput').insertAdjacentHTML('beforeend',renderAnswer(payload,snapshot.question,id));$('brainInput').value='';hidden('dexterRetry',!payload.answer.canRetry);setText('dexterMode',payload.answer.modeLabel||'Resposta com as informações disponíveis');
   historyAllowed=payload.history?.enabled===true;if(historyAllowed)history.push({id,question:snapshot.question});else history=[];history=history.slice(-30);renderHistory();
  }catch(error){
   if(id!==turn)return;progress.textContent='Não foi possível consultar agora. Sua pergunta foi preservada para tentar novamente.';$('brainInput').value=snapshot.question;hidden('dexterRetry',false);setText('dexterMode','Consulta indisponível');
  }finally{clearTimeout(current.timer);if(id===turn){request=null;busy(false);}}
 }
 async function boot(){
  try{const data=await GV.api('/api/dexter/games');$('gameSelect').innerHTML='<option value="AUTOMATIC">Identificar pela pergunta</option>'+(data.entries||[]).map(g=>`<option value="${esc(g.slug)}">${esc(g.name)}</option>`).join('');const game=params.get('game');if(game&&[...$('gameSelect').options].some(o=>o.value===game))$('gameSelect').value=game;syncContext();}
  catch{setText('contextHint','A lista de jogos está indisponível. Inclua o nome na pergunta.');}
 }
 function bind(){
  if(!$('brainForm')||!$('brainInput')||!$('brainOutput')||!$('gameSelect'))return;
  $('brainForm').addEventListener('submit',event=>{event.preventDefault();const q=$('brainInput').value.trim();if(q)ask(q);});
  if($('dexterCancel'))$('dexterCancel').onclick=()=>stop();
  if($('dexterRetry'))$('dexterRetry').onclick=()=>lastRequest&&ask(lastRequest.question,lastRequest);
  if($('dexterNew'))$('dexterNew').onclick=()=>{
   stop();turn++;lastRequest=null;history=[];historyAllowed=false;busy(false);$('brainOutput').replaceChildren();$('brainInput').value='';hidden('dexterRetry',true);conversationId=crypto.randomUUID();
   try{(window.GIStorage?.session||sessionStorage).setItem('gi_dexter_conversation',conversationId);}catch{}
   $('gameSelect').value='AUTOMATIC';syncContext();renderHistory();setText('dexterMode','Catálogo e fontes disponíveis · modelo generativo não verificado');$('brainInput').focus();
  };
  if($('forceResearch'))$('forceResearch').onclick=()=>{forceResearch=!forceResearch;$('forceResearch').setAttribute('aria-pressed',String(forceResearch));$('forceResearch').textContent=forceResearch?'Buscar fontes atualizadas: ativado':'Buscar fontes atualizadas';};
  $('gameSelect').onchange=syncContext;
  document.querySelectorAll('[data-prompt]').forEach(button=>button.onclick=()=>{$('brainInput').value=button.dataset.prompt;$('brainInput').focus();});
  $('brainOutput').addEventListener('click',event=>{const button=event.target.closest('[data-dexter-prompt]');if(button){$('brainInput').value=button.dataset.dexterPrompt;$('brainInput').focus();}});
  $('brainInput').value=params.get('prompt')||'';setText('dexterMode','Catálogo e fontes disponíveis · modelo generativo não verificado');renderHistory();busy(false);boot();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
})();
