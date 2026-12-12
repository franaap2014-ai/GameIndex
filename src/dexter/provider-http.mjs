// Server-owned provider endpoints only. No redirects, unbounded bodies, or provider error text.
export const providerError = code => Object.assign(new Error(code), {code});
export function providerTimeout(kind='STANDARD') {
 const key=String(kind).toUpperCase(),defaults={FAST:12000,STANDARD:45000,DEEP:120000,VISION:60000};
 const configured=Number(process.env[`DEXTER_TIMEOUT_${key}_MS`]);
 return Math.max(3000,Math.min(180000,Number.isFinite(configured)&&configured>0?configured:defaults[key]||45000));
}
export function validProviderUrl(value,{local=false}={}) {
 try {
  const u=new URL(value),host=u.hostname.toLowerCase();
  const loopback=['localhost','127.0.0.1','[::1]'].includes(host);
  if(u.username||u.password||u.search||u.hash)return false;
  return u.protocol==='https:'||(local&&loopback&&u.protocol==='http:');
 } catch { return false; }
}
export async function providerJson(url,{body=null,headers={},signal=null,timeoutMs=15000,prefix='DEXTER_PROVIDER',maxBytes=1_000_000}={}) {
 if(signal?.aborted)throw providerError('DEXTER_CANCELLED');
 const own=new AbortController(),abort=()=>own.abort(signal?.reason);
 signal?.addEventListener('abort',abort,{once:true});
 const timer=setTimeout(()=>own.abort(),timeoutMs);
 try {
  const response=await fetch(url,{method:body?'POST':'GET',headers:{...headers,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal:own.signal,redirect:'error'});
  if(!response.ok){await response.body?.cancel();throw providerError(`${prefix}_HTTP_${response.status}`);}
  const declared=Number(response.headers?.get('content-length'));
  if(declared>maxBytes){await response.body?.cancel();throw providerError('DEXTER_RESPONSE_TOO_LARGE');}
  let raw='';
  if(response.body?.getReader){
   const reader=response.body.getReader(),decoder=new TextDecoder();let total=0;
   try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>maxBytes){await reader.cancel();throw providerError('DEXTER_RESPONSE_TOO_LARGE');}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();}finally{reader.releaseLock();}
  }else{raw=await response.text();if(Buffer.byteLength(raw)>maxBytes)throw providerError('DEXTER_RESPONSE_TOO_LARGE');}
  if(own.signal.aborted)throw providerError('DEXTER_CANCELLED');
  try{return JSON.parse(raw);}catch{throw providerError(`${prefix}_BAD_JSON`);}
 }catch(error){
  if(own.signal.aborted)throw providerError(signal?.aborted?'DEXTER_CANCELLED':`${prefix}_TIMEOUT`);
  if(error?.code&&/^(?:DEXTER_|OLLAMA_)/.test(error.code))throw error;
  throw providerError(`${prefix}_UNAVAILABLE`);
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
}
