import test from 'node:test';
import assert from 'node:assert/strict';
import {COMMERCE_PRODUCTS,COMMERCE_POLICY,commerceProduct,assertCommerceCatalog} from './comercio-catalogo-v1.js';
import {SPREAD_LIST} from './spread-state-v310.js';
import {brasiliaDay,orderContract,assertTestEnvironment,paymentDecision} from './comercio-regras-v1.js';
const uid='deed0000-0000-4000-8000-000000000001',rid='deed0000-0000-4000-8000-000000000002';
const order=()=>({id:rid,userId:uid,sessionId:'cs_test_abc',priceCents:290,currency:'brl',livemode:false,status:'pending'});
const event=()=>({id:'evt_abc',livemode:false,type:'checkout.session.completed',data:{object:{id:'cs_test_abc',livemode:false,mode:'payment',status:'complete',client_reference_id:rid,metadata:{order_id:rid},amount_total:290,currency:'brl',payment_status:'paid'}}});
test('catálogo cobre exatamente as 15 modalidades e suas quantidades reais',()=>{
  assert.equal(assertCommerceCatalog(),true);
  assert.equal(SPREAD_LIST.length,15);
  for(const s of SPREAD_LIST){const p=commerceProduct(`tiragem-${s.id}`);assert.equal(p.cards,s.positions.length);assert.equal(p.spreadId,s.id);}
});
test('todas as ofertas permanecem propostas sem autorização de cobrança',()=>{
  assert.ok(COMMERCE_PRODUCTS.every(p=>p.saleEnabled===false));
  assert.equal(COMMERCE_POLICY.realBilling,false);assert.equal(COMMERCE_POLICY.checkoutEnabled,false);
  assert.equal(COMMERCE_POLICY.whitCredits.sol,null);assert.equal(COMMERCE_POLICY.premiumIncludesAI,false);
  assert.ok(Object.isFrozen(COMMERCE_PRODUCTS));assert.ok(Object.isFrozen(COMMERCE_PRODUCTS[0]));
});
test('preserva preços solicitados e identifica entregas que ainda não existem',()=>{
  for(const [sku,price] of [['carta-do-dia',290],['tiragem-conselho',490],['tiragem-tres-tempos',990],['tiragem-amor-relacao',1990],['tiragem-trabalho-vocacao',1990],['tiragem-dinheiro-recursos',1990],['tiragem-cruz-celta',2990],['tiragem-mesa-real',4990],['premium-vitalicio',19990],['orbe-ia',8990],['experiencia-exclusiva',500000]])assert.equal(commerceProduct(sku).priceCents,price);
  assert.equal(commerceProduct('orbe-ia').credits,400);
  assert.equal(commerceProduct('leitura-mentes').legacyId,true);
  assert.ok(COMMERCE_PRODUCTS.filter(p=>p.kind==='download').every(p=>p.blocker));
});
test('virada do dia considera Brasília, inclusive virada de ano',()=>{
  assert.equal(brasiliaDay('2027-01-01T02:59:59.999Z'),'2026-12-31');
  assert.equal(brasiliaDay('2027-01-01T03:00:00Z'),'2027-01-01');
  assert.throws(()=>brasiliaDay('invalid'));
});
test('contrato ignora preço, proprietário e privilégios inseridos no corpo',()=>{
  const o=orderContract({verifiedUserId:uid,sku:'carta-do-dia',requestId:rid,priceCents:1,premium:true,userId:rid,now:'2026-12-12T15:00:00Z'});
  assert.equal(o.priceCents,290);assert.equal(o.userId,uid);assert.equal(o.contentKey,'daily:2026-12-12');assert.equal(o.premium,undefined);
  assert.throws(()=>orderContract({verifiedUserId:'',sku:'carta-do-dia',requestId:rid}));
  assert.throws(()=>orderContract({verifiedUserId:uid,sku:'inexistente',requestId:rid}));
});
test('duas tentativas diárias têm a mesma chave por conta, outras tiragens distinguem pedidos',()=>{
  const make=(sku,requestId)=>orderContract({verifiedUserId:uid,sku,requestId,now:'2026-12-12T15:00:00Z'});
  assert.equal(make('carta-do-dia',rid).contentKey,make('carta-do-dia',uid).contentKey);
  assert.notEqual(make('tiragem-conselho',rid).contentKey,make('tiragem-conselho',uid).contentKey);
});
test('ambiente recusa chave real e configuração indefinida',()=>{
  assert.throws(()=>assertTestEnvironment({mode:'live',secretKey:'sk_test_example',checkoutEnabled:true}));
  assert.throws(()=>assertTestEnvironment({mode:'test',secretKey:'sk_live_example',checkoutEnabled:true}));
  assert.throws(()=>assertTestEnvironment({mode:'test',secretKey:'sk_test_example',checkoutEnabled:false}));
  assert.equal(assertTestEnvironment({mode:'test',secretKey:'sk_test_example',checkoutEnabled:true}),true);
  assert.equal(assertTestEnvironment({mode:'test',secretKey:'rk_test_example',checkoutEnabled:true}),true);
  assert.throws(()=>assertTestEnvironment({mode:'test',secretKey:'rk_live_example',checkoutEnabled:true}));
});
test('somente pagamento pago e sessão vinculada podem solicitar entrega atômica',()=>{
  assert.equal(paymentDecision({event:event(),order:order()}).action,'fulfill_atomically');
  for(const field of ['amount_total','currency','client_reference_id','id','livemode','mode']){
    const e=event();e.data.object[field]=field==='amount_total'?1:'tampered';
    assert.throws(()=>paymentDecision({event:e,order:order()}),field);
  }
  const e=event();e.livemode=true;assert.throws(()=>paymentDecision({event:e,order:order()}));
});
test('Pix ou outro pagamento pendente aguarda; sucesso assíncrono pode entregar',()=>{
  const e=event();e.data.object.payment_status='unpaid';
  assert.equal(paymentDecision({event:e,order:order()}).action,'await_payment');
  e.type='checkout.session.async_payment_succeeded';e.data.object.payment_status='paid';
  assert.equal(paymentDecision({event:e,order:order()}).action,'fulfill_atomically');
});
test('falha, expiração e evento repetido não geram nova concessão',()=>{
  for(const type of ['checkout.session.async_payment_failed','checkout.session.expired']){
    const e=event();e.type=type;e.data.object.payment_status='unpaid';assert.equal(paymentDecision({event:e,order:order()}).action,'no_access');
  }
  assert.equal(paymentDecision({event:event(),order:{...order(),status:'paid'}}).action,'already_paid');
});
test('sucesso atrasado não restaura uma compra reembolsada, revogada ou contestada',()=>{
  for(const status of ['refunded','revoked','disputed'])assert.equal(paymentDecision({event:event(),order:{...order(),status}}).action,'keep_revoked');
});
test('eventos fora do contrato não são apresentados como pagamentos reconhecidos',()=>{
  const e=event();e.type='customer.created';assert.equal(paymentDecision({event:e,order:order()}).action,'ignore');
  assert.throws(()=>paymentDecision({event:{...event(),id:'unknown'},order:order()}));
});

test('pedido corrompido ou sem estado persistido não autoriza entrega',()=>{
  for(const patch of [{status:'unknown'},{priceCents:0},{priceCents:2.9},{currency:'usd'},{sessionId:'cs_live_abc'}])assert.throws(()=>paymentDecision({event:event(),order:{...order(),...patch}}));
  const e=event();e.data.object.status='open';assert.equal(paymentDecision({event:e,order:order()}).action,'await_payment');
});
