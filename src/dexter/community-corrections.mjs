import {randomUUID} from 'node:crypto';
import {db,nowIso,transaction} from '../database/connection.mjs';
import {norm} from './natural-query.mjs';

export const LANGUAGES=new Set(['pt-BR','en-US','es-ES']);
let ready=false;
export const isTimeSensitive=question=>/\b(hoje|atual|atualmente|ultimo|ultima|novo|nova|patch|codigo|codes|latest|today|current|ahora)\b/.test(norm(question));
export function initializeCommunityCorrections(){
 if(!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='dexter_community_corrections'").get()){
  transaction(()=>db.exec(`
   CREATE TABLE IF NOT EXISTS dexter_community_corrections(
    id TEXT PRIMARY KEY, user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE, game_name TEXT NOT NULL,
    language TEXT NOT NULL, question TEXT NOT NULL, question_key TEXT NOT NULL, answer TEXT NOT NULL, source_url TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('PENDING','APPROVED','REJECTED','WITHDRAWN')),
    created_at TEXT NOT NULL, reviewed_at TEXT,
    reviewer_id TEXT REFERENCES users(id) ON DELETE SET NULL
   );
   CREATE INDEX IF NOT EXISTS dexter_correction_queue ON dexter_community_corrections(status,created_at,id);
   CREATE INDEX IF NOT EXISTS dexter_correction_author ON dexter_community_corrections(user_id,created_at);
   CREATE UNIQUE INDEX IF NOT EXISTS dexter_one_approved_correction
    ON dexter_community_corrections(game_id,language,question_key) WHERE status='APPROVED';
  `));
 }
 ready=true;
}
function failure(status,message){return Object.assign(new Error(message),{status});}
function strip(value,min,max){
 const s=typeof value==='string'?value.trim():'';
 return s.length>=min&&s.length<=max&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(s)?s:null;
}
export function correctionInput(input){
 const question=strip(input?.question,12,220),answer=strip(input?.answer,12,1200),link=strip(input?.sourceUrl,10,600),language=input?.language;
 if(!question||!answer||!link||!LANGUAGES.has(language)||norm(question).length<12)
  throw failure(400,'Informe uma pergunta completa, uma resposta, o idioma e uma fonte.');
 if(isTimeSensitive(question))throw failure(400,'Por enquanto, envie apenas fatos estáveis, sem códigos ou informações que mudam com frequência.');
 let source;
 try{
  source=new URL(link);
  if(source.protocol!=='https:'||source.username||source.password||source.port||!source.hostname.includes('.')||
     /^(?:\d+(?:\.\d+){3})$/.test(source.hostname)||/\.(?:localhost|local|internal|test)$/i.test(source.hostname)||
     /(\s|\\)/u.test(link))throw new Error();
 }catch{throw failure(400,'Use o endereço HTTPS de uma fonte pública, sem credenciais.');}
 return {language,question,answer,sourceUrl:source.href,questionKey:norm(question)};
}
export function submitCorrection({userId,game,input}){
 if(!game||game.status!=='PUBLISHED'||game.visibility!=='PUBLIC')throw failure(400,'Inclua o nome de um jogo público do catálogo na pergunta.');
 const {language,question,answer,sourceUrl,questionKey}=input;
 return transaction(()=>{
  const since=new Date(Date.now()-86400000).toISOString();
  if(db.prepare('SELECT COUNT(*) n FROM dexter_community_corrections WHERE user_id=? AND created_at>=?').get(userId,since).n>=5)
   throw failure(429,'Você já enviou cinco correções nas últimas 24 horas.');
  if(db.prepare("SELECT 1 FROM dexter_community_corrections WHERE user_id=? AND game_id=? AND language=? AND question_key=? AND status='PENDING'").get(userId,game.id,language,questionKey))
   throw failure(409,'Você já enviou uma correção para esta pergunta. Aguarde a revisão.');
  const id=randomUUID();
  db.prepare("INSERT INTO dexter_community_corrections(id,user_id,game_id,game_name,language,question,question_key,answer,source_url,status,created_at) VALUES (?,?,?,?,?,?,?,?,?,'PENDING',?)")
   .run(id,userId,game.id,game.nome,language,question,questionKey,answer,sourceUrl,nowIso());
  return {id,status:'PENDING'};
 });
}
export function correctionQueue(status='PENDING',page=1){
 if(!['PENDING','APPROVED'].includes(status)) throw failure(400,'Status de revisão inválido.');
 const index=Number(page);
 if(!Number.isSafeInteger(index)||index<1||index>1000)throw failure(400,'Página inválida.');
 const sort=status==='PENDING'?'created_at ASC,id ASC':'reviewed_at DESC,id DESC';
 const rows=db.prepare(`SELECT id,game_name AS game,language,question,answer,source_url AS sourceUrl,status,created_at AS createdAt,reviewed_at AS reviewedAt
  FROM dexter_community_corrections WHERE status=? ORDER BY ${sort} LIMIT 21 OFFSET ?`).all(status,(index-1)*20);
 return {entries:rows.slice(0,20),hasMore:rows.length>20,page:index};
}
export function reviewCorrection(id,reviewerId,action){
 const next={approve:'APPROVED',reject:'REJECTED',withdraw:'WITHDRAWN'}[action];
 if(!['APPROVED','REJECTED','WITHDRAWN'].includes(next))throw failure(400,'Ação de revisão inválida.');
 return transaction(()=>{
  const row=db.prepare('SELECT * FROM dexter_community_corrections WHERE id=?').get(id);
  if(!row)throw failure(404,'Correção não encontrada.');
  if(row.status!==(next==='WITHDRAWN'?'APPROVED':'PENDING'))throw failure(409,'A correção já foi revisada. Atualize a lista.');
  const at=nowIso();
  if(next==='APPROVED'){
   const game=db.prepare('SELECT status,visibility FROM games WHERE id=?').get(row.game_id);
   if(game?.status!=='PUBLISHED'||game.visibility!=='PUBLIC')throw failure(409,'O jogo precisa estar público para aprovar a correção.');
   db.prepare("UPDATE dexter_community_corrections SET status='WITHDRAWN',reviewer_id=?,reviewed_at=? WHERE game_id=? AND language=? AND question_key=? AND status='APPROVED'")
    .run(reviewerId,at,row.game_id,row.language,row.question_key);
  }
  db.prepare('UPDATE dexter_community_corrections SET status=?,reviewer_id=?,reviewed_at=? WHERE id=?').run(next,reviewerId,at,id);
  return {id,status:next};
 });
}
export function approvedCorrection(question,language,game){
 if(!ready||!game||game.status!=='PUBLISHED'||game.visibility!=='PUBLIC'||question.length>220)return null;
 return db.prepare("SELECT answer,source_url AS sourceUrl,reviewed_at AS reviewedAt FROM dexter_community_corrections WHERE game_id=? AND language=? AND question_key=? AND status='APPROVED'")
  .get(game.id,language,norm(question))||null;
}
