import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {CARDS} from './data/cards.js';
import {DAILY_CARD_CONTENT,DAILY_CONTENT_VERSION} from './whit-carta-do-dia-conteudo-v1.js';
import {whitTarotReading,storyResponse} from './whit-alma-divina-core-v1.js';
import {createWhitSessions} from './whit-alma-divina-sessoes-v1.js';
import {whitHash} from './whit-alma-divina-utils-v1.js';
import {dailyCardIndex,dailyStorageKey,dateKeyInTimeZone} from './lib/daily-card.js';
const app=await readFile(new URL('app.js',import.meta.url),'utf8');
const memory=()=>{const map=new Map();return {map,getItem:key=>map.get(key)||null,setItem:(key,value)=>map.set(key,value)};};
const read=card=>whitTarotReading({cards:[card],scope:'carta-do-dia',seed:'etapa3'});
const prefix='divina-bruxa.whit.daily.snapshot.v1.';
function controller(storage=memory()){
 let instant='2026-11-29T12:00:00Z';
 class Clock extends Date {constructor(...args){super(...(args.length?args:[instant]));}static now(){return new Date(instant).getTime();}}
 const elements=new Map(),notices=[];
 const element=selector=>{if(!elements.has(selector))elements.set(selector,{textContent:'',hidden:false,open:false,attrs:{},classList:{toggle(){}},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];}});return elements.get(selector);};
 let calls=0;
 const sessions=createWhitSessions(storage);
 const context=vm.createContext({Date:Clock,Intl,CARDS,localStorage:storage,whitSessions:sessions,whitTarotReading:args=>{calls++;return whitTarotReading(args);},dailyCardIndex,dailyStorageKey,dateKeyInTimeZone:date=>dateKeyInTimeZone(date??new Clock()),arbitrioHash:whitHash,currentRoute:'carta-do-dia',orbCue:{textContent:''},announce:message=>notices.push(message),document:{querySelector:element},renderLivingDepth:(choices,response,creation)=>{response.hidden=true;response.textContent='';choices.hidden=!creation;},creationPresence:r=>r.essence,creationStory:r=>r.story,creationSignature:r=>r.signature});
 const start=app.indexOf('const daily = {'),end=app.indexOf('daily.nodes.card.addEventListener',start);
 assert.ok(start>=0&&end>start);vm.runInContext(app.slice(start,end)+'\nglobalThis.subject=daily;',context);
 return {daily:context.subject,notices,storage,calls:()=>calls,setTime:value=>{instant=value;}};
}

