(()=>{
 const form=document.getElementById('reset-form'),status=document.getElementById('reset-status');
 const password=document.getElementById('new-password'),confirm=document.getElementById('confirm-password');
 const button=document.getElementById('reset-submit');
 let token=new URLSearchParams(location.hash.slice(1)).get('t');
 if(location.hash||location.search)history.replaceState(null,'',location.pathname);
 if(!/^[A-Za-z0-9_-]{43}$/.test(token||'')){
  status.textContent='Abra o link completo recebido para redefinir a senha.';
  return;
 }
 form.hidden=false;
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(button.disabled||!token)return;
  if(password.value!==confirm.value){status.textContent='As duas senhas precisam ser iguais.';confirm.focus();return;}
  button.disabled=true;
  status.textContent='Salvando a nova senha…';
  try{
   const response=await fetch('/api/auth/owner-password-reset',{method:'POST',credentials:'omit',cache:'no-store',
    headers:{'content-type':'application/json'},body:JSON.stringify({token,newPassword:password.value})});
   if(response.ok){
    const data=await response.json();
    token=null;form.reset();form.hidden=true;
    status.textContent=data.persistencePending?'Senha trocada. A sincronização ainda está pendente; aguarde antes de tentar entrar.':'Senha trocada. Agora você pode voltar ao login.';
    status.focus();
   }else{
    status.textContent=response.status===404?'Este link expirou, está incorreto ou já foi usado.':response.status===429?'Aguarde alguns minutos antes de tentar novamente.':'Não foi possível salvar. Confira a senha e tente novamente.';
   }
  }catch{status.textContent='Sem resposta do GameIndex. Se o envio já tiver sido concluído, tente entrar com a nova senha.';}
  finally{button.disabled=false;}
 });
})();
