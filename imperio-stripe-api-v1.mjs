/** Testes explícitos da API Stripe em sandbox temporário. Não é checkout comercial.
 * Credenciais e logs brutos ficam FORA do repositório; nunca entram no relatório.
 * Não executar com chave real. Não usa Stripe MCP antes de vincular o sandbox.
 */
import {readFileSync,writeFileSync,chmodSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const credentialFile=process.env.IMPERIO_SANDBOX_CREDENTIALS;
const binary=process.env.STRIPE_CLI_BINARY;
if(process.env.IMPERIO_STRIPE_TEST_ONLY!=='true'||!credentialFile||!binary)throw Error('explicit_test_configuration_required');
const privatePath=path.dirname(path.resolve(credentialFile));
if(path.resolve(credentialFile).startsWith(root+path.sep))throw Error('credentials_must_stay_outside_repository');
const credentials=JSON.parse(readFileSync(credentialFile,'utf8'));
if(!/^(?:sk|rk|rkcs)_test_[A-Za-z0-9]+$/.test(credentials.secret_key??''))throw Error('test_key_required');
if(!/^acct_[A-Za-z0-9]+$/.test(credentials.account_id??''))throw Error('test_account_required');
const expiry=Date.parse(credentials.expires_at+'T23:59:59Z');
if(!/^\d{4}-\d{2}-\d{2}$/.test(credentials.expires_at??'')||!Number.isFinite(expiry)||expiry<Date.now())throw Error('temporary_sandbox_expired');
const privateLogs=path.join(privatePath,'api-test-responses');mkdirSync(privateLogs,{recursive:true,mode:0o700});
const cliVersion=execFileSync(binary,['version'],{encoding:'utf8',timeout:15000,stdio:['ignore','pipe','pipe']}).match(/stripe version (\S+)/)?.[1]??'unknown';
const publicCases=[];
let sequence=0;
function api(args){
  let stdout;
  const env={...process.env,STRIPE_API_KEY:credentials.secret_key};
  try{stdout=execFileSync(binary,['--config',path.join(privatePath,'config.toml'),...args],{env,encoding:'utf8',timeout:30000,maxBuffer:2000000,stdio:['ignore','pipe','pipe']});}
  catch(error){stdout=error.stdout;if(!stdout)throw Error('stripe_cli_request_failed_without_json');}
  const raw=path.join(privateLogs,String(++sequence).padStart(2,'0')+'.json');
  writeFileSync(raw,stdout,{mode:0o600});chmodSync(raw,0o600);
  let result;try{result=JSON.parse(stdout);}catch{throw Error('stripe_cli_response_not_json');}
  return result;
}
const requireTest=value=>{if(value?.livemode!==false)throw Error('non_test_response_rejected');return value;};
const expected=(condition,code)=>{if(!condition)throw Error(code);};
const namespace='imperio-api-v1-'+credentials.account_id;
const create=['payment_intents','create','--amount','290','--currency','brl','--payment-method','pm_card_visa','--confirm','-d','automatic_payment_methods[enabled]=true','-d','automatic_payment_methods[allow_redirects]=never','-d','metadata[environment]=temporary_test','--description','TESTE TÉCNICO — sem venda ou entrega comercial','--idempotency',namespace+'-success'];
const approved=requireTest(api(create));
expected(approved.status==='succeeded'&&approved.amount_received===290&&approved.currency==='brl','approval_test_failed');
publicCases.push({name:'payment_intent_approved',passed:true,providerObjectId:approved.id,amountCents:290,currency:'brl',livemode:false});
const replay=requireTest(api(create));
expected(replay.id===approved.id,'idempotency_test_failed');
publicCases.push({name:'identical_request_reuses_payment_intent',passed:true,providerObjectId:replay.id,livemode:false});
const refund=api(['refunds','create','--payment-intent',approved.id,'--idempotency',namespace+'-refund']);
expected(refund.object==='refund'&&refund.payment_intent===approved.id,'refund_link_mismatch');
const refundedCharge=requireTest(api(['charges','retrieve',refund.charge]));
expected(refundedCharge.payment_intent===approved.id&&refundedCharge.refunded===true&&refundedCharge.amount_refunded===290,'refund_test_charge_failed');
expected(refund.status==='succeeded'&&refund.amount===290&&refund.currency==='brl','refund_test_failed');
publicCases.push({name:'test_refund_succeeded',passed:true,providerObjectId:refund.id,amountCents:290,currency:'brl',livemode:false,modeVerifiedUsing:'associated_charge.livemode'});
const decline=api(['payment_intents','create','--amount','290','--currency','brl','--payment-method','pm_card_chargeDeclined','--confirm','-d','automatic_payment_methods[enabled]=true','-d','automatic_payment_methods[allow_redirects]=never','-d','metadata[environment]=temporary_test','--idempotency',namespace+'-decline']);
expected(decline.error?.code==='card_declined','decline_test_failed');
requireTest(decline.error.payment_intent);
publicCases.push({name:'test_decline_rejected',passed:true,providerObjectId:decline.error.payment_intent.id,errorCode:decline.error.code,livemode:false});
const existing=JSON.parse(readFileSync(path.join(privatePath,'checkout-create.json'),'utf8'));
expected(/^cs_test_[A-Za-z0-9]+$/.test(existing.id??''),'test_checkout_required');
const checkout=requireTest(api(['checkout','sessions','retrieve',existing.id]));
expected(checkout.amount_total===290&&checkout.currency==='brl'&&checkout.payment_status==='unpaid','checkout_snapshot_failed');
publicCases.push({name:'hosted_checkout_created_but_not_paid',passed:true,providerObjectId:checkout.id,amountCents:290,currency:'brl',status:checkout.status,paymentStatus:checkout.payment_status,livemode:false});
const report={observedAt:new Date().toISOString(),environment:'temporary_stripe_sandbox',accountId:credentials.account_id,expiresAt:credentials.expires_at,linkedToExistingDivinaBruxaAccount:false,requiresClaim:true,cliVersion,cases:publicCases,allPassed:publicCases.every(c=>c.passed),realMoneyMoved:false,readingsOrCreditsGranted:false,supabaseWebhookConfigured:false,hostedCheckoutCompleted:false,limitations:['PaymentIntent e reembolso são testes separados do Checkout hospedado.','O teste visual parou por falha de foco da ferramenta do navegador; nenhum formulário foi submetido.','Não valida entrega paga, RLS, assinatura recorrente, Pix real, webhook em Supabase ou recuperação de leitura.','Sandbox temporário expira se não for vinculado; não é conta comercial em produção.']};
writeFileSync(path.join(root,'IMPERIO-STRIPE-API-TESTES.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({environment:report.environment,cases:publicCases.length,allPassed:report.allPassed,realMoneyMoved:false,hostedCheckoutCompleted:false,report:'IMPERIO-STRIPE-API-TESTES.json'},null,2));
