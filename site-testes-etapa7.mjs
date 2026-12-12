/** Executa a suíte inteira com duas verificações públicas atualizadas na raiz.
 * Os originais ficam preservados em tests/; nenhum grupo de asserções é removido.
 */
import {readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
const root=fileURLToPath(new URL('./',import.meta.url));
export const replacements=Object.freeze({'integrity.test.mjs':'site-integridade-etapa7.test.mjs','public-release.test.mjs':'site-publicacao-etapa7.test.mjs'});
export async function testFiles(){
 const nested=(await readdir(new URL('./tests/',import.meta.url))).filter(n=>n.endsWith('.test.mjs')&&!Object.hasOwn(replacements,n)).sort().map(n=>'tests/'+n);
 const flat=(await readdir(new URL('./',import.meta.url))).filter(n=>n.endsWith('.test.mjs')&&(n.startsWith('whit-alma-divina-')||n.startsWith('comercio-')||Object.values(replacements).includes(n))).sort();
 return [...nested,...flat];
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const child=spawn(process.execPath,['--test',...await testFiles()],{cwd:root,stdio:'inherit'});
 child.on('error',error=>{console.error(error.message);process.exitCode=1;});
 child.on('exit',(code,signal)=>{process.exitCode=signal?1:code??1;});
}
