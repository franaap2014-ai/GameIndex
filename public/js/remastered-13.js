/* Rebirth: one navigation controller. Does not intercept page links or grant permissions. */
(()=>{
'use strict';
if(window.GameIndexRemastered13)return;
const root=document.documentElement,$=id=>document.getElementById(id);
const paths={home:'M3 10 12 3l9 7v10H3Z M9 20v-7h6v7',games:'M4 3h6v18H4Z M14 3h6v18h-6Z',ai:'M12 3v4m0 10v4M3 12h4m10 0h4 M12 7l5 5-5 5-5-5Z',creator:'m12 3 9 6v6l-9 6-9-6V9Z M3 9l9 6 9-6 M12 15v6',social:'M15 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM5 21v-3a7 7 0 0 1 14 0v3',settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6'};
const icon=k=>`<svg class="rb-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]||paths.games}"/></svg>`;
const destinations=[['/','Lobby','home'],['/games.html','Biblioteca','games'],['/ai.html','Dexter','ai'],['/creator.html','Creator','creator'],['/social.html','Comunidade','social'],['/animation-path.html','Animation PATH','ai'],['/settings.html','Configurações','settings']];
const current=href=>href==='/'?['/','/index.html'].includes(location.pathname):location.pathname===href;
const reduced=()=>root.dataset.reducedMotion==='1'||['off','reduced'].includes(root.dataset.animations)||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let initialized=false,introTimer;
function command(){
 let dialog=$('rbCommand');
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='rbCommand';dialog.setAttribute('aria-labelledby','rbCommandTitle');
  dialog.innerHTML='<div class="rb-command-head"><h2 id="rbCommandTitle">Para onde vamos?</h2><button type="button" aria-label="Fechar pesquisa">×</button></div><form id="rbCommandForm"><label class="rb-sr" for="rbCommandQuery">Pesquisar jogos ou destinos</label><input id="rbCommandQuery" type="search" maxlength="180" autocomplete="off" placeholder="Jogo, universo ou destino"><div class="rb-command-links"></div><button id="rbSearchSubmit" class="button primary-button" type="submit">Pesquisar no catálogo ↗</button></form>';
  document.body.append(dialog);dialog.querySelector('.rb-command-head button').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  const input=$('rbCommandQuery'),links=dialog.querySelector('.rb-command-links');
  const paint=()=>{
   const q=input.value.trim().toLocaleLowerCase();links.replaceChildren();
   // Use only visible permitted destinations; admin capabilities come from the server.
   const candidates=[...destinations.map(([href,label])=>({href,label})),...[...document.querySelectorAll('#adminPanelMenu:not([hidden]) a[data-cap]:not([hidden])')].map(a=>({href:a.getAttribute('href'),label:a.textContent.trim()}))];
   for(const item of candidates.filter(x=>!q||x.label.toLocaleLowerCase().includes(q))){const a=document.createElement('a');a.href=item.href;a.textContent=item.label;const arrow=document.createElement('span');arrow.textContent='↗';a.append(arrow);links.append(a);}
  };
  input.addEventListener('input',paint);dialog.addEventListener('close',()=>{input.value='';});
  $('rbCommandForm').addEventListener('submit',e=>{e.preventDefault();const q=input.value.trim();if(q)location.href='/results.html?q='+encodeURIComponent(q);});
  dialog._refresh=paint;
 }
 dialog._refresh();if(!dialog.open)dialog.showModal();$('rbCommandQuery').focus();
}
function installNavigation(){
 const skip=document.createElement('a');skip.className='rb-skip';skip.href='#mainContent';skip.textContent='Pular para o conteúdo';const main=document.querySelector('main');if(main){if(!main.id)main.id='mainContent';skip.href='#'+main.id;main.tabIndex=-1;document.body.prepend(skip);}
 const rail=document.createElement('nav');rail.className='rb-rail';rail.setAttribute('aria-label','Destinos principais');
 rail.innerHTML=destinations.map(([href,label,key])=>`<a href="${href}" aria-label="${label}"${current(href)?' aria-current="page"':''}>${icon(key)}<span>${label}</span></a>`).join('');document.body.append(rail);
 const button=document.createElement('button');button.type='button';button.className='rb-search-trigger';button.setAttribute('aria-label','Pesquisar jogos e destinos');button.setAttribute('aria-haspopup','dialog');button.innerHTML=icon('search');button.addEventListener('click',command);document.querySelector('#siteHeader .header-nav')?.prepend(button);
 document.querySelectorAll('#sideDrawer a[href]').forEach(a=>{if(current(a.getAttribute('href')))a.setAttribute('aria-current','page');});
 document.querySelector('#sideDrawer .drawer-footer span:last-child')?.replaceChildren(document.createTextNode('GAME INDEX / REBIRTH'));
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();command();}});
}
function intro({force=false}={}){
 if(reduced()||document.querySelector('.gi-cinematic-overlay,.gi-theme-power-transition,.rb-intro'))return false;
 try{if(!force&&sessionStorage.getItem('gi_rebirth_seen')==='1')return false;sessionStorage.setItem('gi_rebirth_seen','1');}catch{}
 const el=document.createElement('section');el.className='rb-intro';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Apresentação GameIndex');
 el.innerHTML='<div class="rb-intro-center"><div class="rb-intro-orbit" aria-hidden="true"><svg viewBox="0 0 240 200"><path pathLength="1" d="M32 146C4 56 215 14 218 91C224 171 54 188 42 113C31 53 152 36 184 67" fill="none" stroke="currentColor"/></svg><b>GI</b></div><h2>GAME INDEX</h2><p>UM NOVO UNIVERSO COMEÇA AQUI.</p></div><div class="rb-intro-preview" aria-hidden="true"></div><button type="button">Entrar no universo ↗</button>';
 const previous=document.activeElement,inerted=[...document.body.children].filter(x=>!x.inert&&x.tagName!=='SCRIPT'&&x.tagName!=='STYLE');for(const n of inerted)n.inert=true;document.body.append(el);el.querySelector('button').focus();
 const controller=new AbortController();
 const finish=()=>{if(!el.isConnected)return;controller.abort();clearTimeout(introTimer);document.removeEventListener('keydown',keys);el.remove();for(const n of inerted)n.inert=false;previous?.focus?.();};
 const keys=e=>{if(e.key==='Escape'){e.preventDefault();finish();}else if(e.key==='Tab'){e.preventDefault();el.querySelector('button').focus();}};
 el.querySelector('button').addEventListener('click',finish,{once:true});document.addEventListener('keydown',keys);introTimer=setTimeout(finish,3200);
 const api=window.GameIndexCinematics;
 if(api?.preview){try{
  const preview=api.preview({identity:'INTRO',eventType:'IDENTITY',fallbackTitle:'GAME INDEX'},{host:el.querySelector('.rb-intro-preview'),motion:'system',signal:controller.signal});
  Promise.resolve(preview).then(()=>{if(el.isConnected)finish();},()=>{});
 }catch{}}
 return true;
}
function boot(){
 if(initialized||!$('siteHeader'))return;initialized=true;root.dataset.remaster='13';root.dataset.remasterIdentity='rebirth';
 installNavigation();document.querySelectorAll('[data-rebirth-intro]').forEach(b=>b.addEventListener('click',()=>intro({force:true})));
 // Entry playback is requested by the visitor; account welcome events keep their queue.
 // Avoid two competing automatic overlays during sign-in or preference restoration.
 window.dispatchEvent(new CustomEvent('gi13:ready',{detail:{version:'Rebirth'}}));
}
window.GameIndexRemastered13=Object.freeze({version:'rebirth1',boot,openCommand:command,playIntro:intro,reducedMotion:reduced});
window.addEventListener('gv:shell-ready',boot,{once:true});if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
