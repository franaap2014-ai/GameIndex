(()=>{
  if(window.__GI_CINEMATIC_0991_I1__)return;
  window.__GI_CINEMATIC_0991_I1__=true;
  window.__GI_CINEMATIC_0991_HF1__=true;

  const scenes=Object.freeze(Object.fromEntries(Object.entries({
    WELCOME:{chapter:'01 / CHEGADA',mark:'GI',title:'BEM-VINDO',subtitle:'Seu atlas de jogos',color:'#acecff',enter:370,hold:650,exit:170},
    PRO:{chapter:'02 / IDENTIDADE',mark:'P',title:'PRO',subtitle:'GameIndex Pro',color:'#84efab',enter:350,hold:550,exit:170},
    TESTER:{chapter:'03 / IDENTIDADE',mark:'T',title:'TESTER',subtitle:'Programa de testes',color:'#79baff',enter:330,hold:550,exit:170},
    DEV:{chapter:'04 / IDENTIDADE',mark:'D',title:'DEV',subtitle:'Área de desenvolvimento',color:'#ffa095',enter:330,hold:560,exit:170},
    CREATOR:{chapter:'05 / IDENTIDADE',mark:'C',title:'CREATOR',subtitle:'Área de criação',color:'#f7cc74',enter:430,hold:600,exit:190},
    THEME:{chapter:'06 / APARÊNCIA',mark:'◐',title:'TEMA',subtitle:'Aparência atualizada',color:'#c8afff',enter:300,hold:420,exit:150},
    GAME:{chapter:'07 / EXPLORAÇÃO',mark:'↗',title:'ENTRADA NO JOGO',subtitle:'Ficha do jogo',color:'#83ecde',enter:270,hold:350,exit:150},
    INTRO:{chapter:'00 / ABERTURA',mark:'GI',title:'GAME INDEX',subtitle:'Um novo universo começa aqui',color:'#acecff',enter:430,hold:880,exit:190}
  }).map(([key,scene])=>[key,Object.freeze(scene)])));
  const noMotion=()=>document.documentElement.dataset.animations==='off';
  const reduced=()=>noMotion()||window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||document.documentElement.dataset.reducedMotion==='1'||document.documentElement.dataset.animations==='reduced';
  const getScene=identity=>Object.hasOwn(scenes,identity)?scenes[identity]:scenes.WELCOME;
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const skipPaths=/\/(?:login|setup-admin|admin-recovery)(?:\.html)?$/i;
  let running=null,lastState={status:'IDLE',event:null,error:'',startedAt:'',completedAt:''};

  function ensureStyle(){
    if(document.querySelector('link[data-gi-cinematic-style]'))return;
    const link=document.createElement('link');
    link.rel='stylesheet';link.href='/css/cinematic-0991-hf1.css?v=animation-path1';link.dataset.giCinematicStyle='1';
    document.head.append(link);
  }

  function overlayFor(event,{preview=false,inline=false,still=false}={}){
    const identity=Object.hasOwn(scenes,event.identity)?event.identity:'WELCOME',scene=getScene(identity);
    const el=document.createElement('div');
    el.className='gi-cinematic-overlay';
    el.dataset.identity=identity;el.dataset.preview=preview?'1':'0';el.dataset.inline=inline?'1':'0';
    el.dataset.motion=still?'reduced':'full';el.dataset.tone=event.themeTone==='light'?'light':'dark';
    const title=(event.titleKey&&window.GV?.t?.(event.titleKey,event.fallbackTitle))||event.fallbackTitle||scene.title;
    el.innerHTML='<div class="gi-cinematic-dark" aria-hidden="true"></div><div class="gi-cinematic-stage" aria-hidden="true"><div class="gi-cinematic-motif"><i></i><i></i><i></i></div><header><span class="gi-cinematic-chapter"></span><span>GAME INDEX / PATH</span></header><div class="gi-cinematic-greeting"><div class="gi-cinematic-emblem"></div><strong class="gi-cinematic-title"></strong><span class="gi-cinematic-username"></span></div><footer><i></i><i></i><i></i></footer></div>';
    el.querySelector('.gi-cinematic-chapter').textContent=scene.chapter;
    el.querySelector('.gi-cinematic-emblem').textContent=scene.mark;
    el.querySelector('.gi-cinematic-title').textContent=title;
    el.querySelector('.gi-cinematic-username').textContent=identity==='WELCOME'&&event.username?'@'+event.username:event.label||scene.subtitle;
    if(preview&&!inline){
      el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Prévia: '+title);
      const close=document.createElement('button');close.type='button';close.className='gi-cinematic-close';close.textContent='Fechar prévia';el.append(close);
    }else el.setAttribute('aria-hidden','true');
    return el;
  }

  async function scenePlayback(event,{preview=false,host=null,motion='system',signal=null,onReveal=null,quiet=false}={}){
    if(signal?.aborted)return false;
    if(noMotion()&&motion!=='reduced'&&!preview){await onReveal?.();return true;}
    ensureStyle();
    const inline=Boolean(host),still=motion==='reduced'||reduced(),scene=getScene(event.identity);
    const el=overlayFor(event,{preview:preview&&!quiet,inline,still});
    const parent=host||document.body,previous=document.activeElement;
    el.dataset.quiet=quiet?'1':'0';
    const close=el.querySelector('button');
    const inerted=close?[...document.body.children].filter(n=>!n.inert&&!['SCRIPT','STYLE','LINK'].includes(n.tagName)):[];
    for(const node of inerted)node.inert=true;
    parent.append(el);
    if(!inline&&!quiet)document.documentElement.classList.add('gi-cinematic-playing');
    close?.focus();
    let stop;const ended=new Promise(resolve=>{stop=()=>resolve(false);});
    close?.addEventListener('click',stop);
    signal?.addEventListener('abort',stop,{once:true});
    const keys=e=>{if(e.key==='Escape'&&close){e.preventDefault();stop();}else if(e.key==='Tab'&&close){e.preventDefault();close.focus();}};
    if(close)document.addEventListener('keydown',keys);
    const hold=ms=>new Promise(resolve=>{
      const timer=setTimeout(()=>resolve(true),ms);
      ended.then(()=>{clearTimeout(timer);resolve(false);});
    });
    try{
      el.dataset.phase='enter';
      if(!await hold(still?80:scene.enter))return false;
      el.dataset.phase='hold';await onReveal?.();
      if(!await hold(still?160:scene.hold))return false;
      el.dataset.phase='exit';return await hold(still?80:scene.exit);
    }finally{
      stop();document.removeEventListener('keydown',keys);signal?.removeEventListener('abort',stop);
      el.remove();for(const node of inerted)node.inert=false;
      if(!document.querySelector('.gi-cinematic-overlay[data-inline="0"]:not([data-quiet="1"])'))document.documentElement.classList.remove('gi-cinematic-playing');
      if(close&&previous?.isConnected)previous.focus();
    }
  }
  async function start(event){return GV.api('/api/cinematics/'+encodeURIComponent(event.eventKey)+'/start',{method:'POST',headers:{'content-type':'application/json'},body:'{}',timeout:8000});}
  async function complete(event){return GV.api('/api/cinematics/'+encodeURIComponent(event.eventKey)+'/complete',{method:'POST',headers:{'content-type':'application/json'},body:'{}',timeout:8000});}

  async function choreography(event,options={}){
    const {preview=false}=options;
    lastState={status:preview?'PREVIEW':'PLAYING',event:{...event},error:'',startedAt:new Date().toISOString(),completedAt:''};
    try{
      if(!preview)await start(event);
      const done=await scenePlayback(event,options);
      if(!preview){
        const result=await complete(event);
        if(result?.theme){GV.applyTheme(result.theme);GV.applyBrand?.({...result.theme,staffRole:result.identity,plan:result.identity==='PRO'?'PRO':undefined});}
      }
      lastState={...lastState,status:done?'COMPLETE':'CANCELLED',completedAt:new Date().toISOString()};
      return done;
    }catch(error){
      lastState={...lastState,status:'ERROR',error:String(error?.message||error),completedAt:new Date().toISOString()};
      throw error;
    }
  }

  async function runInternal(){
    if(document.body?.dataset.page==='animation-path'||skipPaths.test(location.pathname)||!window.GV)return;
    let data;
    try{data=await GV.api('/api/cinematics/queue',{timeout:8000});}
    catch(error){console.warn('[GameIndex Cinematic] queue unavailable',error?.message||error);return;}
    if(!data?.authenticated||!Array.isArray(data.queue)||!data.queue.length)return;
    for(const event of data.queue){
      try{await choreography(event);await sleep(reduced()?60:100);}
      catch(error){console.warn('[GameIndex Cinematic]',event.eventKey,error?.message||error);break;}
    }
    try{const fresh=await GV.api('/api/auth/me');GV.auth=fresh;if(fresh?.theme)GV.applyTheme(fresh.theme);}catch{}
  }

  function run(){if(running)return running;running=runInternal().finally(()=>{running=null;});return running;}
  function preview(event,options={}){if(running)throw new Error('CINEMATIC_ALREADY_RUNNING');running=choreography(event,{...options,preview:true}).finally(()=>{running=null;});return running;}
  function playVisual(event,options={}){return scenePlayback(event,{...options,quiet:true});}
  function debugState(){return {...lastState,reducedMotion:reduced(),running:Boolean(running)};}
  window.GameIndexCinematics=Object.freeze({run,preview,playVisual,debugState,scenes});
  addEventListener('gv:shell-ready',()=>run(),{once:true});
  if(document.readyState==='loading')addEventListener('DOMContentLoaded',()=>queueMicrotask(run),{once:true});
  else queueMicrotask(run);
})();

