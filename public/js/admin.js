const $=id=>document.getElementById(id),esc=v=>GV.safe(v??"");let adminMe=null,selectedUser=null,searchTimer=null;
function msg(t,type=""){const e=$("adminMessage");e.textContent=t||"";e.className=`form-message ${type}`;}
function stat(label,value,detail=""){return `<article><strong>${esc(value)}</strong><span>${esc(label)}</span>${detail?`<small>${esc(detail)}</small>`:""}</article>`;}
const adminSections=new Set(['overview','users','content','social','system','cinematics','connections','bugs','advanced']);
const initialSection=()=>{const requested=location.hash.slice(1);return adminSections.has(requested)?requested:'overview';};
function go(section,{collapseMore=false}={}){
  if(!adminMe||!adminSections.has(section))return;
  const more=$('adminMore');let extraLabel='';
  document.querySelectorAll('[data-admin-section]').forEach(button=>{
    const active=button.dataset.adminSection===section;
    button.classList.toggle('active',active);
    if(active){
      button.setAttribute('aria-current','page');
      if(more.contains(button))extraLabel=button.textContent.trim();
    }else button.removeAttribute('aria-current');
  });
  $('adminMoreCurrent').textContent=extraLabel?' · '+extraLabel:'';
  if(collapseMore&&more.open){
    const focusedInside=more.contains(document.activeElement);
    more.open=false;
    if(focusedInside)more.querySelector('summary').focus();
  }
  document.querySelectorAll('[data-admin-panel]').forEach(panel=>panel.hidden=panel.dataset.adminPanel!==section);
  if(location.hash!=='#'+section)history.replaceState(null,'','#'+section);
  if(section==='users'&&!$('adminUsers').children.length)searchUsers($('adminUserSearch').value).catch(e=>msg(e.message,'error'));
  if(section==='social')loadSocial();
  if(section==='system'){loadStorage();loadAuthority();}
  if(section==='cinematics')loadCinematics();
  if(section==='connections')loadConnections();
  if(section==='bugs')loadBugs();
  if(section==='advanced')loadTechnical();
}
function userRow(u){return `<button class="admin-row gi099i5-user-row" data-user-id="${esc(u.id)}"><div><strong>${esc(u.displayName||u.username||'Usuário')}</strong><small>@${esc(u.username||'—')} · ${esc(u.staffRole||'NONE')}</small></div><span class="admin-safety-note">${esc(u.accountStatus||'ACTIVE')}</span></button>`;}
async function loadOverview(){const d=await GV.api('/api/admin/i5/overview');const s=d.summary||{};$('adminStats').innerHTML=stat('Usuários',s.users||0)+stat('Jogos',s.games||0)+stat('Experiências',s.experiences||0)+stat('Bugs abertos',s.openBugs||0)+stat('Reverificação',s.needsReverify||0)+stat('Social sinalizado',s.flaggedPosts||0);$('adminOverviewCards').innerHTML=`<article class="admin-status-card ok"><strong>Beta 0.992</strong><p>Versão pública consistente.</p></article><article class="admin-status-card ${s.needsReverify?'warn':'ok'}"><strong>Regression Center</strong><p>${s.needsReverify||0} bug(s) antigo(s) precisam de reverificação.</p></article><article class="admin-status-card ${s.flaggedPosts?'warn':'ok'}"><strong>Social</strong><p>${s.flaggedPosts||0} publicação(ões) sinalizada(s).</p></article>`;}
async function searchUsers(q=''){const d=await GV.api(`/api/creator-control/users?q=${encodeURIComponent(q)}&limit=30`);$('adminUsers').innerHTML=d.entries?.length?d.entries.map(userRow).join(''):'<div class="empty-state">Nenhum usuário encontrado.</div>';document.querySelectorAll('[data-user-id]').forEach(b=>b.onclick=()=>openUser(b.dataset.userId));}
async function openUser(id){const d=await GV.api(`/api/creator-control/users/${encodeURIComponent(id)}`),u=d.user;selectedUser=u;$('adminUserDetail').hidden=false;$('adminUserDetail').innerHTML=`<div class="section-title-row"><div><p class="section-eyebrow">PERFIL ADMINISTRATIVO</p><h2>${esc(u.displayName||u.username||'Usuário')}</h2><p>@${esc(u.username||'—')} · ID ${esc(u.id)}</p></div><span class="admin-safety-note">${esc(u.accountStatus||'ACTIVE')}</span></div><div class="gi099i5-role-card"><div><span>Cargo atual</span><strong>${esc(u.staffRole||'NONE')}</strong></div><label>Novo cargo<select id="adminRoleSelect"><option value="NONE" ${u.staffRole==='NONE'?'selected':''}>Usuário</option><option value="TESTER" ${u.staffRole==='TESTER'?'selected':''}>Tester</option><option value="DEV" ${u.staffRole==='DEV'?'selected':''}>Developer</option>${u.staffRole==='CREATOR'?'<option value="CREATOR" selected disabled>Creator</option>':''}</select></label><label>Motivo<input id="adminRoleReason" value="Atualização de cargo pelo Admin Control Center 2.0" maxlength="500"></label><button id="adminRoleSave" class="button primary-button" ${u.staffRole==='CREATOR'?'disabled':''}>Alterar cargo</button></div><div class="admin-layout"><div><h3>Permissões</h3><p class="admin-muted-line">${(u.capabilities||[]).map(esc).join(' · ')||'Nenhuma capability de staff.'}</p></div><div><h3>Plano</h3><p>${esc(u.plan||'FREE')}</p></div></div><details><summary>Histórico administrativo</summary><div class="admin-list">${(d.audit||[]).map(a=>`<div class="admin-row"><div><strong>${esc(a.eventType)}</strong><small>${esc(a.previousStaffRole)} → ${esc(a.nextStaffRole)} · ${esc(a.reason)}</small></div></div>`).join('')||'<p>Sem alterações registradas.</p>'}</div></details>`;$('adminRoleSave')?.addEventListener('click',saveRole);}
async function saveRole(){if(!selectedUser)return;const role=$('adminRoleSelect').value,reason=$('adminRoleReason').value.trim();if(reason.length<3)return msg('Informe um motivo para a alteração.','error');try{await GV.api(`/api/creator-control/users/${encodeURIComponent(selectedUser.id)}/staff-role`,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({role,expectedRole:selectedUser.staffRole,expectedRevision:selectedUser.accessRevision,reason})});msg('Cargo atualizado e registrado na auditoria.','good');await openUser(selectedUser.id);await searchUsers($('adminUserSearch').value);}catch(e){msg(e.message,'error');}}
async function globalSearch(){const q=$('adminGlobalSearch').value.trim();if(!q){$('adminSearchResults').hidden=true;return;}const d=await GV.api(`/api/admin/i5/search?q=${encodeURIComponent(q)}`),box=$('adminSearchResults');if($('adminGlobalSearch').value.trim()!==q)return;box.hidden=false;box.innerHTML=d.entries?.length?d.entries.map(r=>`<a href="${esc(r.href||'#')}" class="admin-row"><div><strong>${esc(r.label)}</strong><small>${esc(r.type)} · ${esc(r.subtitle||'')}</small></div></a>`).join(''):'<div class="empty-state">Nada encontrado.</div>';}
async function loadSocial(){try{const d=await GV.api('/api/admin/i5/social/moderation'),s=d.summary||{};$('adminSocialSummary').innerHTML=Object.entries(s).map(([k,v])=>stat(k.replaceAll('_',' '),v)).join('')||stat('Status','Sem sinalizações');}catch(e){$('adminSocialSummary').innerHTML=stat('Moderação','Acesso restrito',e.message);}}
async function loadConnections(){
  const box=$('adminConnectionsList');if(!box)return;
  try{
    const d=await GV.api('/api/admin-connections'),entries=d.entries||[];
    box.innerHTML=entries.length?entries.map(c=>`<article class="admin-card" data-admin-connection="${esc(c.userId)}">
      <div class="section-title-row"><div><strong>${esc(c.displayName||c.username||c.email||'Usuário')}</strong><small>${c.username?'@'+esc(c.username)+' · ':''}${esc(c.email||'')} · ${esc(c.role)} / ${esc(c.status)}</small></div><span class="admin-safety-note">${c.active?'ACTIVE':esc(c.status)}</span></div>
      <div class="gi099i5-role-card">
        <label>Cargo<select data-connection-role><option value="CREATOR" ${c.role==='CREATOR'?'selected':''}>Creator</option><option value="DEV" ${c.role==='DEV'?'selected':''}>Developer</option></select></label>
        <label>Status<select data-connection-status><option value="ACTIVE" ${c.status==='ACTIVE'?'selected':''}>Active</option><option value="INACTIVE" ${c.status==='INACTIVE'?'selected':''}>Inactive</option><option value="REVOKED" ${c.status==='REVOKED'?'selected':''}>Revoked</option></select></label>
        <label>Motivo<input data-connection-reason maxlength="240" value="Atualização pelo Admin Control Center HF2"></label>
        <label>Senha atual<input data-connection-password type="password" autocomplete="current-password" placeholder="Confirme sua senha"></label>
        <button class="button primary-button" data-save-connection="${esc(c.userId)}">Salvar conexão</button>
      </div>
    </article>`).join(''):'<div class="empty-state">Nenhuma Admin Connection registrada.</div>';
    box.querySelectorAll('[data-save-connection]').forEach(button=>button.onclick=()=>saveConnection(button.dataset.saveConnection));
  }catch(e){box.innerHTML=`<div class="empty-state"><strong>Conexões indisponíveis.</strong><p>${esc(e.message)}</p></div>`;}
}
async function saveConnection(userId){
  const card=document.querySelector(`[data-admin-connection="${CSS.escape(userId)}"]`);if(!card)return;
  const role=card.querySelector('[data-connection-role]')?.value,status=card.querySelector('[data-connection-status]')?.value,
    reason=card.querySelector('[data-connection-reason]')?.value.trim(),currentPassword=card.querySelector('[data-connection-password]')?.value||'';
  if(!currentPassword)return msg('Confirme sua senha atual para alterar uma conexão administrativa.','error');
  if(!reason||reason.length<3)return msg('Informe o motivo da alteração.','error');
  try{
    await GV.api('/api/admin-connections/'+encodeURIComponent(userId),{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({role,status,reason,currentPassword})});
    const passwordInput=card.querySelector('[data-connection-password]');if(passwordInput)passwordInput.value='';
    msg('Admin Connection atualizada e sincronizada com o cargo.','good');await Promise.all([loadConnections(),loadAuthority()]);
  }catch(e){msg(e.message,'error');}
}
async function loadBugs(){try{const d=await GV.api('/api/admin/i5/bugs?limit=200'),rows=d.entries||[],need=rows.filter(x=>x.relevance?.state==='NEEDS_REVERIFICATION').length,critical=rows.filter(x=>x.severity==='CRITICAL'&&!['VERIFIED','WONT_FIX','DUPLICATE'].includes(x.status)).length;$('adminBugSummary').innerHTML=stat('Abertos',rows.filter(x=>!['VERIFIED','WONT_FIX','DUPLICATE'].includes(x.status)).length)+stat('Críticos',critical)+stat('Precisam reverificação',need)+stat('Regressões',d.regression?.latest?.status||'—');}catch(e){$('adminBugSummary').innerHTML=stat('Bugs','Acesso restrito',e.message);}}
async function loadTechnical(){try{const d=await GV.api('/api/admin/i6/release');$('adminTechnicalRelease').textContent=`Internal release ${d.internalRelease} · schema ${d.schema} · ${d.architecture}`;}catch(e){$('adminTechnicalRelease').textContent=e.message;}}
async function loadAuthority(){const box=$('adminAuthorityHealth');if(!box)return;try{const d=await GV.api('/api/admin/i1/authority'),a=d.authority||{},connection=a.adminConnection||null,active=connection?.active===true&&!a.suspended;box.innerHTML=`<strong data-safe="${active}">${esc(a.staffRole||'NONE')} · ${active?'ACTIVE':'CHECK REQUIRED'}</strong><span>Admin Connection: ${esc(connection?connection.role+' · '+connection.status:'MISSING')}</span><span>Capabilities: ${Number(a.capabilityCount||0)}/${Number(a.capabilityTotal||0)}</span><span>Primary Creator: ${a.primaryCreator?'Yes':'No'}</span><small>${a.suspended?'A autoridade está suspensa por uma conexão administrativa ausente/inativa.':'Identidade e autorização estão sincronizadas.'}</small>`;}catch(e){box.innerHTML=`<strong data-safe="false">Authority check failed</strong><small>${esc(e.message)}</small>`;}}
async function loadStorage(){const box=$('adminStorageHealth');if(!box)return;try{const d=await GV.api('/api/admin/i1/storage'),s=d.storage||{},safe=d.safety?.safe===true,remote=s.remote||{},provider=s.provider||d.safety?.provider||'LOCAL_SQLITE';const sync=remote.lastSyncAt?new Date(remote.lastSyncAt).toLocaleString():'aguardando primeiro snapshot';const restore=remote.restore?.restored?'restaurado do Neon':'bootstrap/local';box.innerHTML=`<strong data-safe="${safe}">${safe?'Persistent / Safe':'Unsafe / Ephemeral'}</strong><span>Provider: ${esc(provider)}</span><span>Origin: ${esc(s.origin||'—')}</span><span>Database: ${esc(s.status||'—')} · read ${s.read?'OK':'FAIL'} · write ${s.write?'OK':'FAIL'}</span>${remote.configured?`<span>Neon: ${esc(remote.host||'configured')} · ${esc(restore)} · sync ${esc(sync)}</span>`:''}<small>${safe?'Dados críticos têm persistência durável configurada.':'No Render Free configure DATABASE_URL do Neon antes de iniciar.'}</small>`;}catch(e){box.innerHTML=`<strong data-safe="false">Storage check failed</strong><small>${esc(e.message)}</small>`;}}
function cinematicButton(def){return `<article class="admin-status-card"><strong>${esc(def.identity||def.key)}</strong><small>${esc(def.eventKey)}</small><div class="b95-actions"><button class="button primary-button" data-cine-preview="${esc(def.key)}">Preview</button></div></article>`;}
async function loadCinematics(){const summary=$('adminCinematicSummary'),actions=$('adminCinematicActions'),events=$('adminCinematicEvents');if(!summary||!actions||!events)return;try{const d=await GV.api('/api/admin/i1/cinematics');window.__GI_ADMIN_CINEMATICS__=d;summary.innerHTML=stat('Primary identity',d.identity||'FREE')+stat('Queue',d.queue?.length||0)+stat('Completed',(d.events||[]).filter(x=>x.status==='COMPLETED').length)+stat('Pending',(d.events||[]).filter(x=>!['COMPLETED','SKIPPED'].includes(x.status)).length);actions.innerHTML=(d.catalog||[]).map(cinematicButton).join('');events.innerHTML=(d.events||[]).map(ev=>`<div class="gi-i1-cinematic-event"><div><strong>${esc(ev.identity||ev.eventType)}</strong><small>${esc(ev.eventKey)} · ${esc(ev.status)}</small></div><button class="button ghost-button" data-cine-reset="${esc(ev.eventKey)}">Reset eligibility</button></div>`).join('')||'<div class="empty-state">Nenhum evento persistido ainda.</div>';actions.querySelectorAll('[data-cine-preview]').forEach(button=>button.onclick=()=>previewCinematic(button.dataset.cinePreview));events.querySelectorAll('[data-cine-reset]').forEach(button=>button.onclick=()=>resetCinematic(button.dataset.cineReset));}catch(e){actions.innerHTML=`<div class="empty-state"><strong>Cinematics indisponível.</strong><p>${esc(e.message)}</p></div>`;}}
async function previewCinematic(key){const d=window.__GI_ADMIN_CINEMATICS__,def=(d?.catalog||[]).find(x=>x.key===key);if(!def)return msg('Cinematic não encontrada.','error');try{await window.GameIndexCinematics?.preview?.(def);msg(`Preview ${def.identity||key} concluído sem alterar o histórico.`,'good');}catch(e){msg(e.message,'error');}}
async function resetCinematic(eventKey){if(!confirm(`Resetar a elegibilidade de ${eventKey} para sua conta? Esta ação é persistente.`))return;try{await GV.api('/api/admin/i1/cinematics/'+encodeURIComponent(eventKey)+'/reset',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({reason:'Admin Cinematics Center manual reset'})});msg('Elegibilidade resetada e ação auditada.','good');await loadCinematics();}catch(e){msg(e.message,'error');}}
async function previewThemeCinematic(){const from=$('cinematicThemeFrom')?.value||'FREE_DARK',to=$('cinematicThemeTo')?.value||'FREE_LIGHT';if(from===to)return msg('Escolha temas diferentes para a simulação.','error');const original=GV.auth?.theme||{selectedTheme:localStorage.getItem('gv_theme')||'FREE_DARK',tier:localStorage.getItem('gv_tier')||'FREE'};const base={...(GV.auth?.theme||{}),tier:GV.auth?.user?.tier||original.tier||'FREE'};try{GV.applyTheme({...base,selectedTheme:from});await new Promise(r=>setTimeout(r,100));await GV.transitionTheme({...base,selectedTheme:to},{preview:true});await new Promise(r=>setTimeout(r,300));GV.applyTheme(original);msg(`Preview ${from} → ${to} concluído; preferência persistente não foi alterada.`,'good');}catch(e){GV.applyTheme(original);msg(e.message,'error');}}

