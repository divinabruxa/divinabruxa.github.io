import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.112.4";

const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store, max-age=0","X-Content-Type-Options":"nosniff"}});
const env=(name:string)=>Deno.env.get(name)?.trim()||"";
const enc=new TextEncoder();

function parseStripeSignature(header:string){
  let timestamp=""; const signatures:string[]=[];
  for(const part of header.split(",")){
    const [key,value]=part.split("=",2);
    if(key==="t"&&value) timestamp=value;
    if(key==="v1"&&value) signatures.push(value);
  }
  return {timestamp,signatures};
}
function constantTimeEqual(a:string,b:string){
  if(a.length!==b.length) return false;
  let diff=0; for(let i=0;i<a.length;i++) diff|=a.charCodeAt(i)^b.charCodeAt(i); return diff===0;
}
async function hmacHex(secret:string,message:string){
  const key=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const sig=new Uint8Array(await crypto.subtle.sign("HMAC",key,enc.encode(message)));
  return Array.from(sig,b=>b.toString(16).padStart(2,"0")).join("");
}
async function verifyStripe(raw:string,header:string,secret:string){
  const {timestamp,signatures}=parseStripeSignature(header);
  const seconds=Number(timestamp);
  if(!Number.isFinite(seconds)||signatures.length===0) return false;
  if(Math.abs(Math.floor(Date.now()/1000)-seconds)>300) return false;
  const expected=await hmacHex(secret,`${timestamp}.${raw}`);
  return signatures.some(sig=>constantTimeEqual(sig,expected));
}
async function stripeGet(path:string,secret:string){
  const response=await fetch(`https://api.stripe.com/v1/${path}`,{headers:{Authorization:`Bearer ${secret}`}});
  const data=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error("STRIPE_TEST_LOOKUP_FAILED");
  return data;
}

Deno.serve(async(req:Request)=>{
  if(req.method!=="POST") return json({received:false,code:"METHOD_NOT_ALLOWED"},405);
  const stripeSecret=env("STRIPE_TEST_SECRET_KEY");
  const webhookSecret=env("STRIPE_TEST_WEBHOOK_SECRET");
  const url=env("SUPABASE_URL");
  const service=env("SUPABASE_SERVICE_ROLE_KEY");
  if(!stripeSecret||!webhookSecret||!url||!service) return json({received:false,code:"STRIPE_TEST_NOT_CONFIGURED"},503);

  if(!/^(?:sk|rk)_test_[A-Za-z0-9]+$/.test(stripeSecret)) return json({received:false,code:"TEST_KEY_REQUIRED"},503);
  const size=Number(req.headers.get("content-length")||0);
  if(size>262144) return json({received:false,code:"BODY_TOO_LARGE"},413);
  const raw=await req.text();
  if(enc.encode(raw).byteLength>262144) return json({received:false,code:"BODY_TOO_LARGE"},413);
  const signature=req.headers.get("Stripe-Signature")||"";
  if(!(await verifyStripe(raw,signature,webhookSecret))) return json({received:false,code:"INVALID_STRIPE_SIGNATURE"},400);

  let event:any; try{event=JSON.parse(raw)}catch{return json({received:false,code:"INVALID_JSON"},400)}
  if(!event?.id||!event?.type||!event?.data?.object) return json({received:false,code:"INVALID_EVENT"},400);

  // Assinatura válida não substitui separação de ambientes.
  if(event.livemode!==false||event.data.object.livemode!==false) return json({received:false,code:"LIVE_EVENT_FORBIDDEN"},400);
  let eventType:string|null=null;
  let paymentIntent:any=null;
  let amount:number|null=null;
  const object=event.data.object;

  try{
    if(event.type==="payment_intent.succeeded"){
      eventType="paid"; paymentIntent=object; amount=Number(object.amount_received??object.amount??0);
    }else if(event.type==="payment_intent.payment_failed"){
      eventType="failed"; paymentIntent=object; amount=Number(object.amount??0);
    }else if(event.type==="charge.refunded"){
      eventType="refunded"; amount=Number(object.amount_refunded??0);
      const piId=typeof object.payment_intent==="string"?object.payment_intent:object.payment_intent?.id;
      if(!piId) return json({received:true,ignored:true,reason:"NO_PAYMENT_INTENT"});
      paymentIntent=await stripeGet(`payment_intents/${encodeURIComponent(piId)}`,stripeSecret);
    }else if(event.type==="charge.dispute.created"){
      eventType="disputed"; amount=Number(object.amount??0);
      const chargeId=typeof object.charge==="string"?object.charge:object.charge?.id;
      if(!chargeId) return json({received:true,ignored:true,reason:"NO_CHARGE"});
      const charge=await stripeGet(`charges/${encodeURIComponent(chargeId)}`,stripeSecret);
      const piId=typeof charge.payment_intent==="string"?charge.payment_intent:charge.payment_intent?.id;
      if(!piId) return json({received:true,ignored:true,reason:"NO_PAYMENT_INTENT"});
      paymentIntent=await stripeGet(`payment_intents/${encodeURIComponent(piId)}`,stripeSecret);
    }else{
      return json({received:true,ignored:true});
    }

    if(paymentIntent?.livemode!==false) return json({received:false,code:"LIVE_PAYMENT_FORBIDDEN"},400);
    if(paymentIntent.currency!=="brl"||object.currency!=="brl") return json({received:false,code:"BRL_REQUIRED"},400);
    if(!Number.isSafeInteger(amount)||amount===null||amount<0) return json({received:false,code:"INVALID_AMOUNT"},400);
    const metadata=paymentIntent?.metadata||{};
    const userId=String(metadata.user_id||"");
    const providerProductId=String(metadata.provider_product_id||"");
    const paymentIntentId=String(paymentIntent?.id||"");
    if(!userId||!providerProductId||!paymentIntentId) return json({received:false,code:"MISSING_VERIFIED_METADATA"},400);

    const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
    const fingerprint=await crypto.subtle.digest("SHA-256",enc.encode(raw));
    const fingerprintHex=Array.from(new Uint8Array(fingerprint),b=>b.toString(16).padStart(2,"0")).join("");
    const {data,error}=await admin.rpc("process_orb_skin_billing_event_server",{
      p_provider:"stripe_test",
      p_provider_event_id:String(event.id),
      p_provider_object_id:paymentIntentId,
      p_provider_product_id:providerProductId,
      p_user_id:userId,
      p_event_type:eventType,
      p_amount_brl_cents:amount,
      p_platform:"web",
      p_payload_fingerprint:fingerprintHex
    });
    if(error) return json({received:false,code:"BILLING_EVENT_REJECTED"},409);
    return json({received:true,processed:true,result:data});
  }catch{
    return json({received:false,code:"STRIPE_TEST_EVENT_PROCESSING_FAILED"},500);
  }
});

