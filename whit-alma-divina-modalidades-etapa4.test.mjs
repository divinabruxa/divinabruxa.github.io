import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {CARDS} from './data/cards.js';
import {SPREAD_LIST,SPREADS} from './spread-state-v310.js';
import {WHIT_SPREAD_RELATIONS,WHIT_SPREADS} from './whit-alma-divina-posicoes-v1.js';
import {WHIT_METHOD_GUIDES} from './whit-alma-divina-tiragens-v1.js';
import {whitTarotReading,storyResponse} from './whit-alma-divina-core-v1.js';
const sample=(id,extra={})=>whitTarotReading({spreadId:id,cards:CARDS.slice(0,SPREADS[id].positions.length),question:'Como reconstruir com cuidado?',seed:'etapa4',...extra});

test('as quinze modalidades têm guias, perguntas e acesso preservados',()=>{
 assert.deepEqual(Object.keys(WHIT_METHOD_GUIDES).sort(),SPREAD_LIST.map(s=>s.id).sort());assert.equal(SPREAD_LIST.filter(s=>s.access==='free').length,4);assert.equal(SPREAD_LIST.filter(s=>s.access==='premium').length,11);assert.equal(new Set(Object.values(WHIT_METHOD_GUIDES).map(g=>g.question)).size,15);
 for(const s of SPREAD_LIST){assert.equal(WHIT_METHOD_GUIDES[s.id].name,s.name);assert.equal(WHIT_SPREADS[s.id].access,s.access);assert.ok(Object.isFrozen(WHIT_METHOD_GUIDES[s.id]));}
});
test('cada guia entrega síntese, sentido da modalidade e atitude integrados ao texto',()=>{
 for(const s of SPREAD_LIST){const r=sample(s.id);assert.equal(r.methodProfile.id,s.id);assert.equal(r.methodProfile.total,s.positions.length);assert.equal(r.methodProfile.complete,true);assert.ok(r.title.startsWith(s.name));assert.ok(r.essence.includes(WHIT_METHOD_GUIDES[s.id].frame));assert.ok(r.depthResponses.method.includes(WHIT_METHOD_GUIDES[s.id].question));assert.ok(r.depthOptions.some(o=>o.key==='method'));assert.ok(r.depthResponses.action.includes(r.counselText));assert.ok(r.story.includes(r.depthResponses.action));}
});
test('grupos específicos cobrem todas as posições das treze modalidades sem capítulos espaciais',()=>{
 for(const s of SPREAD_LIST.filter(s=>!['cruz-celta','mesa-real'].includes(s.id))){const r=sample(s.id);assert.deepEqual([...r.methodProfile.coveredPositions].sort((a,b)=>a-b),s.positions.map((_,i)=>i));assert.equal(r.methodProfile.integration,'positions');}
});
test('mudar qualquer carta altera a interpretação do método nas treze modalidades',()=>{
 for(const s of SPREAD_LIST.filter(s=>s.positions.length<=13&&s.id!=='cruz-celta')){
  const original=sample(s.id);for(let i=0;i<s.positions.length;i++){const cards=CARDS.slice(0,s.positions.length);cards[i]=CARDS[77];assert.notEqual(sample(s.id,{cards}).depthResponses.method,original.depthResponses.method,`${s.id} casa ${i}`);}
 }
});
test('duas alternativas mantêm potência e custo próprios, sem vencedor automático',()=>{
 const r=sample('dois-caminhos');assert.match(r.depthResponses.method,/em paralelo/);assert.ok(r.counselText.includes(r.analysis.contexts[1].card.strength));assert.ok(r.counselText.includes(r.analysis.contexts[2].card.tension));assert.ok(r.counselText.includes(r.analysis.contexts[3].card.strength));assert.ok(r.counselText.includes(r.analysis.contexts[4].card.tension));assert.doesNotMatch(r.counselText,/escolha o caminho [AB]|caminho [AB] é melhor|resultado garantido/i);
});
test('mudar potência de A altera sua seção, preservando a seção específica de B',()=>{
 const a=sample('dois-caminhos'),cards=CARDS.slice(0,6);cards[1]=CARDS[77];const b=sample('dois-caminhos',{cards});assert.notEqual(a.methodSections[1].text,b.methodSections[1].text);assert.equal(a.methodSections[2].text,b.methodSections[2].text);assert.notEqual(a.counselText,b.counselText);
});
test('Dois Caminhos parcial não inventa a potência ou o desafio de B',()=>{
 const r=sample('dois-caminhos',{cards:CARDS.slice(0,3)});assert.equal(r.methodSections.some(s=>s.positions.includes(3)||s.positions.includes(4)),false);assert.match(r.counselText,/caminho B ainda não tem cartas/);assert.match(r.counselText,/critério ainda não foi revelada/);assert.equal(r.analysis.links.some(l=>l.fromPosition===2&&l.toPosition===3),false);
});
test('Vínculo distingue percepção, evidência e informação desconhecida',()=>{
 const r=sample('vinculo-percepcoes');assert.match(r.depthResponses.method,/a carta não fornece um fato/);assert.match(r.depthResponses.method,/não diagnóstico/);assert.match(r.depthResponses.method,/não autoriza vigilância/);assert.equal(r.analysis.links.some(l=>l.fromPosition===1&&l.toPosition===2),true);
});
test('Amor não transforma a casa da outra presença em acesso a sentimentos privados',()=>{
 const r=sample('amor-relacao',{question:'Ele me ama?'});assert.match(r.depthResponses.method,/não revela sentimentos privados/);assert.match(r.depthResponses.method,/reciprocidade observável/);assert.doesNotMatch(r.story,/ele te ama|ela te ama|vai voltar para você/i);
});
test('Trabalho aproxima desafio e recurso em vez de prometer oportunidade',()=>{
 const r=sample('trabalho-vocacao');assert.ok(r.analysis.links.some(l=>l.fromPosition===3&&l.toPosition===4));assert.match(r.depthResponses.method,/confira requisitos, acordos e condições/);assert.match(r.depthResponses.method,/não promete emprego/);
});
test('Recursos pedem verificar condições reais, sem previsão de ganho',()=>{
 const r=sample('dinheiro-recursos');assert.match(r.depthResponses.method,/não são saldo real/);assert.match(r.depthResponses.method,/conferir números, custos e compromissos/);assert.match(r.depthResponses.method,/nem recomendação de investimento|ou recomendação de investimento/);
});
test('Sombra e Cura respeitam apoio humano e não diagnosticam causas ocultas',()=>{
 const shadow=sample('sombra-integracao'),care=sample('cura-emocional');assert.match(shadow.depthResponses.method,/Não identifica trauma/);assert.match(shadow.depthResponses.method,/sem afirmar uma origem psicológica/);assert.match(care.depthResponses.method,/não um resultado clínico/);assert.match(care.depthResponses.method,/apoio profissional/);
});
test('ciclo usa meses simbólicos e não cria pontes por cima de posições ocultas',()=>{
 const r=sample('ciclo-12-meses',{cards:[CARDS[0],CARDS[2]],positions:[0,2]});assert.equal(r.analysis.links.length,0);assert.match(r.depthResponses.method,/não um evento agendado/);assert.equal(r.methodProfile.revealed,2);assert.deepEqual(r.methodProfile.coveredPositions,[0,2]);
});
test('mandala conserva relações com o centro e não cria causalidade entre casas laterais',()=>{
 const r=sample('mandala-ano');assert.ok(r.analysis.links.every(l=>l.fromPosition===0));assert.equal(r.analysis.links.length,12);assert.match(r.depthResponses.method,/Elas coexistem/);assert.match(r.depthResponses.method,/não uma cronologia/);
 const partial=sample('mandala-ano',{cards:[CARDS[1],CARDS[2]],positions:[1,2]});assert.equal(partial.analysis.links.length,0);assert.equal(partial.methodSections.some(s=>s.positions.includes(0)),false);
});
test('Árvore e Propósito não fixam missão nem identidade predestinada',()=>{
 const tree=sample('arvore-da-vida'),purpose=sample('proposito-caminho');assert.match(tree.depthResponses.method,/não confere autoridade espiritual/);assert.match(tree.depthResponses.method,/expansão e limite/);assert.match(purpose.depthResponses.method,/não fixa uma identidade/);assert.match(purpose.depthResponses.method,/não precisa descobrir sozinho um destino inteiro/);
});
test('a rede de cada método contém somente posições válidas e não tem pares duplicados',()=>{
 for(const [id,pairs]of Object.entries(WHIT_SPREAD_RELATIONS)){assert.equal(new Set(pairs.map(p=>p.join(':'))).size,pairs.length);for(const [a,b]of pairs){assert.ok(Number.isInteger(a)&&Number.isInteger(b)&&a!==b);assert.ok(a>=0&&b>=0&&a<SPREADS[id].positions.length&&b<SPREADS[id].positions.length);}}
});
test('todas as modalidades parciais preservam apenas posições presentes',()=>{
 for(const s of SPREAD_LIST){const positions=s.positions.length>1?[0,s.positions.length-1]:[0],cards=positions.map((_,i)=>CARDS[i]);const r=sample(s.id,{cards,positions});assert.equal(r.methodProfile.revealed,positions.length);assert.ok(r.methodProfile.coveredPositions.every(p=>positions.includes(p)));assert.ok(r.analysis.links.every(l=>positions.includes(l.fromPosition)&&positions.includes(l.toPosition)));if(positions.length<s.positions.length)assert.match(r.depthResponses.method,/Leitura parcial/);}
});
test('quinze métodos em oito ordens mantêm texto íntegro, determinismo e limite de conversa',()=>{
 for(const s of SPREAD_LIST)for(const offset of [0,7,13,22,35,49,63,77]){const cards=CARDS.slice(offset).concat(CARDS.slice(0,offset)).slice(0,s.positions.length);const r=sample(s.id,{cards});assert.ok(r.depthResponses.complete.length<18000,s.id);assert.doesNotMatch(r.story,/undefined|NaN|\[object Object\]|necessidade de faça|possa reconheça/);assert.equal(r.validation.cardsConsidered,cards.length);assert.ok(r.depthOptions.every(o=>r.depthResponses[o.key]?.trim()));assert.equal(r.story,sample(s.id,{cards}).story);if(s.id==='cruz-celta')assert.equal(r.chapters.length,3);if(s.id==='mesa-real'){assert.equal(r.chapters.length,8);assert.equal(r.analysis.links.length,137);}}
});
test('Carta do Dia, Biblioteca e Tarot Livre não recebem o guia de modalidade',()=>{
 for(const scope of ['carta-do-dia','biblioteca','tarot-livre']){const r=whitTarotReading({cards:[CARDS[17]],scope});assert.equal(r.methodProfile,undefined);assert.equal(r.depthResponses.method,undefined);}const r=whitTarotReading({cards:[CARDS[17]],scope:'carta-do-dia'});assert.equal(r.title,'Uma esperança que pode receber água');assert.ok(r.depthOptions.some(o=>o.key==='evening'));
});
test('contexto 1.4.0 conserva mesa e o cache recebe a revisão das tiragens',async()=>{
 const first=sample('tres-tempos'),context={...first.consultationContext,version:'alma-divina-1.4.0'};const next=storyResponse('Qual atitude?',{consultationContext:context});assert.deepEqual(next.consultationContext.canonicalIds,context.canonicalIds);assert.deepEqual(next.consultationContext.positions,context.positions);const sw=await readFile(new URL('sw.js',import.meta.url),'utf8');assert.match(sw,/const CACHE = 'divina-bruxa-3-shell-\d{8}-[a-z0-9-]+'/);
});
