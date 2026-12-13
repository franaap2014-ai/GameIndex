import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {DatabaseSync} from "node:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import net from "node:net";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const temp=mkdtempSync(path.join(tmpdir(),"gameindex-remember-http-"));
const dbPath=path.join(temp,"smoke.sqlite");

function freePort(){
  return new Promise((resolve,reject)=>{
    const s=net.createServer();
    s.once("error",reject);
    s.listen(0,"127.0.0.1",()=>{const p=s.address().port;s.close(()=>resolve(p));});
  });
}
async function waitFor(url,child,timeoutMs=60000){
  const started=Date.now();let lastError="";
  while(Date.now()-started<timeoutMs){
    if(child.exitCode!==null)throw new Error(`Server exited before smoke test (code ${child.exitCode}).`);
    try{const r=await fetch(url,{cache:"no-store"});if(r.ok)return r;lastError=`HTTP ${r.status}`;}catch(error){lastError=String(error.message||error);}
    await new Promise(r=>setTimeout(r,250));
  }
  throw new Error(`Timed out waiting for ${url}: ${lastError}`);
}
async function request(url,expected=200){
  const r=await fetch(url,{redirect:"manual",cache:"no-store"});
  assert.equal(r.status,expected,`${url} -> ${r.status}, expected ${expected}`);
  return r;
}

