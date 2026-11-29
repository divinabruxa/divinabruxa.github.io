import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {CARDS} from './data/cards.js';
import {whitTarotReading,storyResponse} from './whit-alma-divina-core-v1.js';
const royal=(extra={})=>whitTarotReading({cards:CARDS,spreadId:'mesa-real',question:'Como reconhecer limites e recursos?',seed:'mesas5',...extra});
const celtic=(extra={})=>whitTarotReading({cards:CARDS.slice(0,10),spreadId:'cruz-celta',question:'Como reconstruir meu trabalho?',seed:'mesas5',...extra});
const pairKey=l=>`${l.fromPosition}:${l.toPosition}`;

test('as dez casas da Cruz Celta contribuem à síntese, conselho e capítulo',()=>{
 const initial=celtic();for(let i=0;i<10;i++){const cards=CARDS.slice(0,10);cards[i]=CARDS[77];const r=celtic({cards});assert.notEqual(r.essence,initial.essence,'síntese '+i);assert.notEqual(r.counselText,initial.counselText,'conselho '+i);assert.notEqual(r.story,initial.story);const chapter=initial.chapters.find(c=>c.positions.includes(i));assert.notEqual(r.depthResponses[chapter.key],chapter.text,'capítulo '+i);}
});
test('a Cruz Celta relaciona as nove ligações reais sem perder a divisão das dez funções',()=>{
 const r=celtic();assert.deepEqual(r.chapters.flatMap(c=>c.positions),Array.from({length:10},(_,i)=>i));const links=new Set(r.chapters.flatMap(c=>c.links.map(pairKey)));assert.deepEqual([...links].sort(),r.analysis.links.map(pairKey).sort());assert.equal(links.size,9);
});
test('trocar base e passado conserva as cartas e muda o papel simbólico nas raízes',()=>{
 const a=celtic(),cards=CARDS.slice(0,10);[cards[3],cards[4]]=[cards[4],cards[3]];const b=celtic({cards});assert.notEqual(a.depthResponses['celtic-roots'],b.depthResponses['celtic-roots']);assert.notEqual(a.counselText,b.counselText);assert.deepEqual(a.provenance.map(c=>c.canonicalId).sort(),b.provenance.map(c=>c.canonicalId).sort());
});
test('ambiente e expectativas não são tratados como conhecimento da vida alheia',()=>{
 const r=celtic();assert.match(r.depthResponses['celtic-direction'],/sem conhecer os pensamentos/);assert.match(r.depthResponses['celtic-direction'],/nenhum dos dois é evidência/);assert.match(r.depthResponses['celtic-roots'],/sem declarar que esse passado aconteceu/);
});
test('a Cruz Celta parcial não antecipa direção ou capítulos ocultos',()=>{
 const r=celtic({cards:CARDS.slice(0,2)});assert.deepEqual(r.chapters.map(c=>c.key),['celtic-knot']);assert.match(r.counselText,/síntese e direção ainda não foi revelada/);assert.ok(r.chapters.every(c=>c.relatedPositions.every(i=>i<2)));
});
test('somente a direção revelada continua parcial e não fabrica uma base',()=>{
 const r=celtic({cards:[CARDS[17]],positions:[9]});assert.equal(r.spatialProfile.coveredPositions.length,1);assert.deepEqual(r.chapters[0].positions,[9]);assert.deepEqual(r.chapters[0].relatedPositions,[9]);assert.match(r.essence,/1 de 10/);assert.doesNotMatch(r.essence,/Como base, a imagem oferece/);
});
test('as seis linhas cobrem 78 cartas e 72 pares horizontais reais',()=>{
 const r=royal(),rows=r.chapters.filter(c=>c.key.startsWith('royal-row'));assert.equal(rows.length,6);assert.equal(new Set(rows.flatMap(c=>c.canonicalIds)).size,78);const links=rows.flatMap(c=>c.links);assert.equal(links.length,72);assert.equal(new Set(links.map(pairKey)).size,72);assert.ok(links.every(l=>l.toPosition-l.fromPosition===1&&Math.floor(l.fromPosition/13)===Math.floor(l.toPosition/13)));
});
test('o capítulo entre linhas percorre 65 pares e todas as 13 colunas',()=>{
 const r=royal(),c=r.chapters.find(c=>c.key==='royal-crossings');assert.equal(c.links.length,65);assert.equal(new Set(c.links.map(pairKey)).size,65);assert.ok(c.links.every(l=>l.toPosition-l.fromPosition===13));for(let col=1;col<=13;col++)assert.ok(c.text.includes('Coluna '+col+'.'));assert.equal(c.canonicalIds.length,78);
});
test('72 horizontais e 65 verticais cobrem exatamente as 137 vizinhanças',()=>{
 const r=royal();const horizontal=r.chapters.filter(c=>c.key.startsWith('royal-row')).flatMap(c=>c.links),vertical=r.chapters.find(c=>c.key==='royal-crossings').links;
 assert.deepEqual([...new Set(horizontal.concat(vertical).map(pairKey))].sort(),r.analysis.links.map(pairKey).sort());assert.equal(r.spatialProfile.horizontalRelations,72);assert.equal(r.spatialProfile.verticalRelations,65);
});
test('cada uma das 78 posições altera o corpo integrado e o capítulo de sua linha',()=>{
 const a=royal();for(let i=0;i<78;i++){const original=a.analysis.contexts[i],ownRow=Math.floor(i/13)+1;assert.ok(a.spatialProfile.integrationSections[ownRow-1].includes(original.card.strength));assert.ok(a.depthResponses['royal-row-'+ownRow].includes(original.card.scene[0].toLocaleLowerCase('pt-BR')+original.card.scene.slice(1)));const cards=[...CARDS],other=i%13===12?i-1:i+1;[cards[i],cards[other]]=[cards[other],cards[i]];const b=royal({cards});const row=Math.floor(i/13)+1;assert.notEqual(a.story,b.story,'corpo '+i);assert.notEqual(a.spatialProfile.integrationSections[row-1],b.spatialProfile.integrationSections[row-1],'integração '+i);assert.notEqual(a.depthResponses['royal-row-'+row],b.depthResponses['royal-row-'+row],'linha '+i);for(let j=1;j<=6;j++)if(j!==row)assert.equal(a.depthResponses['royal-row-'+j],b.depthResponses['royal-row-'+j]);}
});
test('trocar cartas intermediárias preservando as pontas muda relações horizontais e verticais',()=>{
 const a=royal(),cards=[...CARDS];[cards[4],cards[8]]=[cards[8],cards[4]];const b=royal({cards});assert.equal(cards[0],CARDS[0]);assert.equal(cards[12],CARDS[12]);assert.notEqual(a.depthResponses['royal-row-1'],b.depthResponses['royal-row-1']);assert.notEqual(a.depthResponses['royal-crossings'],b.depthResponses['royal-crossings']);assert.notEqual(a.story,b.story);
});
test('reposicionar linhas muda a síntese espacial mesmo com o mesmo baralho completo',()=>{
 const a=royal(),cards=CARDS.slice(39).concat(CARDS.slice(0,39)),b=royal({cards});assert.notEqual(a.essence,b.essence);assert.notEqual(a.counselText,b.counselText);assert.deepEqual(a.analysis.suitCounts,b.analysis.suitCounts);assert.equal(a.analysis.majorCount,b.analysis.majorCount);assert.deepEqual(a.analysis.elements,b.analysis.elements);
});
test('o centro considera apenas as duas casas geométricas reveladas',()=>{
 const full=royal().chapters.find(c=>c.key==='royal-center');assert.deepEqual(full.positions,[32,45]);const partial=royal({cards:[CARDS[17]],positions:[32]}).chapters.find(c=>c.key==='royal-center');assert.deepEqual(partial.positions,[32]);assert.equal(partial.links.length,0);assert.match(partial.text,/outra casa central ainda não está revelada/);
});
test('a Mesa Real esparsa não inventa cartas, linhas ou conexões através de lacunas',()=>{
 const positions=[0,12,13,25,32,45,64,77],r=royal({cards:CARDS.slice(0,positions.length),positions});
 for(const c of r.chapters){assert.ok(c.positions.every(i=>positions.includes(i)));assert.ok(c.relatedPositions.every(i=>positions.includes(i)));assert.ok(c.links.every(l=>positions.includes(l.fromPosition)&&positions.includes(l.toPosition)));}
 assert.equal(r.analysis.links.some(l=>l.fromPosition===12&&l.toPosition===13),false);assert.match(r.essence,/8 de 78/);assert.equal(r.spreadProfile.complete,false);
});
test('uma carta sem vizinhas oferece observação sem conselho espacial inventado',()=>{
 const r=royal({cards:[CARDS[17]],positions:[20]});assert.equal(r.analysis.links.length,0);assert.equal(r.chapters.length,1);assert.match(r.counselText,/Ainda não há uma vizinhança revelada/);assert.equal(r.spatialProfile.highlights.length,0);
});
test('destaques e atitudes citam pares existentes sem transformar um deles em autoridade',()=>{
 const r=royal();for(const l of r.spatialProfile.highlights)assert.ok(r.analysis.links.some(a=>pairKey(a)===pairKey(l)));assert.match(r.counselText,/não decide pela mesa inteira/);assert.ok(r.depthResponses.action.includes(r.counselText));assert.ok(r.story.includes(r.depthResponses.action));
});
test('24 ordens conservam textos completos e todos os capítulos abaixo de 18 mil caracteres',()=>{
 for(let i=0;i<24;i++){
  const rotated=CARDS.slice(i*3%78).concat(CARDS.slice(0,i*3%78));const cards=i%2?[...rotated].reverse():rotated;
  for(const [reader,input]of [[royal,cards],[celtic,cards.slice(0,10)]]){const r=reader({cards:input});assert.ok(r.depthResponses.complete.length<18000);assert.ok(r.story.split(/\s+/).length>=650);for(const [key,text]of Object.entries(r.depthResponses)){assert.ok(text.length<18000,key);assert.doesNotMatch(text,/\bundefined\b|\bNaN\b|\[object Object\]|você foi traíd[ao]|resultado garantido|um espírito confirmou/i);}assert.equal(r.provenance.length,input.length);}
 }
});
test('a releitura espacial é determinística, imutável e não altera a ordem recebida',()=>{
 const cards=[...CARDS],before=cards.map(c=>c.canonicalId),a=royal({cards}),b=royal({cards});assert.deepEqual(a,b);assert.deepEqual(cards.map(c=>c.canonicalId),before);assert.ok(Object.isFrozen(a.chapters));assert.ok(Object.isFrozen(a.chapters[0].links));
});
test('contexto 1.5.0 conserva todas as cartas ao pedir aprofundamento',()=>{
 const first=celtic(),context={...first.consultationContext,version:'alma-divina-1.5.0'};const next=storyResponse('Qual atitude?',{consultationContext:context});assert.deepEqual(next.consultationContext.canonicalIds,context.canonicalIds);assert.deepEqual(next.consultationContext.positions,context.positions);assert.equal(next.consultationContext.seed,context.seed);assert.ok(next.text.includes('posição final como garantia'));
});
test('o controlador de aprofundamento entrega o texto vertical inteiro sem cortá-lo',async()=>{
 const app=await readFile(new URL('app.js',import.meta.url),'utf8');
 class Element{constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.events={};}append(...items){this.children.push(...items);}replaceChildren(...items){this.children=[...items];}setAttribute(k,v){this.attrs[k]=v;}addEventListener(k,v){this.events[k]=v;}querySelectorAll(tag){return this.children.flatMap(c=>[...(c.tag===tag?[c]:[]),...c.querySelectorAll(tag)]);}}
 const start=app.indexOf('const depthRenderState = new WeakMap();'),end=app.indexOf('function pulseOrb()',start);const context=vm.createContext({document:{createElement:tag=>new Element(tag)},announce:()=>{}});vm.runInContext(app.slice(start,end),context);const choices=new Element('div'),response=new Element('p'),r=royal();context.renderLivingDepth(choices,response,r);choices.querySelectorAll('button').find(b=>b.textContent==='Relações entre as linhas').events.click();assert.equal(response.textContent,r.depthResponses['royal-crossings']);assert.ok(response.textContent.includes('Coluna 13.'));assert.ok(response.textContent.length>5000);
});
