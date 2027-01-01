
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const output=path.join(root,'dist');
let apiBase=null;
if(process.env.PULSO_API_BASE?.trim()) {
  const url=new URL(process.env.PULSO_API_BASE.trim());
  if(url.protocol!=='https:' || url.search || url.hash) throw new Error('PULSO_API_BASE debe ser una URL HTTPS sin parámetros.');
  url.pathname=url.pathname.replace(/\/?$/,'/');
  apiBase=url.href;
}
await rm(output,{recursive:true,force:true});
await mkdir(output,{recursive:true});
await cp(path.join(root,'public'),output,{recursive:true});
await writeFile(path.join(output,'runtime-config.js'),`export const apiBase = ${JSON.stringify(apiBase)};\n`);

async function files(dir) {
  const result=[];
  for(const entry of await readdir(dir,{withFileTypes:true})) {
    const target=path.join(dir,entry.name);
    if(entry.isDirectory()) result.push(...await files(target));
    else result.push(target);
  }
  return result.sort();
}
const digest=createHash('sha256');
for(const file of await files(output)) {
  digest.update(path.relative(output,file));
  digest.update(await readFile(file));
}
const build=digest.digest('hex').slice(0,16);
const worker=path.join(output,'sw.js');
await writeFile(worker,(await readFile(worker,'utf8')).replaceAll('__BUILD_ID__',build));
await writeFile(path.join(output,'.nojekyll'),'');
console.log(`Pages generado en dist/ · versión ${build} · rankings ${apiBase?'conectados':'locales'}`);
