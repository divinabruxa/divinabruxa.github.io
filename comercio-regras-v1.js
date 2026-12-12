/** Regras puras para o futuro adaptador servidor. Não chama Stripe, não cobra,
 * não grava créditos e não substitui assinatura de webhook, transação SQL ou RLS.
 * Estes contratos permitem testar ataques antes de integrar o backend existente.
 */
import { commerceProduct, COMMERCE_VERSION } from './comercio-catalogo-v1.js';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function brasiliaDay(instant = new Date()){
  const date = new Date(instant);
  if(!Number.isFinite(date.getTime()))throw new TypeError('invalid_date');
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{
    timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'
  }).formatToParts(date).map(p=>[p.type,p.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}
export function orderContract({verifiedUserId,sku,requestId,now=new Date()}){
  if(!UUID.test(verifiedUserId??''))throw new TypeError('verified_user_required');
  if(!UUID.test(requestId??''))throw new TypeError('request_id_required');
  const p=commerceProduct(sku);
  if(!p)throw new TypeError('unknown_product');
  // O adaptador precisa verificar auth.getUser; um UUID vindo do body não é prova de identidade.
  return Object.freeze({
    userId:verifiedUserId.toLowerCase(),sku:p.sku,priceCents:p.priceCents,currency:p.currency,
    catalogVersion:COMMERCE_VERSION,kind:p.kind,
    contentKey:p.kind==='daily'?`daily:${brasiliaDay(now)}`:`request:${requestId.toLowerCase()}`,
    livemode:false
  });
}
export function assertTestEnvironment({mode,secretKey,checkoutEnabled}){
  if(mode!=='test'||!/^(?:sk|rk)_test_[A-Za-z0-9]+$/.test(secretKey??''))throw new Error('test_environment_required');
  if(checkoutEnabled!==true)throw new Error('checkout_disabled');
  return true;
}
/** Só receber eventos já autenticados pelo SDK Stripe sobre o corpo bruto.
 * Usar o pedido persistido, não metadados/valores fornecidos pelo navegador.
 */
export function paymentDecision({event,order}){
  if(!order||!UUID.test(order.id??'')||!UUID.test(order.userId??''))throw new TypeError('persisted_order_required');
  if(!Number.isSafeInteger(order.priceCents)||order.priceCents<=0||order.currency!=='brl'||!/^cs_test_[A-Za-z0-9]+$/.test(order.sessionId??''))throw new TypeError('invalid_persisted_order');
  if(!['pending','paid','refunded','revoked','disputed'].includes(order.status))throw new TypeError('invalid_order_status');
  if(!event||typeof event.id!=='string'||!/^evt_[A-Za-z0-9]+$/.test(event.id))throw new TypeError('invalid_event');
  if(order.livemode!==false||event.livemode!==false)throw new Error('live_events_forbidden');
  const allowed=new Set(['checkout.session.completed','checkout.session.async_payment_succeeded','checkout.session.async_payment_failed','checkout.session.expired']);
  if(!allowed.has(event.type))return Object.freeze({action:'ignore',eventId:event.id});
  const session=event.data?.object;
  if(!session||session.id!==order.sessionId||session.livemode!==false||session.mode!=='payment'
    ||session.client_reference_id!==order.id||session.metadata?.order_id!==order.id)
    throw new Error('session_order_mismatch');
  if(session.currency!==order.currency||!Number.isSafeInteger(session.amount_total)||session.amount_total!==order.priceCents)
    throw new Error('amount_currency_mismatch');
  // Transação no banco deve voltar a conferir o estado sob lock: este retorno não concede acesso.
  if(['refunded','revoked','disputed'].includes(order.status))return Object.freeze({action:'keep_revoked',eventId:event.id});
  if(order.status==='paid')return Object.freeze({action:'already_paid',eventId:event.id});
  if(['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(event.type)&&session.payment_status==='paid'&&session.status==='complete')
    return Object.freeze({action:'fulfill_atomically',eventId:event.id,orderId:order.id});
  if(event.type==='checkout.session.async_payment_failed'||event.type==='checkout.session.expired')
    return Object.freeze({action:'no_access',eventId:event.id});
  return Object.freeze({action:'await_payment',eventId:event.id});
}