test('78 cartas recebem meditação, título, gesto e pergunta próprios, sem lacunas',()=>{
 assert.equal(Object.keys(DAILY_CARD_CONTENT).length,78);
 for(const key of ['title','meditation','practice','question'])assert.equal(new Set(Object.values(DAILY_CARD_CONTENT).map(v=>v[key])).size,78,key);
 for(const card of CARDS){const content=DAILY_CARD_CONTENT[card.name],r=read(card);assert.ok(content,card.name);assert.equal(r.title,content.title);assert.ok(r.essence.includes(content.meditation));assert.ok(r.story.includes(content.practice));assert.equal(r.closing,content.question);assert.equal(r.dailyProfile.canonicalId,card.canonicalId);assert.equal(r.dailyProfile.version,DAILY_CONTENT_VERSION);assert.ok(r.story.split(/\s+/).length>=250);assert.ok(r.depthResponses.complete.length<18000);assert.ok(r.depthOptions.every(o=>r.depthResponses[o.key]?.trim()));}
});
test('conteúdo editorial e entradas são imutáveis e não alteram as cartas',()=>{
 const before=JSON.stringify(CARDS);assert.ok(Object.isFrozen(DAILY_CARD_CONTENT));for(const content of Object.values(DAILY_CARD_CONTENT))assert.ok(Object.isFrozen(content));CARDS.forEach(read);assert.equal(JSON.stringify(CARDS),before);assert.ok(CARDS.every(c=>c.orientation==='normal'));
});
test('rever o dia convida observação sem exigir confirmação da carta',()=>{
 const texts=CARDS.map(card=>{const r=read(card);assert.ok(r.depthOptions.some(o=>o.key==='evening'));assert.match(r.depthResponses.evening,/não procure encaixar/);assert.match(r.depthResponses.evening,/não precisa provar/);assert.ok(r.depthResponses.evening.includes(DAILY_CARD_CONTENT[card.name].question));return r.depthResponses.evening;});assert.equal(new Set(texts).size,78);
});
test('Morte, Torre, Diabo e Lua mantêm cuidados específicos sem previsão literal',()=>{
 assert.match(read(CARDS[13]).essence,/não prevê morte literal/);assert.match(read(CARDS[16]).essence,/não anuncia uma catástrofe/);assert.match(read(CARDS[15]).essence,/não prova maldição/);assert.match(read(CARDS[18]).essence,/sem lhes atribuir conhecimento da vida de outra pessoa/);
 for(const card of CARDS)assert.doesNotMatch(read(card).essence,/você vai morrer|você foi traíd[ao]|ganho garantido|espírito confirmou|sua alma gêmea vai voltar/i);
});
test('conteúdo diário não aparece nas outras modalidades nem na Biblioteca',()=>{
 const r=whitTarotReading({cards:[CARDS[13]],scope:'biblioteca'});assert.equal(r.dailyProfile,undefined);assert.equal(r.depthResponses.evening,undefined);assert.ok(!r.depthOptions.some(o=>o.key==='evening'));
});
test('snapshot novo guarda metadado editorial e sobrevive a recarga sem regeneração',()=>{
 const storage=memory(),args={dateKey:'2026-11-29',card:CARDS[13],generate:whitTarotReading};const initial=createWhitSessions(storage).daily(args);
 assert.equal(initial.reading.dailyProfile.version,'1.0.0');const loaded=createWhitSessions(storage).daily({...args,generate:()=>{throw Error('Não regenerar');}});assert.deepEqual(loaded.reading,initial.reading);
});
test('snapshot anterior válido continua intacto mesmo sem metadado diário',()=>{
 const storage=memory(),r=JSON.parse(JSON.stringify(read(CARDS[17])));delete r.dailyProfile;r.version='alma-divina-1.3.0';r.title='Título anterior preservado';r.story='História anterior preservada';r.depthResponses.complete='Leitura anterior preservada';
 storage.setItem(prefix+'2026-11-29',JSON.stringify({dateKey:'2026-11-29',canonicalId:CARDS[17].canonicalId,reading:r}));
 const before=storage.getItem(prefix+'2026-11-29');const saved=createWhitSessions(storage).daily({dateKey:'2026-11-29',card:CARDS[17],generate:()=>{throw Error('Não regenerar');}});assert.equal(saved.reading.story,r.story);assert.equal(saved.reading.title,r.title);assert.equal(storage.getItem(prefix+'2026-11-29'),before);
});
test('snapshot vazio ou com botão sem conteúdo é reconstruído para a mesma carta',()=>{
 for(const mutate of [r=>{r.story=' ';},r=>{r.depthOptions.push({key:'missing',label:'Vazio'});},r=>{r.depthOptions.push(null);}]){
  const storage=memory(),r=JSON.parse(JSON.stringify(read(CARDS[13])));mutate(r);storage.setItem(prefix+'2026-11-29',JSON.stringify({dateKey:'2026-11-29',canonicalId:CARDS[13].canonicalId,reading:r}));let calls=0;const result=createWhitSessions(storage).daily({dateKey:'2026-11-29',card:CARDS[13],generate:args=>{calls++;return whitTarotReading(args);}});assert.equal(calls,1);assert.equal(result.canonicalId,CARDS[13].canonicalId);assert.ok(result.reading.story.trim());
 }
});
test('gerador inválido não grava um snapshot incompleto',()=>{
 const storage=memory();assert.throws(()=>createWhitSessions(storage).daily({dateKey:'2026-11-29',card:CARDS[13],generate:args=>({...whitTarotReading(args),story:''})}),/inválido/);assert.equal(storage.map.size,0);
});
test('a meia-noite de Brasília muda o ciclo em viradas de mês e de ano',()=>{
 for(const [before,after,oldDay,newDay]of [['2026-12-01T02:59:59.999Z','2026-12-01T03:00:00Z','2026-11-30','2026-12-01'],['2027-01-01T02:59:59.999Z','2027-01-01T03:00:00Z','2026-12-31','2027-01-01']]){assert.equal(dateKeyInTimeZone(new Date(before)),oldDay);assert.equal(dateKeyInTimeZone(new Date(after)),newDay);assert.notEqual(dailyStorageKey(oldDay),dailyStorageKey(newDay));}
});
test('índice diário permanece determinístico e direto por um ano completo',()=>{
 for(let day=0;day<365;day++){const date=new Date(Date.UTC(2027,0,1+day,12));const key=dateKeyInTimeZone(date),index=dailyCardIndex(key);assert.equal(index,dailyCardIndex(key));assert.ok(index>=0&&index<78);assert.equal(CARDS[index].orientation,'normal');}
});
test('revelar, reler e renderizar preservam carta, leitura e uma única geração',()=>{
 const c=controller();c.daily.render();assert.equal(c.daily.nodes.depth.hidden,true);c.daily.reveal();const initial=c.daily.nodes.message.textContent,card=c.daily.card.canonicalId;c.daily.renewFiction();c.daily.reveal();c.daily.render();assert.equal(c.daily.nodes.message.textContent,initial);assert.equal(c.daily.card.canonicalId,card);assert.equal(c.calls(),1);assert.match(c.daily.nodes.state.textContent,/salvas neste aparelho/);
});
test('reler exatamente após a virada limpa a leitura anterior e aguarda o toque do novo dia',()=>{
 const c=controller();c.setTime('2026-11-30T02:59:59Z');c.daily.reveal();c.daily.nodes.depth.open=true;c.setTime('2026-11-30T03:00:00Z');c.daily.renewFiction();assert.equal(c.daily.dateKey,'2026-11-30');assert.equal(c.daily.nodes.depth.hidden,true);assert.equal(c.daily.nodes.depth.open,false);assert.equal(c.daily.nodes.messageTitle.textContent,'Antes da palavra, a imagem.');assert.equal(c.daily.nodes.depthMessage.textContent,'');assert.equal(c.calls(),1);c.daily.reveal();assert.equal(c.calls(),2);
});
test('o salvamento indisponível é informado na tela e a leitura permanece na aba',()=>{
 const c=controller({getItem(){throw Error('negado');},setItem(){throw Error('quota');}});c.daily.reveal();const initial=c.daily.nodes.depthMessage.textContent;c.daily.renewFiction();assert.match(c.daily.nodes.state.textContent,/somente nesta aba/);assert.match(c.daily.nodes.state.textContent,/não foi possível salvar/);assert.equal(c.daily.nodes.depthMessage.textContent,initial);assert.equal(c.calls(),1);
});
test('um dia previamente revelado em outra sessão é renderizado após a virada',()=>{
 const storage=memory(),c=controller(storage);c.daily.reveal();storage.setItem(dailyStorageKey('2026-11-30'),'revealed');c.setTime('2026-11-30T12:00:00Z');c.daily.reveal();assert.equal(c.daily.dateKey,'2026-11-30');assert.equal(c.daily.nodes.name.textContent,CARDS[dailyCardIndex('2026-11-30')].name);assert.equal(c.calls(),2);
});
test('contexto de conversa 1.3.0 continua válido depois de atualizar o gateway',()=>{
 const first=storyResponse('A Estrela e O Sol para o amor',{seed:'antes'}),context={...first.consultationContext,version:'alma-divina-1.3.0'};const next=storyResponse('Qual atitude?',{consultationContext:context});assert.deepEqual(next.consultationContext.canonicalIds,context.canonicalIds);assert.equal(next.consultationContext.seed,context.seed);
});
test('o service worker inclui o conteúdo diário e a versão nova, com atualização ao retomar a aba',async()=>{
 const sw=await readFile(new URL('sw.js',import.meta.url),'utf8');assert.match(sw,/const CACHE = 'divina-bruxa-3-shell-\d{8}-[a-z0-9-]+'/);assert.ok(sw.includes('./whit-carta-do-dia-conteudo-v1.js'));assert.match(app,/visibilitychange/);assert.match(app,/window.addEventListener\('focus',refreshDailyCycle\)/);
});
