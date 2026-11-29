// Diagnóstico somente leitura. Node 20+. Uso: node orbe-auditoria-20261129.mjs REPOSITORIO SAIDA
// Importa código do repositório informado: execute apenas em fonte confiável.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname,relative} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
const root=resolve(process.argv[2]||'.'),out=resolve(process.argv[3]||'./orbe-auditoria');
if(out===root)throw Error('Escolha saída separada do repositório.');
await mkdir(out,{recursive:true});
const git=(...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8'}).trim();
const before=git('status','--porcelain'),commit=git('rev-parse','HEAD');
const names=git('ls-files','-z').split('\0').filter(Boolean);
const inventory=[];for(const path of names){const b=await readFile(resolve(root,path));inventory.push({path,bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')});}
const graph=new Map(),missing=[];
async function visit(path){if(graph.has(path))return;graph.set(path,[]);let text;try{text=await readFile(resolve(root,path),'utf8');}catch{missing.push(path);return;}
const deps=[...text.matchAll(/(?:import|export)\s+(?:[^;]*?\s+from\s+)?['"]([^'"]+)['"]/g)].map(m=>m[1]).filter(p=>p.startsWith('.')).map(p=>relative(root,resolve(root,dirname(path),p.split(/[?#]/)[0])));
if(deps.some(p=>p.startsWith('..')))throw Error('Import externo ao repositório');graph.set(path,deps);for(const dep of deps)await visit(dep);}
await visit('app.js');
const syntax=[];for(const path of names.filter(p=>/\.(?:js|mjs)$/.test(p))){const r=spawnSync(process.execPath,['--check',resolve(root,path)],{encoding:'utf8'});syntax.push({path,passed:r.status===0,error:r.status===0?null:r.stderr});}
const {CARDS}=await import(pathToFileURL(resolve(root,'data/cards.js')));
const {SPREAD_LIST}=await import(pathToFileURL(resolve(root,'spread-state-v310.js')));
const {whitTarotReading}=await import(pathToFileURL(resolve(root,'whit-alma-divina-core-v1.js')));
const examples=SPREAD_LIST.map(s=>{const args={cards:CARDS.slice(0,s.positions.length),spreadId:s.id,question:'Como atravessar uma mudança?',seed:'orbe-auditoria-20261129'};const reading=whitTarotReading(args);return {id:s.id,name:s.name,access:s.access,positions:s.positions,stable:JSON.stringify(reading)===JSON.stringify(whitTarotReading(args)),reading};});
const singles=CARDS.map(card=>{const r=whitTarotReading({cards:[card],scope:'carta-do-dia',seed:'orbe-auditoria-20261129'});return {id:card.canonicalId,name:card.name,essence:r.essence,complete:r.depthResponses.complete};});
const sw=await readFile(resolve(root,'sw.js'),'utf8');const core=sw.match(/const CORE = \[([\s\S]*?)\];/)[1];const cacheMissing=[];for(const [,p]of core.matchAll(/['"]([^'"]+)['"]/g)){try{await readFile(resolve(root,p.split(/[?#]/)[0]));}catch{cacheMissing.push(p);}}
const suite=spawnSync(process.execPath,['--test',...names.filter(p=>p.endsWith('.test.mjs'))],{cwd:root,encoding:'utf8'});
await writeFile(resolve(out,'ORBE-TESTES-ATUAIS-20261129.txt'),suite.stdout+suite.stderr);
const manifest={commit,generatedAt:new Date().toISOString(),limitations:['Grafo por imports ESM estáticos; imports dinâmicos não são rastreados.','Checks sintáticos não executam interface.','Testes não comprovam qualidade editorial integral, iPhone real, APIs autenticadas ou lançamento.'],inventory,activeGraph:Object.fromEntries(graph),missing,syntax,cacheMissing,spreads:examples.map(({reading,...s})=>({...s,cardsConsidered:reading.validation.cardsConsidered})),suiteExitCode:suite.status,repositoryUnchanged:before===git('status','--porcelain')};
await writeFile(resolve(out,'ORBE-INVENTARIO-20261129.json'),JSON.stringify(manifest,null,2)+'\n');
await writeFile(resolve(out,'ORBE-LEITURAS-BASE-20261129.json'),JSON.stringify({commit,examples,singles},null,2)+'\n');
console.log(JSON.stringify({commit,files:inventory.length,activeModules:graph.size,missing,syntaxChecks:syntax.length,syntaxFailures:syntax.filter(s=>!s.passed),cacheMissing,spreads:examples.length,stable:examples.every(s=>s.stable),suiteExitCode:suite.status,repositoryUnchanged:manifest.repositoryUnchanged},null,2));
