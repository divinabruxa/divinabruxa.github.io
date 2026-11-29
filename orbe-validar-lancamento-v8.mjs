/** Auditoria local reprodutível. Não publica, não acessa contas e não altera dados. */
import {readFile,readdir} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import path from 'node:path';
const ROOT=fileURLToPath(new URL('./',import.meta.url));
export async function auditRelease(root=ROOT){
 root=path.resolve(root);
 const problems=[],resources=[];
 const read=name=>readFile(path.join(root,name),'utf8');
 const check=(condition,message)=>{if(!condition)problems.push(message);};
 try{
  const [html,worker,app,inventory]=await Promise.all([read('index.html'),read('sw.js'),read('app.js'),read('site-paginas-etapa7.json').then(JSON.parse)]);
  const coreBlock=worker.match(/const CORE = \[([\s\S]*?)\];/)[1];
  const core=[...coreBlock.matchAll(/'([^']+)'/g)].map(m=>m[1].replace(/^\.\//,'')),included=new Set(core);
  check(core.length===included.size,'Recursos repetidos no núcleo offline.');
  for(const name of core){
   const p=path.resolve(root,name);check(p.startsWith(root+path.sep),'Recurso fora da raiz: '+name);
   try{const bytes=await readFile(p);resources.push({name,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
    if(name.endsWith('.js'))for(const [,relative]of bytes.toString().matchAll(/(?:from\s+|import\s*)['"](\.[^'"]+)['"]/g)){
      const target=path.relative(root,path.resolve(path.dirname(p),relative.split('?')[0]));check(included.has(target),`Dependência fora do cache: ${name} → ${relative}`);
    }
   }catch{problems.push('Recurso ausente ou ilegível: '+name);}
  }
  check((html.match(/id="orb"/g)||[]).length===1,'A Home deve conter uma Orbe.');
  check((html.match(/id="orbCanvas"/g)||[]).length===1,'A Home deve conter um canvas da Orbe.');
  check(html.includes('app.js?v=orbe-macroetapa8-20261129'),'Entrada não identifica a etapa 8.');
  check(app.includes('sw.js?v=orbe-macroetapa8-20261129'),'Registro do service worker não identifica a etapa 8.');
  check(worker.includes("const CACHE = 'divina-bruxa-3-shell-20261129-validacao-8'"),'Cache não identifica a etapa 8.');
  const pages=(await readdir(root)).filter(n=>n.endsWith('.html')).sort();
  check(JSON.stringify(pages)===JSON.stringify(inventory),'Inventário de páginas diverge.');
  const csp=html.match(/<meta http-equiv="Content-Security-Policy"[^>]*>/)?.[0]||'';
  check(createHash('sha256').update(csp).digest('hex')==='aa34a5524c662017566d3427228af6c1f335eb21b7cac4e86a7b4965f9db6ca9','CSP diverge da política auditada.');
  check(!/user-scalable=no|maximum-scale=1/.test(html),'Zoom não deve ser bloqueado.');
  const manifest=JSON.parse(await read('manifest.webmanifest'));
  for(const icon of manifest.icons){const name=new URL(icon.src,'https://local.invalid/').pathname.slice(1);check(included.has(name),'Ícone fora do núcleo offline: '+name);}
  check(core.length>=59,'Núcleo offline incompleto.');
  return {release:'orbe-macroetapa8-20261129',staticChecksPassed:problems.length===0,publicPages:pages.length,offlineResources:core.length,offlineBytes:resources.reduce((sum,r)=>sum+r.bytes,0),resources,problems,physicalValidation:'not_verified',readyToLaunch:false,note:'Resultados locais não certificam iPhone/Safari, PWA instalado, VoiceOver ou Premium real.'};
 }catch(error){return {release:'orbe-macroetapa8-20261129',staticChecksPassed:false,problems:[...problems,String(error.message)],physicalValidation:'not_verified',readyToLaunch:false};}
}
export function parseTestSummary(output){
 const pick=key=>{const m=output.match(new RegExp('(?:ℹ|#) '+key+' (\\d+)'));return m?Number(m[1]):null;};
 return {tests:pick('tests'),passed:pick('pass'),failed:pick('fail')};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const audit=await auditRelease();
 const run=spawnSync(process.execPath,['site-testes-etapa7.mjs'],{cwd:ROOT,encoding:'utf8'});
 const tests={...parseTestSummary((run.stdout||'')+'\n'+(run.stderr||'')),exitCode:run.status};
 const automatedChecksPassed=audit.staticChecksPassed&&run.status===0&&tests.tests>0&&tests.failed===0;
 const result={...audit,automatedChecksPassed,tests,testOutput:run.stdout||'',testErrorOutput:run.stderr||'',runtime:process.version,readyToLaunch:false};
 if(!automatedChecksPassed)result.testFailureOutput=((run.stdout||'')+'\n'+(run.stderr||'')).slice(-10000);
 console.log(JSON.stringify(result,null,2));
 process.exitCode=automatedChecksPassed?0:1;
}