async function load(){
  const gate=$('adminGate'),panel=$('adminPanel');
  try{
    const me=await GV.api('/api/admin/me');
    adminMe=me.user;
    gate.hidden=true;
    panel.hidden=false;
    $('adminWelcome').textContent='Sessão administrativa · '+(me.user.username?'@'+me.user.username:(me.user.displayName||''));
  }catch(e){
    gate.outerHTML=`<div class="empty-state"><strong>Acesso administrativo necessário.</strong><p>${esc(e.message)}</p></div>`;
    panel.hidden=true;
    return;
  }
  go(initialSection());
  loadOverview().catch(e=>msg(e.message,'error'));
}
document.addEventListener('click',event=>{
  const section=event.target.closest('[data-admin-section],[data-admin-go]');
  if(section)go(section.dataset.adminSection||section.dataset.adminGo,{collapseMore:true});
});
window.addEventListener('hashchange',()=>go(initialSection(),{collapseMore:true}));
document.addEventListener('DOMContentLoaded',()=>{$('refreshAdmin').onclick=()=>loadOverview().catch(e=>msg(e.message,'error'));$('adminUserSearchButton').onclick=()=>searchUsers($('adminUserSearch').value).catch(e=>msg(e.message,'error'));$('adminUserSearch').addEventListener('keydown',e=>{if(e.key==='Enter')searchUsers(e.target.value).catch(x=>msg(x.message,'error'));});$('adminGlobalSearch').addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>globalSearch().catch(e=>msg(e.message,'error')),180);});$('refreshModeration').onclick=()=>loadSocial();$('refreshCinematics')?.addEventListener('click',()=>loadCinematics());$('refreshAdminConnections')?.addEventListener('click',()=>loadConnections());$('previewThemeCinematic')?.addEventListener('click',()=>previewThemeCinematic());load();});
