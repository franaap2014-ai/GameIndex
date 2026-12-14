import {createHash, randomBytes, scryptSync, timingSafeEqual} from 'node:crypto';
import path from 'node:path';
import {db, transaction, nowIso, flushDurablePersistence} from '../database/connection.mjs';
import {neonRemotePersistenceConfigured} from '../database/neon-snapshot-persistence.mjs';
import {deleteSessionsForUser, updatePasswordCredentials} from '../database/repositories/user-repository.mjs';
import {rateLimit} from '../security/rate-limit.mjs';

const MAX_LIFETIME=30*60_000;
const TOKEN=/^[A-Za-z0-9_-]{43}$/;
const digest=token=>createHash('sha256').update(token).digest();
const readMeta=key=>db.prepare('SELECT value FROM meta WHERE key=?').get(key)?.value;
function grant(){
 try {
  const raw=JSON.parse(process.env.GAMEINDEX_OWNER_RESET_GRANT||'null');
  if(!raw||typeof raw.email!=='string'||typeof raw.digest!=='string'||!/^[a-f0-9]{64}$/.test(raw.digest))return null;
  const now=Date.now(),url=new URL(raw.origin);
  if(!Number.isSafeInteger(raw.expiresAt)||raw.expiresAt<=now||raw.expiresAt-now>MAX_LIFETIME)return null;
  const loopback=url.protocol==='http:'&&url.hostname==='127.0.0.1'&&process.env.NODE_ENV!=='production'&&!process.env.RENDER;
  if((url.protocol!=='https:'&&!loopback)||raw.origin!==url.origin)return null;
  if(process.env.RENDER_EXTERNAL_URL&&url.origin!==new URL(process.env.RENDER_EXTERNAL_URL).origin)return null;
  const email=raw.email.trim().toLowerCase();
  if(email.length>254||!/^\S+@[^@\s]+\.[^@\s]+$/.test(email))return null;
  return {...raw,email};
 }catch{return null;}
}
function headers(req,res,next){
 res.set({
  'Cache-Control':'private, no-store, max-age=0',
  'Referrer-Policy':'no-referrer',
  'X-Content-Type-Options':'nosniff',
  'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
 });
 next();
}
function unavailable(res){return res.status(404).json({erro:'Link de redefinição inválido, expirado ou já usado.'});}
export function registerOwnerPasswordReset(app,{publicDir}){
 app.get(['/redefinir-admin','/redefinir-admin.html'],headers,(req,res)=>{
  if(!grant())return res.status(404).type('text').send('Não há uma redefinição de senha ativa.');
  return res.sendFile(path.join(publicDir,'redefinir-admin.html'));
 });
 app.post('/api/auth/owner-password-reset',headers,rateLimit({name:'owner-password-reset',windowMs:15*60_000,max:12}),async(req,res)=>{
  const current=grant();
  if(!current)return unavailable(res);
  if(req.get('origin')!==current.origin||req.get('sec-fetch-site')==='cross-site')return res.status(403).json({erro:'Abra o link original no GameIndex.'});
  if(!req.is('application/json'))return res.status(415).json({erro:'Formato de envio inválido.'});
  const {token,newPassword}=req.body||{};
  if(typeof token!=='string'||!TOKEN.test(token)||!timingSafeEqual(digest(token),Buffer.from(current.digest,'hex')))return unavailable(res);
  const mark='owner_password_reset_used:'+current.digest;
  const ownerId=readMeta('primary_admin_user_id');
  const owner=db.prepare('SELECT id,role,email FROM users WHERE id=?').get(ownerId||'');
  if(!owner||owner.role!=='ADMIN'||owner.email.toLowerCase()!==current.email||readMeta(mark))return unavailable(res);
  if(typeof newPassword!=='string'||newPassword.length<12||newPassword.length>128||!newPassword.trim()){
   return res.status(400).json({erro:'Use de 12 a 128 caracteres para a nova senha.'});
  }
  const salt=randomBytes(16).toString('hex');
  const hash=scryptSync(newPassword,salt,64).toString('hex');
  const applied=transaction(()=>{
   const account=db.prepare('SELECT id FROM users WHERE id=? AND role=? AND lower(email)=?').get(owner.id,'ADMIN',current.email);
   if(!account||readMeta('primary_admin_user_id')!==owner.id||readMeta(mark)||current.expiresAt<=Date.now())return false;
   db.prepare('INSERT INTO meta(key,value) VALUES(?,?)').run(mark,nowIso());
   updatePasswordCredentials(owner.id,{passwordHash:hash,passwordSalt:salt});
   deleteSessionsForUser(owner.id);
   db.prepare('DELETE FROM two_factor_challenges WHERE user_id=?').run(owner.id);
   return true;
  });
  if(!applied)return unavailable(res);
  if(neonRemotePersistenceConfigured()){
   const synced=await flushDurablePersistence({reason:'owner-password-reset'});
   if(!synced?.ok)return res.status(202).json({ok:true,persistencePending:true});
  }
  return res.json({ok:true});
 });
}
