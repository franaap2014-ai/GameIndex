import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';

const read=path=>readFileSync(path,'utf8');
const dom=new JSDOM(read('public/animation-path.html'),{url:'https://example.test/animation-path.html',runScripts:'outside-only',pretendToBeVisual:true});
try {
 const w=dom.window,d=w.document;
 const $=id=>d.getElementById(id);
 let prefersReduced=false, onMotion, signal;
 w.matchMedia=()=>({get matches(){return prefersReduced;},addEventListener(_,handler){onMotion=handler;}});
 Object.assign($('pathTrace'),{getTotalLength:()=>800,getPointAtLength:x=>({x,y:170})});
 w.GameIndexCinematics={preview(_,options){signal=options.signal;return new Promise(resolve=>signal.addEventListener('abort',()=>resolve(false),{once:true}));}};
 w.eval(read('public/js/animation-path.js'));
 assert.equal($('pathScenes').children.length,8);
 $('pathImmersive').click();
 assert.equal(signal.aborted,false);
 prefersReduced=true;onMotion();
 assert.equal(signal.aborted,true,'A live change to reduced motion must stop a full-motion preview');
 await new Promise(resolve=>setTimeout(resolve,0));
 assert.equal($('pathPlay').disabled,false);
 assert.equal($('pathStatus').textContent,'Prévia encerrada.');
 $('pathSeek').value='0';$('pathSeek').dispatchEvent(new w.Event('input'));
 const marker=$('pathMarker');
 assert.equal(marker.getAttribute('transform'),'translate(800.0 170.0)','Reduced motion holds marker in its final position while scrubbing');
 prefersReduced=false;onMotion();
 assert.equal(marker.getAttribute('transform'),'translate(0.0 170.0)','Scrubbing resumes its motion mapping when safe');
 assert.equal($('pathGrid').getAttribute('preserveAspectRatio'),'xMidYMid meet');
 assert.equal(d.querySelector('.path-atlas').getAttribute('aria-hidden'),'true');
 console.log('PASS Animation PATH polish: eight scenes, live reduced motion, scrub mapping, mobile SVG framing and decorative atlas');
} finally {dom.window.close();}
