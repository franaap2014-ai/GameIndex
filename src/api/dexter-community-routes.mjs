import {currentAuth} from '../auth/auth-service.mjs';
import {requireCapability,requireSameOriginMutation} from '../access/capability-service.mjs';
import {rateLimit} from '../security/rate-limit.mjs';
import {resolveDexterGame} from '../dexter/public-consult.mjs';
import {correctionInput,submitCorrection,correctionQueue,reviewCorrection} from '../dexter/community-corrections.mjs';

const limit=rateLimit({name:'dexter-corrections',windowMs:600000,max:12,message:'Muitos envios de correção. Aguarde antes de tentar novamente.'});
const fresh=(req,res,next)=>{res.setHeader('Cache-Control','private, no-store');next();};
const panel=requireCapability('admin_panel'),review=requireCapability('social_moderation_review');
export function registerDexterCommunityRoutes(app){
 app.post('/api/dexter/corrections',fresh,requireSameOriginMutation,limit,(req,res)=>{
  const session=currentAuth(req);
  if(!session)return res.status(401).json({code:'AUTH_REQUIRED',erro:'Entre na sua conta para enviar uma correção.'});
  const input=correctionInput(req.body);
  const game=resolveDexterGame(input.question).game;
  res.status(201).json({ok:true,...submitCorrection({userId:session.user.id,game,input})});
 });
 app.get('/api/admin/dexter/corrections',fresh,panel,review,(req,res)=>{
  res.json({ok:true,...correctionQueue(req.query.status,req.query.page)});
 });
 app.post('/api/admin/dexter/corrections/:id/review',fresh,requireSameOriginMutation,panel,review,(req,res)=>{
  res.json({ok:true,...reviewCorrection(req.params.id,req.gameIndexAccess.userId,req.body?.action)});
 });
}
