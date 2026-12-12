/** Auditoria estática reproduzível. Não consulta usuários, não altera o portal.
 * node imperio-auditar-v1.mjs /caminho/IMPERIO-EVIDENCIAS-ESTATICAS.json
 */
import {readFile,readdir,stat,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.dirname(fileURLToPath(import.meta.url));
const tracked=execFileSync('git',['ls-tree','-r','--name-only','135570fcc190d9da47aad4b4555753abb84a8867'],{cwd:root,encoding:'utf8'}).trim().split('\n');
const files=[],html=[],syntaxErrors=[],jsonErrors=[],syntaxChecked=[];
for(const name of tracked){
  const abs=path.join(root,name),bytes=await readFile(abs);
  files.push({path:name,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
  if(/\.(?:js|mjs|ts)$/.test(name)){
    try {execFileSync(process.execPath,['--check',abs],{encoding:'utf8',stdio:['ignore','pipe','pipe']});syntaxChecked.push(name);}
    catch(error){syntaxErrors.push({path:name,error:String(error.stderr).slice(0,1000)});}
  }
  if(/\.(?:json|webmanifest)$/.test(name)){
    try{JSON.parse(bytes.toString());}catch(error){jsonErrors.push({path:name,error:error.message});}
  }
  if(name.endsWith('.html')){
    const source=bytes.toString();
    const ids=[...source.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)].map(m=>m[1]);
    const title=source.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim()??null;
    const meta=[...source.matchAll(/<meta\b[^>]*>/gi)].map(m=>m[0]);
    const canonical=[...source.matchAll(/<link\b[^>]*>/gi)].filter(m=>/\brel=["']canonical["']/i.test(m[0])).map(m=>m[0].match(/\bhref=["']([^"']+)["']/i)?.[1]);
    html.push({path:name,title,canonical,hasDescription:meta.some(m=>/\bname=["']description["']/i.test(m)),
      noindex:meta.some(m=>/\bname=["']robots["']/i.test(m)&&/\bnoindex\b/i.test(m)),
      hasViewport:meta.some(m=>/\bname=["']viewport["']/i.test(m)),
      duplicateIds:[...new Set(ids.filter((v,i)=>ids.indexOf(v)!==i))],
      structuredDataBlocks:(source.match(/application\/ld\+json/gi)||[]).length});
  }
}
const duplicateTitles=Object.entries(Object.groupBy(html.filter(p=>!p.noindex),p=>p.title)).filter(([,pages])=>pages.length>1).map(([title,pages])=>({title,pages:pages.map(p=>p.path)}));
const localFunctions=(await readdir(path.join(root,'supabase/functions'),{withFileTypes:true})).filter(e=>e.isDirectory()).map(e=>e.name);
const result={
  observedAt:new Date().toISOString(),baseCommit:'135570fcc190d9da47aad4b4555753abb84a8867',
  scope:'Arquivos rastreados no commit base; hashes e verificações estáticas. Não certifica segurança, Google, Safari ou pagamentos.',
  totals:{files:files.length,bytes:files.reduce((s,f)=>s+f.bytes,0),html:html.length,syntaxChecked:syntaxChecked.length},
  checks:{syntaxErrors,jsonErrors,duplicateTitles,duplicateHtmlIds:html.filter(p=>p.duplicateIds.length),
    indexableWithoutCanonical:html.filter(p=>!p.noindex&&!p.canonical.length).map(p=>p.path),
    withoutViewport:html.filter(p=>!p.hasViewport).map(p=>p.path),
    indexableWithoutDescription:html.filter(p=>!p.noindex&&!p.hasDescription).map(p=>p.path)},
  localFunctions,html,files,
  notVerified:['RLS e esquema do banco inativo','restauração de backup do banco','sessão real e recuperação de conta','webhooks Stripe autenticados ponta a ponta','pagamentos em sandbox','indexação efetiva no Google','Core Web Vitals de campo','iPhone e Safari físicos','auditoria manual integral do conteúdo']
};
const target=process.argv[2];
if(!target)throw Error('Informe o caminho de saída JSON.');
await writeFile(target,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({output:target,totals:result.totals,checks:Object.fromEntries(Object.entries(result.checks).map(([k,v])=>[k,v.length]))},null,2));
