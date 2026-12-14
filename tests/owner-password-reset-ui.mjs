import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
const token=randomBytes(32).toString('base64url');
const dom=new JSDOM(readFileSync('public/redefinir-creator.html','utf8'),{
 url:'https://example.test/redefinir-creator',runScripts:'outside-only'
});
try{
 const w=dom.window,d=w.document,$=id=>d.getElementById(id),calls=[];
 w.fetch=async(...args)=>{calls.push(args);return {ok:true,json:async()=>({ok:true})};};
 w.eval(readFileSync('public/js/owner-reset.js','utf8'));
 assert.equal(w.location.hash,'');assert.equal($('reset-form').hidden,false);
 const send=()=>$('reset-form').dispatchEvent(new w.Event('submit',{cancelable:true}));
 $('recovery-code').value=token;
 $('new-password').value='Test-Password-Only42';
 $('confirm-password').value='not-a-match';send();assert.equal(calls.length,0);
 $('confirm-password').value=$('new-password').value;send();
 await new Promise(resolve=>setTimeout(resolve,0));
 assert.equal(calls.length,1);assert.equal(calls[0][0],'/api/auth/creator-password-reset');
 assert.deepEqual(JSON.parse(calls[0][1].body),{token,newPassword:'Test-Password-Only42'});
 assert.equal(calls[0][1].credentials,'omit');assert.equal(calls[0][1].cache,'no-store');
 assert.equal($('reset-form').hidden,true);
 assert.equal($('new-password').value,'');assert.equal($('recovery-code').value,'');
 assert.match($('reset-status').textContent,/Senha trocada/);
 console.log('PASS: manual code, passwords match, no cookies, successful form clears password');
}finally{dom.window.close();}
