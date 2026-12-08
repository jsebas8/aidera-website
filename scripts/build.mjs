import {readFile,writeFile,mkdir,cp,access,rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {page} from '../src/template.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),brand=JSON.parse(await readFile(path.join(root,'brand.json'),'utf8')),content=JSON.parse(await readFile(path.join(root,'content.json'),'utf8')),dist=path.join(root,'dist');
await mkdir(path.join(dist,'es'),{recursive:true});
// Keep the approved source PNG intact locally; publish only its optimized derivative.
const original=path.join(root,'src/assets/assistant-approved-original.png');
await cp(path.join(root,'src/assets'),path.join(dist,'assets'),{recursive:true,filter:source=>source!==original});
await rm(path.join(dist,'assets/assistant-approved-original.png'),{force:true});
if(brand.portrait.src){if(!/^assets\/[a-zA-Z0-9_./-]+\.(webp|png|jpe?g)$/.test(brand.portrait.src)||brand.portrait.src.includes('..'))throw Error('Portrait must be a local approved asset');await access(path.join(dist,brand.portrait.src));}
for(const lang of ['en','es'])await writeFile(path.join(dist,lang==='en'?'index.html':'es/index.html'),page(lang,brand,content[lang]));
for(const name of ['styles.css','app.js'])await cp(path.join(root,'src',name),path.join(dist,name));
await writeFile(path.join(dist,'brand.css'),`:root{${Object.entries(brand.palette).map(([k,v])=>`--${k}:${v}`).join(';')};--portrait-position:${brand.portrait.position}}\n`);
await writeFile(path.join(dist,'.nojekyll'),'');
console.log(`Built EN/ES static preview. Approved portrait: ${brand.portrait.src?'included':'PENDING (not substituted)'}.`);
