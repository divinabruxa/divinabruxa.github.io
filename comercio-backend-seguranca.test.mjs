/** Executa os handlers recuperados do Supabase em VM Node com dublês de DB/rede.
 * Valida rejeições reais do código; não efetua pagamento nem certifica RLS/SQL.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';
import vm from 'node:vm';
import {webcrypto,createHmac} from 'node:crypto';
const common={SUPABASE_URL:'https://project.invalid',SUPABASE_SERVICE_ROLE_KEY:'unit-test-service',SUPABASE_ANON_KEY:'unit-test-anon',STRIPE_TEST_SECRET_KEY:'sk_test_example',STRIPE_TEST_WEBHOOK_SECRET:'whsec_example'};
async function handler(slug,{env={},db={},fetcher=()=>{throw Error('unexpected_network');}}={}){
  let receive;const raw=await readFile(new URL(`./supabase/functions/${slug}/index.ts`,import.meta.url),'utf8');
  const source=stripTypeScriptTypes(raw.replace(/^import[^\n]+\n/gm,''));
  vm.runInNewContext(source,{Deno:{env:{get:name=>({...common,...env})[name]},serve:fn=>{receive=fn;}},createClient:()=>db,fetch:fetcher,crypto:webcrypto,Request,Response,Headers,TextEncoder,Uint8Array,URLSearchParams,Date,console});
  return receive;
}
const event=()=>({id:'evt_unit',livemode:false,type:'payment_intent.succeeded',data:{object:{id:'pi_unit',livemode:false,currency:'brl',amount_received:1990,metadata:{user_id:'deed0000-0000-4000-8000-000000000001',provider_product_id:'price_unit'}}}});
function request(value,{secret='whsec_example',age=0,body}={}){
  const raw=body??JSON.stringify(value),t=Math.floor(Date.now()/1000)-age;
  const signature=createHmac('sha256',secret).update(`${t}.${raw}`).digest('hex');
  return new Request('https://project.invalid/webhook',{method:'POST',headers:{'Stripe-Signature':`t=${t},v1=${signature}`},body:raw});
}
test('webhook recusa chave real antes de processar qualquer evento',async()=>{
  const h=await handler('orb-skins-stripe-webhook',{env:{STRIPE_TEST_SECRET_KEY:'sk_live_example'}});
  const r=await h(request(event()));assert.equal(r.status,503);assert.equal((await r.json()).code,'TEST_KEY_REQUIRED');
});
test('webhook valida assinatura sobre corpo bruto e recusa repetição antiga',async()=>{
  const h=await handler('orb-skins-stripe-webhook');
  for(const req of [request(event(),{secret:'wrong'}),request(event(),{age:400})]){const r=await h(req);assert.equal(r.status,400);assert.equal((await r.json()).code,'INVALID_STRIPE_SIGNATURE');}
});
test('evento real com assinatura válida é recusado',async()=>{
  const h=await handler('orb-skins-stripe-webhook');
  const e=event();e.livemode=true;const r=await h(request(e));assert.equal(r.status,400);assert.equal((await r.json()).code,'LIVE_EVENT_FORBIDDEN');
});
test('moeda incorreta e valor fracionado são recusados antes do banco',async()=>{
  const h=await handler('orb-skins-stripe-webhook');
  for(const [field,value,code] of [['currency','usd','BRL_REQUIRED'],['amount_received',19.9,'INVALID_AMOUNT']]){
    const e=event();e.data.object[field]=value;const r=await h(request(e));assert.equal(r.status,400);assert.equal((await r.json()).code,code);
  }
});
test('payload excessivo não é enviado para o banco',async()=>{
  const h=await handler('orb-skins-stripe-webhook');const r=await h(request(event(),{body:' '.repeat(262145)}));assert.equal(r.status,413);
});
test('evento testado e assinado encaminha identidade e valor ao RPC existente',async()=>{
  let args;const h=await handler('orb-skins-stripe-webhook',{db:{rpc:async(name,values)=>{args={name,values};return{data:{unitTest:true},error:null};}}});
  const r=await h(request(event()));assert.equal(r.status,200);assert.equal(args.name,'process_orb_skin_billing_event_server');assert.equal(args.values.p_amount_brl_cents,1990);assert.equal(args.values.p_provider,'stripe_test');assert.equal(args.values.p_provider_event_id,'evt_unit');
});
test('detalhes internos do SQL não são devolvidos no erro',async()=>{
  const h=await handler('orb-skins-stripe-webhook',{db:{rpc:async()=>({error:{message:'PRIVATE_DATABASE_DETAIL'}})}});
  const r=await h(request(event()));assert.equal(r.status,409);assert.doesNotMatch(await r.text(),/PRIVATE_DATABASE_DETAIL/);
});
function checkoutDB(){
  return {auth:{getUser:async()=>({data:{user:{id:'deed0000-0000-4000-8000-000000000001'}}})},from:table=>{
    const q={select:()=>q,eq:()=>q,single:async()=>({data:{id:'skin-id',slug:'skin',name:'Skin',price_brl_cents:1990,is_free:false}}),maybeSingle:async()=>({data:{provider_price_id:'price_unit',price_brl_cents:1990,currency:'brl'}})};return q;
  }};
}
const buyRequest=()=>new Request('https://project.invalid/checkout',{method:'POST',headers:{Authorization:'Bearer unit-test'},body:JSON.stringify({skinSlug:'skin',provider:'stripe_test',platform:'web'})});
test('checkout exige autenticação',async()=>{
  const h=await handler('orb-skins-purchase-start');const r=await h(new Request('https://project.invalid',{method:'POST'}));assert.equal(r.status,401);
});
test('checkout de testes recusa chave real e fica fechado por padrão',async()=>{
  for(const [env,code] of [[{STRIPE_TEST_SECRET_KEY:'sk_live_example'},'TEST_KEY_REQUIRED'],[{},'TEST_CHECKOUT_DISABLED']]){
    const h=await handler('orb-skins-purchase-start',{db:checkoutDB(),env:{STAGING_CHECKOUT_SUCCESS_URL:'https://example.invalid/success',STAGING_CHECKOUT_CANCEL_URL:'https://example.invalid/cancel',...env}});
    const r=await h(buyRequest());assert.equal((await r.json()).code,code);
  }
});
test('checkout não concede acesso e recusa resposta do provedor em modo real',async()=>{
  const h=await handler('orb-skins-purchase-start',{db:checkoutDB(),env:{STRIPE_TEST_CHECKOUT_ENABLED:'true',STAGING_CHECKOUT_SUCCESS_URL:'https://example.invalid/success',STAGING_CHECKOUT_CANCEL_URL:'https://example.invalid/cancel'},fetcher:async()=>Response.json({id:'cs_live_unit',url:'https://checkout.stripe.com/unit',livemode:true})});
  const r=await h(buyRequest());assert.equal(r.status,502);assert.equal((await r.json()).code,'STRIPE_TEST_CHECKOUT_FAILED');
});

test('chave restrita de testes é aceita sem permitir chave restrita real',async()=>{
  for(const [key,expected] of [['rk_test_example',200],['rk_live_example',503]]){
    const h=await handler('orb-skins-stripe-webhook',{env:{STRIPE_TEST_SECRET_KEY:key},db:{rpc:async()=>({data:{unitTest:true},error:null})}});
    const r=await h(request(event()));assert.equal(r.status,expected);
  }
});
