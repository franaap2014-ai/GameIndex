(()=>{
 'use strict';
 const scenes=[
  ['WELCOME','Boas-vindas','BEM-VINDO','GI','#8ce5e2','SINAL',2750,'M75 212 C172 212 134 94 263 94 S365 233 483 233 614 122 725 122','Um traço abre caminho até o emblema. A assinatura surge depois do primeiro sinal.'],
  ['PRO','Identidade Pro','PRO','P+','#8ae7a7','PULSO',2350,'M70 177 H209 L250 80 303 249 351 130 388 177 H730','O pulso verde concentra a atenção no centro e repousa na assinatura Pro.'],
  ['TESTER','Identidade Tester','TESTER','T','#83baff','VARREDURA',2550,'M81 98 H660 Q715 98 715 151 T663 204 H139 Q79 204 79 258 H645','A varredura azul conecta os pontos, como uma rotina de diagnóstico.'],
  ['DEV','Identidade Dev','DEV','D','#ff8f8b','CONECTORES',2500,'M86 255 H225 L306 185 H376 L467 101 H711','O caminho vermelho liga segmentos em ângulos, com a pausa marcando o encaixe.'],
  ['CREATOR','Identidade Creator','CREATOR','C','#f6c56d','ÓRBITA',2900,'M89 169 C90 62 548 44 677 136 C795 218 569 300 327 269 C121 247 147 137 395 151','O dourado percorre uma órbita ampla e fecha na assinatura de criação.'],
  ['THEME','Troca de tema','TEMA','◐','#cbaaff','PORTAL',2200,'M73 222 C246 303 279 59 406 152 S589 246 729 83','Uma curva divide as duas aparências. A prévia não altera seu tema real.'],
  ['GAME','Entrada em jogo','UNIVERSO','▶','#9ed5ff','PORTAL',2600,'M82 231 Q231 217 294 87 Q345 18 411 163 T721 218','A rota converge no emblema do universo antes de dar lugar ao conteúdo.'],
  ['INTRO','Apresentação Rebirth','GAME INDEX','GI','#ffc39a','ATLAS',2800,'M110 260 C203 48 593 51 667 182 C704 248 510 292 388 228 C309 182 359 116 458 107','Uma trilha de atlas percorre a identidade do GameIndex antes da assinatura final.'],
 ];
 const $=id=>document.getElementById(id),list=$('pathScenes'),stage=$('pathStage');
 if(!list||!stage)return;
 const os=window.matchMedia('(prefers-reduced-motion: reduce)'),lab=stage.closest('.path-lab'),seek=$('pathSeek'),play=$('pathPlay'),motion=$('pathReduced');
 const trace=$('pathTrace'),marker=$('pathMarker'),emblem=$('pathEmblem'),host=$('pathPerformance'),time=$('pathTime'),speed=$('pathSpeed');
 const points=Array.from({length:161},()=>null);
 const lifecycle={scene:0,value:480,playing:false,raf:0,last:0,immersive:false,previewController:null,localReduced:false};
 let displayedStamp='',displayedSample=-1;
 const forceReduced=()=>os.matches||document.documentElement.dataset.reducedMotion==='1'||['reduced','off'].includes(document.documentElement.dataset.animations);
 const reduced=()=>forceReduced()||lifecycle.localReduced;
 function updateMotion(){
  const active=reduced();
  if(lab.dataset.reduced!==String(active)){
   pause();
   if(active&&!lifecycle.previewReduced)lifecycle.previewController?.abort();
  }
  motion.disabled=forceReduced();motion.checked=active;lab.dataset.reduced=String(active);draw(lifecycle.value);
 }
 function format(time){return (time/1000).toFixed(1).replace('.',',')+' s';}
 function draw(value){
  const progress=Math.min(1,Math.max(0,value/1000));
  lifecycle.value=Math.round(progress*1000);
  if(Number(seek.value)!==lifecycle.value)seek.value=String(lifecycle.value);
  const duration=scenes[lifecycle.scene][6],stamp=format(progress*duration)+' / '+format(duration);
  if(displayedStamp!==stamp){displayedStamp=stamp;time.textContent=stamp;}
  const quiet=reduced(),visual=quiet?1:progress,sample=Math.round(visual*160),point=points[sample];
  if(point&&sample!==displayedSample){
   displayedSample=sample;
   marker.setAttribute('transform','translate('+point.x.toFixed(1)+' '+point.y.toFixed(1)+')');
  }
  emblem.style.opacity=(.42+.58*visual).toFixed(3);
  emblem.style.transform=quiet?'none':'scale('+(.87+.13*Math.min(1,visual*1.5)).toFixed(3)+')';
 }
 function syncPlay(){
  play.textContent=lifecycle.playing?'Pausar':'Reproduzir';
  $('pathStageMode').textContent=lifecycle.immersive?'CINEMÁTICA':lifecycle.playing?'EM EXECUÇÃO':'EM PAUSA';
 }
 function pause(){
  lifecycle.playing=false;lifecycle.last=0;
  if(lifecycle.raf)cancelAnimationFrame(lifecycle.raf);
  lifecycle.raf=0;syncPlay();
 }
 function tick(now){
  if(!lifecycle.playing)return;
  let next=Number(seek.value);
  if(lifecycle.last)next=lifecycle.progress+Math.min(now-lifecycle.last,80)*Number(speed.value)/scenes[lifecycle.scene][6]*1000;
  lifecycle.progress=next;lifecycle.last=now;draw(next);
  if(next>=1000){pause();$('pathStatus').textContent='Cena concluída.';return;}
  lifecycle.raf=requestAnimationFrame(tick);
 }
 function pick(index,announce=true){
  if(lifecycle.immersive||!scenes[index])return;
  pause();lifecycle.scene=index;
  const [identity,label,title,mark,color,tag,,path,description]=scenes[index];
  stage.style.setProperty('--scene',color);
  $('pathNumber').textContent='CENA '+String(index+1).padStart(2,'0')+' / '+String(scenes.length).padStart(2,'0');
  $('pathCurrent').textContent=label;$('pathMark').textContent=mark;$('pathSceneName').textContent=title;
  $('pathSceneTag').textContent=tag+' / '+String(index+1).padStart(2,'0');$('pathDescription').textContent=description;
  displayedSample=-1;trace.setAttribute('d',path);
  const length=trace.getTotalLength();
  for(let i=0;i<points.length;i++)points[i]=trace.getPointAtLength(length*i/(points.length-1));
  for(const button of list.children)button.setAttribute('aria-pressed',String(Number(button.dataset.pathIndex)===index));
  draw(480);
  if(!reduced()&&emblem.animate)emblem.animate([{opacity:.28},{opacity:Number(emblem.style.opacity)}],{duration:185,easing:'ease-out'});
  $('pathStatus').textContent=announce?label+' selecionada.':'';
 }
 scenes.forEach((scene,index)=>{
  const button=document.createElement('button');button.type='button';button.className='path-scene';
  button.dataset.pathIndex=String(index);button.style.setProperty('--scene',scene[4]);
  const n=document.createElement('small'),label=document.createElement('span'),light=document.createElement('i');
  n.textContent=String(index+1).padStart(2,'0');n.setAttribute('aria-hidden','true');label.textContent=scene[1];light.setAttribute('aria-hidden','true');
  button.append(n,label,light);button.onclick=()=>pick(index);list.appendChild(button);
 });
 list.addEventListener('keydown',e=>{
  const i=Number(e.target.dataset.pathIndex);
  if(!Number.isInteger(i)||!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  const j=e.key==='Home'?0:e.key==='End'?scenes.length-1:(i+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1)+scenes.length)%scenes.length;
  list.children[j].focus();pick(j);
 });
 play.onclick=()=>{
  if(lifecycle.immersive)return;
  if(lifecycle.playing){pause();return;}
  if(lifecycle.value>=1000)draw(0);
  lifecycle.progress=lifecycle.value;lifecycle.playing=true;syncPlay();
  $('pathStatus').textContent='';
  lifecycle.raf=requestAnimationFrame(tick);
 };
 seek.oninput=()=>{pause();draw(Number(seek.value));};
 $('pathReset').onclick=()=>{pause();draw(0);$('pathStatus').textContent='Linha do tempo no início.';};
 motion.onchange=()=>{lifecycle.localReduced=motion.checked;updateMotion();$('pathStatus').textContent=reduced()?'Movimento reduzido ativo.':'Movimento completo ativo.';};
 os.addEventListener?.('change',updateMotion);
 new MutationObserver(updateMotion).observe(document.documentElement,{attributes:true,attributeFilter:['data-reduced-motion','data-animations']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
 window.addEventListener('pagehide',()=>{pause();lifecycle.previewController?.abort();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&lifecycle.previewController){e.preventDefault();lifecycle.previewController.abort();}});
 const immersive=$('pathImmersive');
 immersive.onclick=async()=>{
  if(lifecycle.immersive){lifecycle.previewController?.abort();return;}
  const api=window.GameIndexCinematics;
  if(!api?.preview){$('pathStatus').textContent='Prévia indisponível. Recarregue a página.';return;}
  pause();
  lifecycle.immersive=true;lifecycle.previewReduced=reduced();syncPlay();
  const controller=new AbortController();lifecycle.previewController=controller;immersive.textContent='Encerrar prévia';
  for(const control of [play,seek,$('pathReset'),...list.children])control.disabled=true;
  const [identity,,title]=scenes[lifecycle.scene];
  try{
   await api.preview({identity,eventType:identity==='WELCOME'?'WELCOME':'IDENTITY',fallbackTitle:title,
    titleKey:'',username:identity==='WELCOME'?'viajante':undefined,themeTone:'light'}, {host,motion:lifecycle.previewReduced?'reduced':'system',signal:controller.signal});
   $('pathStatus').textContent=controller.signal.aborted?'Prévia encerrada.':'Cinemática concluída.';
  }catch{$('pathStatus').textContent='Não foi possível reproduzir a cinemática.';}
  finally{
   lifecycle.immersive=false;lifecycle.previewController=null;immersive.textContent='Ver cinemática ↗';syncPlay();
   for(const control of [play,seek,$('pathReset'),...list.children])control.disabled=false;
  }
 };
 pick(0,false);updateMotion();
})();
