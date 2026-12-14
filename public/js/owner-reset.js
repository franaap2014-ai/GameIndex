(()=>{
 const form=document.getElementById('reset-form'),status=document.getElementById('reset-status');
 const password=document.getElementById('new-password'),confirm=document.getElementById('confirm-password');
 const button=document.getElementById('reset-submit');
 const code=document.getElementById('recovery-code');
 if(location.hash||location.search)history.replaceState(null,'',location.pathname);
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(button.disabled)return;
  const token=code.value.trim();
  if(!/^[A-Za-z0-9_-]{43}$/.test(token)){status.textContent='Confira o código de recuperação.';code.focus();return;}
  if(password.value!==confirm.value){status.textContent='As duas senhas precisam ser iguais.';confirm.focus();return;}
  button.disabled=true;
  status.textContent='Salvando a nova senha…';
  try{
   const response=await fetch('/api/auth/creator-password-reset',{method:'POST',credentials:'omit',cache:'no-store',
    headers:{'content-type':'application/json'},body:JSON.stringify({token,newPassword:password.value})});
   if(response.ok){
    const data=await response.json();
    form.reset();form.hidden=true;
    status.textContent=data.persistencePending?'Senha trocada. A sincronização ainda está pendente; aguarde antes de tentar entrar.':'Senha trocada. Agora você pode voltar ao login.';
    status.focus();
   }else{
    status.textContent=response.status===404?'Este código expirou, está incorreto ou a recuperação já foi usada.':response.status===429?'Aguarde alguns minutos antes de tentar novamente.':'Não foi possível salvar. Confira a senha e tente novamente.';
   }
  }catch{status.textContent='Sem resposta do GameIndex. Se o envio já tiver sido concluído, tente entrar com a nova senha.';}
  finally{button.disabled=false;}
 });
})();
