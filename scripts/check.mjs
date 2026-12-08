import {readFile,access,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url)),dist=path.join(root,'dist'),brand=JSON.parse(await readFile(path.join(root,'brand.json'),'utf8')),content=JSON.parse(await readFile(path.join(root,'content.json'),'utf8'));
const decode=s=>s.replaceAll('&amp;','&').replaceAll('&quot;','"');
let count=0;
for(const lang of ['en','es']){
 const file=path.join(dist,lang==='en'?'index.html':'es/index.html'),html=await readFile(file,'utf8'),plain=html.replace(/<[^>]+>/g,' ').replaceAll('&#39;',"'").replaceAll('&amp;','&').replace(/\s+/g,' ');
 assert(html.includes(`<html lang="${lang}">`));assert.equal((html.match(/<h1\b/g)??[]).length,1);assert(html.includes('<meta name="robots" content="noindex">'));assert(html.includes(content[lang].demoTitle));assert(html.includes(content[lang].buyerMessage));assert(html.includes(content[lang].assistantMessage));assert(html.includes(content[lang].property));assert(plain.includes(content[lang].headline.join(' ')));assert.equal((html.match(/class="button[^\"]*" href="#demo"/g)??[]).length,2);
 assert(!/<form\b|<iframe\b|<input\b|tel:|mailto:|wa\.me|api\.whatsapp|B2chat|Miami REALTORS|\$\d/i.test(html));
 const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
 for(const [,attr,value]of html.matchAll(/\b(href|src)="([^"]+)"/g)){
  const url=decode(value);assert(!/^https?:|^\/\//.test(url),'Remote resource/navigation forbidden: '+url);
  if(url.startsWith('#')){assert(ids.has(url.slice(1)));continue;}
  if(attr==='href'||attr==='src')await access(path.resolve(path.dirname(file),url.split('#')[0]));
 }
 assert(!/<script[^>]+src="https?:|<link[^>]+href="https?:/.test(html));count++;
}
const css=await readFile(path.join(dist,'styles.css'),'utf8'),js=await readFile(path.join(dist,'app.js'),'utf8');assert(css.includes(':focus-visible'));assert(css.includes('prefers-reduced-motion'));assert(!/https?:\/\/|@import/.test(css));assert(!/fetch\(|XMLHttpRequest|localStorage|sessionStorage|cookie|sendBeacon/.test(js));assert(!(await readdir(dist)).includes('robots.txt'));await access(path.join(dist,brand.favicon));await access(path.join(dist,brand.socialImage));
console.log(`Static checks passed: ${count} initial-language HTML pages, exact demo copy, local resources, anchors, noindex, focus and reduced motion.`);
assert(brand.portrait.src,'Approved portrait required');for(const name of ['index.html','es/index.html']){const html=await readFile(path.join(dist,name),'utf8');assert(!/Approved portrait pending|Retrato aprobado pendiente|portrait-placeholder/.test(html));assert(html.includes('assistant-approved.webp'));assert(html.includes('width="1229" height="1280"'));}console.log('Approved portrait present in EN/ES; pending indicator absent; intrinsic dimensions reserved.');
const luminance=hex=>{const rgb=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722};
for(const [fg,bg]of [[brand.palette.white,brand.palette.night],[brand.palette.white,brand.palette.cobalt],[brand.palette.black,brand.palette.mist],['#c4cfe1',brand.palette.night],['#40516c',brand.palette.mist],['#15251a','#d7f6ca'],['#192133','#e8edf4']]){const l=[luminance(fg),luminance(bg)].sort((a,b)=>b-a),ratio=(l[0]+.05)/(l[1]+.05);assert(ratio>=4.5,`Text contrast below AA: ${fg} on ${bg}`);}
console.log('WCAG AA text contrast: 7 main/secondary/button/message pairs passed.');