let child;let logs="";
try{
  const port=await freePort(),base=`http://127.0.0.1:${port}`;
  child=spawn(process.execPath,["server.mjs"],{
    cwd:root,
    env:{
      PATH:process.env.PATH, HOME:temp, GAMEINDEX_DATA_DIR:temp, GAMEVAULT_SESSION_DAYS:"30",
      DATABASE_URL:"",GAMEINDEX_DATABASE_URL:"",RENDER:"",RENDER_SERVICE_ID:"",RENDER_EXTERNAL_HOSTNAME:"",
      PORT:String(port),
      NODE_ENV:"production",
      PERFORMANCE_MODE:"true",
      GAMEINDEX_DB:dbPath,
      GAMEINDEX_TARGET_SCHEMA:"47",
      GAMEINDEX_BACKGROUND_WORKERS:"false",
      GAMEINDEX_IMAGE_REPAIR_WORKER:"false",
      GAMEINDEX_STARTUP_VISUAL_SCAN:"false",
      GAMEVAULT_AUTOGEN_ENABLED:"false",
      GAMEINDEX_CONSTRUCTION_ENABLED:"false",
      GAMEINDEX_FULL_BUILD_ENABLED:"false",
      OLLAMA_ENABLED:"false"
    },
    stdio:["ignore","pipe","pipe"]
  });
  child.stdout.on("data",d=>{logs+=d.toString();});
  child.stderr.on("data",d=>{logs+=d.toString();});

  await waitFor(base+"/api/health",child);
  const loginPage=await request(base+"/login.html");
  assert.match(await loginPage.text(),/id="rememberDevice" type="checkbox"/);
  const password="TestOnlyPassword123";
  const auth=async(route,body,expected,cookie)=>{
    const response=await fetch(base+route,{method:"POST",headers:{
      "content-type":"application/json","x-forwarded-proto":"https",...(cookie?{Cookie:cookie}:{})
    },body:JSON.stringify(body)});
    const json=await response.json();
    assert.equal(response.status,expected,route+": "+JSON.stringify(json));
    return {json,cookie:response.headers.getSetCookie().find(x=>x.startsWith("gv_session="))};
  };
  const sessionId=cookie=>cookie.split(";")[0];
  const signedIn=async cookie=>{
    const response=await fetch(base+"/api/auth/me",{headers:{Cookie:sessionId(cookie)}});
    assert.equal(response.status,200);
    return (await response.json()).authenticated;
  };
  const cookieDays=cookie=>Math.round(Number(cookie.match(/Max-Age=(\d+)/i)?.[1])/86400);
  const email="remember-smoke@example.test";
  const registered=await auth("/api/auth/register",{email,password,username:"remember_smoke"},201);
  const login=async rememberDevice=>auth("/api/auth/login",{email,password,rememberDevice},200);
  const persistent=await login(true);
  assert.equal(cookieDays(persistent.cookie),180);
  assert.match(persistent.cookie,/^gv_session=remember\./);
  for(const attr of [/; HttpOnly/i,/; Secure/i,/; SameSite=Lax/i])assert.match(persistent.cookie,attr);
  assert.equal(await signedIn(persistent.cookie),true);
  const sessionOnly=await login(false);
  assert.doesNotMatch(sessionOnly.cookie,/Max-Age=|Expires=/i);
  assert.equal(await signedIn(sessionOnly.cookie),true);
  const legacyClient=await login(undefined);
  assert.equal(cookieDays(legacyClient.cookie),30);
  const logout=await auth("/api/auth/logout",{},200,sessionId(persistent.cookie));
  assert.match(logout.cookie,/^gv_session=;/i);
  assert.equal(await signedIn(persistent.cookie),false);
  const remember2=await login(true);
  await auth("/api/security/password",{currentPassword:password,newPassword:"DifferentTestPassword123"},200,sessionId(remember2.cookie));
  assert.equal(await signedIn(remember2.cookie),false);
  assert.equal(await signedIn(sessionOnly.cookie),false);
  const email2="remember-staff@example.test";
  const reg2=await auth("/api/auth/register",{email:email2,password,username:"remember_staff"},201);
  const staffInput={email:email2,password,rememberDevice:true};
  const beforePromotion=await auth("/api/auth/login",staffInput,200);
  assert.equal(cookieDays(beforePromotion.cookie),180);
  const fixture=new DatabaseSync(dbPath);
  try{
    fixture.prepare("UPDATE users SET role='ADMIN' WHERE id=?").run(reg2.json.user.id);
    assert.equal(await signedIn(beforePromotion.cookie),false);
    const privileged=await auth("/api/auth/login",staffInput,200);
    assert.equal(cookieDays(privileged.cookie),30);
    assert.doesNotMatch(privileged.cookie,/^gv_session=remember\./);

    // Test fixture for a code issued by email; no real email or account used.
    const salt="fixture-only",code="235731",challengeId="remember-2fa-fixture",now=new Date().toISOString();
    const hash=createHash("sha256").update(salt+":"+code).digest("hex");
    fixture.prepare("INSERT INTO two_factor_challenges(id,user_id,purpose,code_hash,salt,expires_at,used_at,attempt_count,last_sent_at,created_at) VALUES(?,?, 'LOGIN',?,?,?, '',0,?,?)")
      .run(challengeId,registered.json.user.id,hash,salt,new Date(Date.now()+60000).toISOString(),now,now);
    const wrong=await auth("/api/auth/2fa/confirm",{challengeId,code:"000000",rememberDevice:true},401);
    assert.equal(wrong.cookie,undefined);
    const confirmed=await auth("/api/auth/2fa/confirm",{challengeId,code,rememberDevice:true},200);
    assert.equal(cookieDays(confirmed.cookie),180);
    assert.equal(await signedIn(confirmed.cookie),true);
    const duplicate=await auth("/api/auth/2fa/confirm",{challengeId,code,rememberDevice:true},401);
    assert.equal(duplicate.cookie,undefined);
  }finally{fixture.close();}
  console.log("PASS login, persistent/session cookies, legacy, logout/password revocation, admin elevation, 2FA");
}catch(error){
  if(logs)console.error(logs.slice(-10000));
  throw error;
}finally{
  if(child&&child.exitCode===null){
    child.kill("SIGTERM");
    await new Promise(r=>setTimeout(r,350));
    if(child.exitCode===null)child.kill("SIGKILL");
  }
  rmSync(temp,{recursive:true,force:true});
}
