function esc(v=''){return GV.safe(v);}
function initials(name=''){return name.split(/\s+/).filter(Boolean).map(x=>x[0]).slice(0,2).join('').toUpperCase()||'GI';}
function card(game){return `<a class="game-card" href="/game.html?slug=${encodeURIComponent(game.slug)}" data-reco-game="${esc(game.id||'')}" data-game-slug="${esc(game.slug)}"><div class="game-card-visual">${GV.imageMarkup(game.visual?.cover,{alt:`Capa de ${game.nome}`,fallback:initials(game.nome),presentation:game.visual?.presentation})}</div><div class="game-card-body"><p>${esc(game.franquia||game.generos?.[0]||'GAMEINDEX')}</p><h3>${esc(game.nome)}</h3><span>${esc((game.generos||[]).slice(0,2).join(' · '))}</span></div></a>`;}
async function loadHome(){
 const grid=document.getElementById('gamesGrid');if(!grid)return;
 try{
  const data=await GV.api('/api/discovery/home?limit=8'),entries=data.entries||[],personalized=data.mode!=='TOP_COMMUNITY'&&data.mode==='PERSONALIZED';
  document.getElementById('recommendationTitle').textContent=personalized?'Recomendados para você':'Explore o catálogo';
  document.getElementById('recommendationSupport').textContent=personalized?'Com base nos seus jogos seguidos e na atividade do GameIndex.':'Uma seleção do catálogo para começar a explorar. Use os filtros para encontrar seu próximo jogo.';
  document.getElementById('recommendationMode').textContent=personalized?'SUAS PREFERÊNCIAS':'DESCOBERTA';
  grid.innerHTML=entries.length?entries.map(card).join(''):'<p class="empty-state">Nenhum jogo disponível no momento.</p>';
  const featured=entries[0],hero=document.getElementById('homeFeatured');if(hero&&featured){hero.href='/game.html?slug='+encodeURIComponent(featured.slug);hero.innerHTML=`<small>UM UNIVERSO PARA EXPLORAR</small><strong>${esc(featured.nome)}</strong><span>Conhecer o jogo ↗</span>${featured.visual?.cover?GV.imageMarkup(featured.visual.cover,{alt:`Capa de ${featured.nome}`,loading:'eager',presentation:featured.visual?.presentation}):''}`;}
  grid.querySelectorAll('[data-reco-game]').forEach(a=>a.addEventListener('click',()=>{if(a.dataset.recoGame)fetch('/api/discovery/event',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({gameId:a.dataset.recoGame,eventType:'RECOMMENDATION_CLICK'}),keepalive:true}).catch(()=>{});}));
 }catch(error){grid.innerHTML=`<div class="empty-state"><p>${esc(error.message)}</p><button id="homeRetry" class="tiny-button" type="button">Tentar novamente</button></div>`;document.getElementById('homeRetry')?.addEventListener('click',loadHome,{once:true});}
 finally{grid.setAttribute('aria-busy','false');}
}
async function loadStats(){try{const s=await GV.api('/api/stats');for(const [id,key] of [['statGames','games'],['statKnowledge','knowledge'],['statImages','images'],['statPages','pages']]){const el=document.getElementById(id);if(el)el.textContent=s[key]??'—';}}catch{}}
let favoritesLoaded=false;
async function loadFavorites(){if(favoritesLoaded||!GV.auth?.authenticated)return;favoritesLoaded=true;const target=document.getElementById('homeFavorites');if(!target)return;try{const data=await GV.api('/api/profile/favorites?limit=6');target.replaceChildren();if(!data.entries?.length){target.innerHTML='<p>Seus favoritos começam com uma descoberta.</p><a href="/games.html">Explorar jogos ↗</a>';return;}for(const g of data.entries){const a=document.createElement('a');a.href='/game.html?slug='+encodeURIComponent(g.slug);a.textContent=g.name||g.nome||g.slug;target.append(a);}}catch{target.innerHTML='<p>Não foi possível carregar seus favoritos.</p><a href="/profile.html">Abrir perfil ↗</a>';}}
window.addEventListener('gv:shell-ready',loadFavorites,{once:true});
window.addEventListener('DOMContentLoaded',()=>{document.getElementById('homeSearchForm')?.addEventListener('submit',e=>{e.preventDefault();const q=document.getElementById('homeSearch').value.trim();if(q)location.href='/results.html?q='+encodeURIComponent(q);});loadHome();loadStats();loadFavorites();});
