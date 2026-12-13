(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 async function api(url,body){
  const response=await fetch(url,{credentials:'same-origin',cache:'no-store',...(body?{
   method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)
  }:{})});
  const result=await response.json();
  if(!response.ok)throw Object.assign(new Error(result.erro||'Não foi possível concluir agora.'),{status:response.status});
  return result;
 }
 const add=(parent,tag,text)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;};
 function bindContribution(){
  const panel=$('dexterCorrection'),form=$('dexterCorrectionForm'),status=$('dexterCorrectionStatus');
  if(!panel||!form||!status)return;
  let opener;
  $('brainOutput').addEventListener('click',event=>{
   const button=event.target.closest('[data-dexter-correct]');
   if(!button)return;
   opener=button;
   if(panel.hidden){
    panel.hidden=false;
    const name=window.GV?.lang;
    if(['pt-BR','en-US','es-ES'].includes(name))form.elements.language.value=name;
   }
   form.elements.question.focus();
  });
  panel.querySelector('[data-correction-close]').addEventListener('click',()=>{panel.hidden=true;opener?.focus();});
  form.addEventListener('submit',async event=>{
   event.preventDefault();
   const submit=form.querySelector('[type="submit"]');
   if(submit.disabled)return;
   submit.disabled=true;status.textContent='Enviando…';
   try{
    await api('/api/dexter/corrections',Object.fromEntries(new FormData(form)));
    form.reset();status.textContent='Correção enviada. Ela só ficará pública se for aprovada.';
   }catch(error){
    status.textContent=error.message||'Não foi possível enviar agora.';
    if(error.status===401){
     add(status,'span',' ');
     const link=add(status,'a','Abrir login em outra aba');
     link.href='/login.html';link.target='_blank';link.rel='noopener noreferrer';
    }
   }finally{submit.disabled=false;}
  });
 }
 function bindReview(){
  const section=$('dexterCorrectionReview');
  if(!section)return;
  const filter=$('dexterCorrectionFilter'),queue=$('dexterCorrectionQueue'),status=$('dexterReviewStatus');
  const prev=$('dexterCorrectionPrev'),next=$('dexterCorrectionNext');
  let version=0,page=1;
  async function load(index=1,message=''){
   const seq=++version;page=index;
   queue.replaceChildren();prev.hidden=true;next.hidden=true;status.textContent='Carregando…';
   try{
    const params=new URLSearchParams({status:filter.value,page:String(page)});
    const data=await api('/api/admin/dexter/corrections?'+params);
    if(seq!==version)return;
    if(!data.entries.length&&page>1){await load(page-1,message);return;}
    prev.hidden=page<=1;next.hidden=!data.hasMore;
    status.textContent=message||(!data.entries.length?'Nenhuma correção nesta lista.':'Página '+page);
    for(const entry of data.entries){
     const card=add(queue,'article','');card.className='dexter-correction-item';
     add(card,'small',entry.game+' · '+entry.language);
     add(card,'h3',entry.question);
     add(card,'p',entry.answer);
     const link=add(card,'a',entry.sourceUrl);
     try{const source=new URL(entry.sourceUrl);if(source.protocol==='https:'&&!source.username&&!source.password)link.href=source.href;}catch{}
     link.target='_blank';link.rel='noopener noreferrer';
     const actions=add(card,'div','');actions.className='dexter-correction-actions';
     const choices=entry.status==='APPROVED'?[['withdraw','Retirar da publicação']]:[['approve','Aprovar e publicar'],['reject','Rejeitar']];
     for(const [action,label] of choices){
      const button=add(actions,'button',label);button.type='button';
      button.className='button '+(action==='approve'?'primary-button':'ghost-button');
      button.onclick=async()=>{
       for(const control of actions.querySelectorAll('button'))control.disabled=true;
       try{
        await api('/api/admin/dexter/corrections/'+encodeURIComponent(entry.id)+'/review',{action});
        await load(page,{approve:'Correção publicada.',reject:'Correção rejeitada.',withdraw:'Correção retirada.'}[action]);
       }catch(error){
        status.textContent=error.message||'Não foi possível salvar a revisão.';
        for(const control of actions.querySelectorAll('button'))control.disabled=false;
       }
      };
     }
    }
   }catch(error){if(seq===version)status.textContent=error.message||'Não foi possível abrir a fila.';}
  }
  section.addEventListener('toggle',()=>{if(section.open)load();else version++;});
  filter.addEventListener('change',()=>load());
  $('dexterCorrectionRefresh').onclick=()=>load(page);
  prev.onclick=()=>load(page-1);
  next.onclick=()=>load(page+1);
 }
 bindContribution();bindReview();
})();
