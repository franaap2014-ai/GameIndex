export const norm=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const groups={
 adventure:['adventure','aventura'],action:['action','acao','accion'],rpg:['rpg','role playing'],simulation:['simulation','simulacao','simulacion'],survival:['survival','sobrevivencia','supervivencia'],strategy:['strategy','estrategia'],sandbox:['sandbox'],horror:['horror','terror'],racing:['racing','corrida','carreras'],sports:['sports','esporte','esportes','deporte'],puzzle:['puzzle','quebra cabeca'],building:['building','construcao'],platformer:['platformer','plataforma'],
 shield:['shield','shields','escudo','escudos'],block:['block','blocking','bloquear','bloqueio','defender','defesa'],craft:['craft','crafting','recipe','receita','fabricar','criar'],combat:['combat','combate'],creeper:['creeper','creepers'],explosion:['explosion','explosions','explode','explosao','explodir'],weapon:['weapon','weapons','arma','armas'],health:['health','vida','saude'],jump:['jump','jumping','pular','saltar']
};
const alias=new Map(Object.entries(groups).flatMap(([key,values])=>values.map(value=>[value,key])));
const stop=new Set('a o as os de do da dos das em no na nos nas um uma uns umas e ou que qual quais quem como por porque para com se me eu voce voces ele ela eles elas esse essa isso este esta muito mais sobre jogo jogos saber pode poderia explicar explique funciona funcionar uso usar posso favor please can could you me how does do the a an of in on to with is are what which game games about tell explain more it and or y el la los las un una como que cual por para con juego juegos puedes explicar funciona hoje today atual current latest novo novos ultima ultimo'.split(' '));
export function subjects(question,game){
 let text=' '+norm(question)+' ';
 for(const name of [game?.nome,game?.slug,...(game?.aliases||[])].filter(Boolean).sort((a,b)=>b.length-a.length))text=text.replaceAll(' '+norm(name)+' ',' ');
 return [...new Set(text.split(' ').filter(word=>word.length>1&&!stop.has(word)).map(word=>alias.get(word)||word))];
}
export function relevance(text,terms){
 if(!terms.length)return 0;
 const words=new Set(norm(text).split(' ').map(word=>alias.get(word)||word));
 return terms.filter(word=>words.has(word)).length/terms.length;
}
export function aliasMatch(question,name){
 const normalized=norm(name),q=' '+norm(question)+' ';
 if(normalized.length<2)return 0;
 if(q.includes(' '+normalized+' '))return normalized.length;
 // RDR 2 / RDR2 and GTA V / GTA-V preserve word boundaries.
 const compact=value=>value.replace(/([a-z])\s+(\d)/g,'$1$2').replace(/(\d)\s+([a-z])/g,'$1$2');
 return (' '+compact(norm(question))+' ').includes(' '+compact(normalized)+' ')?normalized.length:0;
}
const genres=Object.keys(groups).slice(0,13);
const platforms={pc:['pc','windows','computador','computer'],linux:['linux'],mac:['mac','macos'],switch:['nintendo switch','switch'],ps4:['playstation 4','ps4'],ps5:['playstation 5','ps5'],xboxone:['xbox one'],xboxseries:['xbox series','series x','series s'],android:['android'],ios:['ios','iphone','ipad']};
function mentioned(q,values){
 return values.flatMap(value=>{const match=(' '+q+' ').indexOf(' '+value+' ');return match<0?[]:[{value,position:match}];}).sort((a,b)=>a.position-b.position)[0];
}
function negative(q,position){
 const prefix=q.slice(0,position).split(/\b(?:para|for|pour|com|with|on|no pc|na plataforma)\b/).pop();
 return /\b(?:sem|without|sin|except|exceto|not|nao|no)\b/.test(prefix);
}
export function recommendationRequest(question){return /\b(?:recomend\w*|recommend\w*|indiqu\w*|sugest\w*|suggest\w*|jogos de|games like|game to play|que jogo|qual jogo jogar|quero jogar|want to play)\b/.test(norm(question));}
export function recommendationFilter(question,all,similar=null){
 const q=norm(question),positive=[],excluded=[],requiredPlatforms=[],excludedPlatforms=[];
 for(const key of genres){const hit=mentioned(q,groups[key]);if(hit)(negative(q,hit.position)?excluded:positive).push(key);}
 for(const [key,values] of Object.entries(platforms)){const hit=mentioned(q,values);if(hit)(negative(q,hit.position)?excludedPlatforms:requiredPlatforms).push(key);}
 const gameGenres=g=>new Set((g.genres||[]).flatMap(value=>{const n=norm(value);return genres.filter(key=>groups[key].some(v=>(' '+n+' ').includes(' '+v+' ')));}));
 const gamePlatforms=g=>new Set(Object.entries(platforms).filter(([,values])=>values.some(v=>(g.platforms||[]).some(p=>(' '+norm(p)+' ').includes(' '+v+' ')))).map(([key])=>key));
 const seedGenres=similar?gameGenres(similar):new Set();
 const either=/\b(?:ou|or|o)\b/.test(q);
 const entries=all.filter(g=>{
  if(g.id===similar?.id)return false;
  const tags=gameGenres(g),platform=gamePlatforms(g);
  return (positive.length?(either?positive.some(x=>tags.has(x)):positive.every(x=>tags.has(x))):!seedGenres.size||[...seedGenres].some(x=>tags.has(x)))&&!excluded.some(x=>tags.has(x))&&requiredPlatforms.every(x=>platform.has(x))&&!excludedPlatforms.some(x=>platform.has(x));
 }).slice(0,6);
 const unverified=[];
 if(/\b(gratis|gratuito|gratuita|free|barato|cheap|preco|price|custo|budget)\b/.test(q))unverified.push('price');
 if(/\b(coop|cooperativ\w*|multiplayer|amigos|friends|singleplayer|solo)\b/.test(q))unverified.push('multiplayer');
 if(/\b(offline|online)\b/.test(q))unverified.push('connectivity');
 if(/\b(curto|short|horas|hours|longo|long)\b/.test(q))unverified.push('duration');
 if(/\b(leve|fraco|low end|requisitos|requirements)\b/.test(q))unverified.push('hardware');
 return {entries,constraints:{genres:positive,excludedGenres:excluded,platforms:requiredPlatforms,excludedPlatforms,unverified}};
}
