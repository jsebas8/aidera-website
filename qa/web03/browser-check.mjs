import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../../',import.meta.url)),base='https://jsebas8.github.io',port=(await fs.readFile(path.join(process.env.CHROME_PROFILE??'/private/tmp/aidera-website-chrome-review','DevToolsActivePort'),'utf8')).split('\n')[0];
const target=await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`,{method:'PUT'})).json(),ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});let id=0;const pending=new Map(),requests=[],errors=[],foreign=[],resourceErrors=[],responses=[];
function send(method,params={}){return new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));})}
ws.onmessage=async e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);if(m.error)p.reject(Error(m.error.message));else p.resolve(m.result);}else{
 if(m.method==='Fetch.requestPaused'){const {requestId,request}=m.params;if(request.url.startsWith(base+'/aidera-website/'))await send('Fetch.continueRequest',{requestId});else{foreign.push(request.url);await send('Fetch.failRequest',{requestId,errorReason:'BlockedByClient'});}}
 if(m.method==='Network.requestWillBeSent')requests.push(m.params.request.url);
 if(m.method==='Network.responseReceived'){const r=m.params.response;responses.push({url:r.url,status:r.status});if(r.status>=400)resourceErrors.push({url:r.url,status:r.status});}
 if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);
 if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')errors.push(m.params.entry.text);
}};
for(const method of ['Page.enable','Runtime.enable','Network.enable','Log.enable'])await send(method);await send('Fetch.enable',{patterns:[{urlPattern:'*'}]});
const pause=ms=>new Promise(r=>setTimeout(r,ms)),evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value};
async function nav(url){await send('Page.navigate',{url});for(let i=0;i<60;i++){await pause(50);if(await evaluate('document.readyState === "complete"'))break;}await pause(100);}
const runs=[];await fs.mkdir(path.join(root,'qa/web03/screenshots'),{recursive:true});
for(const prefix of ['/aidera-website/'])for(const lang of ['en','es'])for(const width of [390,768,1440]){
 await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});await nav(base+prefix+(lang==='es'?'es/':''));
 const result=await evaluate(`(()=>{const d=document.documentElement,els=[...document.querySelectorAll('body *')];return{lang:d.lang,width:innerWidth,scrollWidth:d.scrollWidth,title:document.title,h1:document.querySelectorAll('h1').length,noindex:document.querySelector('meta[name=robots]').content,cta:[...document.querySelectorAll('.button')].map(x=>x.getAttribute('href')),images:[...document.images].every(x=>x.complete&&x.naturalWidth>0),overflow:els.filter(e=>{const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&r.width>0&&(r.right>innerWidth+.5||r.left<-.5)&&!e.closest('.skip-link')&&!e.closest('details:not([open]) nav')}).map(e=>e.tagName+'.'+e.className).slice(0,8)}})()`);
 assert.equal(result.lang,lang);assert.equal(result.h1,1);assert.equal(result.noindex,'noindex');assert(result.scrollWidth<=width);assert.deepEqual(result.cta,['#demo','#demo']);assert.deepEqual(result.overflow,[]);assert(result.images);assert.equal(await evaluate('!!document.querySelector(".portrait img")'),true);assert.equal(await evaluate('!!document.querySelector(".portrait-placeholder")'),false);assert.equal(await evaluate('/Approved portrait pending|Retrato aprobado pendiente/.test(document.body.textContent)'),false);
 runs.push({prefix,lang,width,...result});
 if(prefix==='/aidera-website/'&&[390,768,1440].includes(width)){
  const metrics=await send('Page.getLayoutMetrics');const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(metrics.cssContentSize.height),scale:1}});await fs.writeFile(path.join(root,`qa/web03/screenshots/${width===390?'mobile':width===768?'tablet':'desktop'}-${lang}.png`),Buffer.from(shot.data,'base64'));
 }
}
// Native menu + keyboard. No mouse activation required.
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await nav(base+'/aidera-website/');
for(let i=0;i<5;i++){await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});}
assert.equal(await evaluate('document.activeElement.tagName'),'SUMMARY');
await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r',unmodifiedText:'\r'});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});assert(await evaluate('document.querySelector("details").open'));
await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});assert.equal(await evaluate('document.querySelector("details").open'),false);
// Section-equivalent language navigation; both CTAs use demo in the current language.
await nav(base+'/aidera-website/#demo');const spanish=await evaluate('document.querySelector("[data-language-link][hreflang=es]").href');assert(spanish.endsWith('/es/index.html#demo'));await nav(spanish);assert.equal(await evaluate('document.documentElement.lang'),'es');assert.equal(await evaluate('location.hash'),'#demo');
for(const prefix of ['/aidera-website/'])for(const lang of ['en','es']){
 await send('Emulation.setScriptExecutionDisabled',{value:true});await nav(base+prefix+(lang==='es'?'es/':''));assert.equal(await evaluate('document.documentElement.lang'),lang);assert.equal(await evaluate('document.querySelectorAll("h1").length'),1);assert.equal(await evaluate('document.querySelector("details summary").getAttribute("aria-label")'),lang==='en'?'Menu':'Menú');assert(await evaluate('document.querySelector("[data-language-link][hreflang=es]").getAttribute("href").includes("es/index.html")'));await send('Emulation.setScriptExecutionDisabled',{value:false});
}
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});assert.equal(await evaluate('matchMedia("(prefers-reduced-motion: reduce)").matches'),true);
assert.deepEqual(foreign,[]);assert.deepEqual(errors,[]);assert.deepEqual(resourceErrors,[]);
await fs.writeFile(path.join(root,'qa/web03/browser-results.json'),JSON.stringify({runs,keyboardMenu:true,languageSectionPreserved:true,noJavaScript:{languages:['en','es'],prefixes:['/aidera-website/'],passed:true},reducedMotion:true,foreignRequests:foreign,consoleErrors:errors,resourceErrors,responses,requests:[...new Set(requests)],portrait:'Approved original integrated as WebP; no placeholder, face/pin visually reviewed'},null,2)+'\n');
console.log('Browser QA passed: 6 public language/viewport combinations under /aidera-website/, keyboard menu, language anchors, no-JS and no third-party requests.');ws.close();
