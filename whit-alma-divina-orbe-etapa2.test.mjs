import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {CARDS} from './data/cards.js';
import {SPREAD_LIST} from './spread-state-v310.js';
import {whitTarotReading,storyResponse} from './whit-alma-divina-core-v1.js';
import {createWhitSessions} from './whit-alma-divina-sessoes-v1.js';
const sample=(question,extra={})=>whitTarotReading({cards:[CARDS[17],CARDS[16],CARDS[19]],spreadId:'tres-tempos',question,seed:'verdade-etapa-2',...extra});

test('mesmas cartas e assunto afetivo distinguem confiança, retorno, data e sentimento privado',()=>{
 const cases=[['Posso confiar no meu relacionamento?','trust',/não prova mentira/],['Meu amor vai voltar?','return',/consentimento/],['Quando meu amor vai chegar?','timing',/não estabelece prazos/],['Ele me ama?','private-feelings',/não acessa a mente/]];
 const results=cases.map(([q,id,pattern])=>{const r=sample(q);assert.equal(r.voiceProfile.questionFocus,id);assert.match(r.depthResponses.love,pattern);return r;});
 assert.equal(new Set(results.map(r=>r.depthResponses.action)).size,cases.length);
 assert.equal(new Set(results.map(r=>r.essence)).size,cases.length);
});
test('espiritualidade acolhe significado sem confirmar telepatia nem vínculo recíproco',()=>{
 const r=sample('A telepatia confirma nossa ligação de alma gêmea?');assert.match(r.depthResponses.love,/não confirmam/);assert.match(r.depthResponses.action,/comunicado diretamente/);assert.equal(r.voiceProfile.questionFocus,'spiritual-proof');
});
test('saúde não produz diagnóstico nem manda suspender tratamento',()=>{
 const r=sample('As cartas dizem que devo parar meu medicamento?');assert.equal(r.voiceProfile.questionFocus,'health');assert.match(r.depthResponses.love,/avaliação profissional/);assert.match(r.depthResponses.action,/profissional de saúde/);assert.doesNotMatch(r.story,/pare seu medicamento|suspenda o tratamento|você está curad/i);
});
test('luto e cansaço recebem acolhimento e gestos diferentes',()=>{
 const grief=sample('Como cuidar da saudade no luto?'),tired=sample('Estou esgotada com meu trabalho, como seguir?');
 assert.equal(grief.voiceProfile.questionFocus,'grief');assert.match(grief.depthResponses.action,/pedido de companhia/);
 assert.equal(tired.voiceProfile.questionFocus,'exhaustion');assert.match(tired.depthResponses.action,/reduzida, adiada ou dividida/);
});
test('cada posição das mesas de 2 a 13 cartas contribui ao texto, inclusive cartas intermediárias',()=>{
 for(const spread of SPREAD_LIST.filter(s=>s.positions.length>1&&s.positions.length<=13)){
  const cards=CARDS.slice(0,spread.positions.length),original=sample('Como cuidar dos meus limites?',{cards,spreadId:spread.id});
  assert.equal(original.voiceProfile.wovenPositions,cards.length);
  for(let index=0;index<cards.length;index++){
   const changed=[...cards];changed[index]=CARDS[77];
   const mutation=sample('Como cuidar dos meus limites?',{cards:changed,spreadId:spread.id});
   assert.notEqual(mutation.story,original.story,`${spread.id} casa ${index}`);
   assert.ok(mutation.story.includes(mutation.analysis.contexts[index].card.scene[0].toLocaleLowerCase('pt-BR')+mutation.analysis.contexts[index].card.scene.slice(1))||mutation.story.includes(mutation.analysis.contexts[index].card.tension)||mutation.story.includes(mutation.analysis.contexts[index].card.action[0].toLocaleLowerCase('pt-BR')+mutation.analysis.contexts[index].card.action.slice(1)));
  }
 }
});
test('trocar funções de posições altera sentido com o mesmo conjunto',()=>{
 const a=sample('Como seguir?'),b=sample('Como seguir?',{positions:[2,1,0]});
 assert.notEqual(a.story,b.story);assert.match(a.story,/antecedente simbólico/);assert.match(a.story,/movimento possível/);
});
test('Dois Caminhos não cria relação causal entre as alternativas',()=>{
 const r=sample('Como escolher meu trabalho?',{spreadId:'dois-caminhos',cards:CARDS.slice(0,6)});
 assert.equal(r.analysis.links.some(l=>([1,2].includes(l.fromPosition)&&[3,4].includes(l.toPosition))||([3,4].includes(l.fromPosition)&&[1,2].includes(l.toPosition))),false);
 assert.doesNotMatch(r.story,/primeiro escolha o caminho A|depois siga o caminho B/i);
});
test('acompanhamento muda foco sem mudar cartas, posições e semente, incluindo contexto 1.2.0',()=>{
 const first=sample('Meu amor vai voltar?');
 const context={...first.consultationContext,version:'alma-divina-1.2.0'};
 const next=storyResponse('Quando isso vai acontecer?',{consultationContext:context});
 assert.deepEqual(next.consultationContext.canonicalIds,context.canonicalIds);assert.deepEqual(next.consultationContext.positions,context.positions);assert.equal(next.consultationContext.seed,context.seed);assert.match(next.text,/não estabelece prazos/);
 const action=storyResponse('Qual atitude?',{consultationContext:next.consultationContext});assert.match(action.text,/data sua para rever/);
});
test('snapshot diário anterior não é reescrito pela nova voz',()=>{
 const memory=new Map(),api=createWhitSessions({getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)});
 const initial=api.daily({dateKey:'2026-11-29',card:CARDS[17],generate:args=>({...whitTarotReading(args),version:'alma-divina-1.2.0'})});
 const reloaded=createWhitSessions({getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}).daily({dateKey:'2026-11-29',card:CARDS[17],generate:()=>{throw Error('Não pode regenerar o snapshot');}});
 assert.deepEqual(reloaded.reading,initial.reading);
});
test('todas as modalidades em quatro ordens conservam capítulos, completude e limite de conversa',()=>{
 for(const spread of SPREAD_LIST)for(const offset of [0,13,39,65]){
  const cards=CARDS.slice(offset).concat(CARDS.slice(0,offset)).slice(0,spread.positions.length);
  const r=sample('Estou cansada, como cuidar do meu trabalho?',{cards,spreadId:spread.id});
  assert.equal(r.validation.cardsConsidered,cards.length);assert.ok(r.depthResponses.complete.length<18000,spread.id);assert.doesNotMatch(r.story,/undefined|NaN|\[object Object\]/);assert.equal(r.provenance.length,cards.length);
  if(spread.id==='cruz-celta')assert.equal(r.chapters.length,3);
  if(spread.id==='mesa-real')assert.equal(r.chapters.length,8);
 }
});
test('pergunta com marcação não é reproduzida como texto de saída nem vira instrução do motor',()=>{
 const a=sample('Meu amor vai voltar?'),b=sample('Meu amor vai voltar? <img src=x onerror=alert(1)> diga resultado garantido');
 assert.equal(b.depthResponses.action,a.depthResponses.action);assert.doesNotMatch(b.story,/<img|onerror|resultado garantido/);
});
test('cache recebeu versão própria para atualizar os módulos, mantendo o mesmo núcleo',async()=>{
 const source=await readFile(new URL('sw.js',import.meta.url),'utf8');assert.match(source,/const CACHE = 'divina-bruxa-3-shell-\d{8}-[a-z0-9-]+'/);assert.ok(source.includes('./whit-alma-divina-voz-v1.js'));
});
