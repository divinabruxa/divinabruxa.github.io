import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.112.4";

const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS"};
const headers={...cors,"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store, max-age=0","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
const env=(name:string)=>Deno.env.get(name)?.trim()||"";

Deno.serve(async(req:Request)=>{
  if(req.method==="OPTIONS") return new Response(null,{status:204,headers:cors});
  if(req.method!=="POST") return json({ok:false,code:"METHOD_NOT_ALLOWED"},405);
  const auth=req.headers.get("Authorization")||"";
  if(!auth.startsWith("Bearer ")) return json({ok:false,code:"AUTH_REQUIRED"},401);

  const url=env("SUPABASE_URL"),anon=env("SUPABASE_ANON_KEY"),service=env("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!anon||!service) return json({ok:false,code:"SERVER_CONFIG_ERROR"},503);
  const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  const {data:userData,error:userError}=await userClient.auth.getUser(auth.slice(7));
  const user=userData?.user;
  if(userError||!user) return json({ok:false,code:"AUTH_INVALID"},401);

  const body=await req.json().catch(()=>null) as {skinSlug?:string;provider?:string;platform?:string}|null;
  const skinSlug=String(body?.skinSlug||"").trim(),provider=String(body?.provider||"").trim(),platform=String(body?.platform||"").trim();
  if(!skinSlug||!provider||!platform) return json({ok:false,code:"INVALID_REQUEST"},400);
  if(!["stripe_test","google_play_test","app_store_test"].includes(provider)) return json({ok:false,code:"PROVIDER_NOT_ALLOWED"},400);
  if(!["web","android","ios"].includes(platform)) return json({ok:false,code:"PLATFORM_NOT_ALLOWED"},400);
  if((provider==="stripe_test"&&platform!=="web")||(provider==="google_play_test"&&platform!=="android")||(provider==="app_store_test"&&platform!=="ios")) return json({ok:false,code:"PROVIDER_PLATFORM_MISMATCH"},400);

  const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  const {data:skin,error:skinError}=await admin.from("orb_skins").select("id,slug,name,price_brl_cents,is_free,status").eq("slug",skinSlug).eq("status","published").single();
  if(skinError||!skin) return json({ok:false,code:"SKIN_NOT_AVAILABLE"},404);
  if(skin.is_free) return json({ok:false,code:"FREE_SKIN_DOES_NOT_REQUIRE_PURCHASE"},409);

  const {data:mapping,error:mappingError}=await admin.from("orb_skin_products").select("provider,provider_product_id,provider_price_id,price_brl_cents,active,environment,currency,restore_supported").eq("skin_id",skin.id).eq("provider",provider).eq("environment","staging").eq("active",true).maybeSingle();
  if(mappingError) return json({ok:false,code:"BILLING_LOOKUP_FAILED"},500);
  if(!mapping) return json({ok:false,code:"SANDBOX_PRODUCT_NOT_CONFIGURED"},409);
  if(mapping.price_brl_cents!==skin.price_brl_cents||mapping.currency!=="brl") return json({ok:false,code:"CATALOG_PRICE_MISMATCH"},409);

  if(provider!=="stripe_test") return json({ok:true,environment:"staging",provider,platform,skin:{slug:skin.slug,name:skin.name,priceBrlCents:skin.price_brl_cents},nativePurchase:{productId:mapping.provider_product_id,priceId:mapping.provider_price_id||null,restoreSupported:mapping.restore_supported},grantsEntitlement:false});

  const stripeSecret=env("STRIPE_TEST_SECRET_KEY"),successUrl=env("STAGING_CHECKOUT_SUCCESS_URL"),cancelUrl=env("STAGING_CHECKOUT_CANCEL_URL");
  const priceId=String(mapping.provider_price_id||mapping.provider_product_id||"");
  if(!stripeSecret||!successUrl||!cancelUrl||!priceId) return json({ok:false,code:"STRIPE_TEST_NOT_CONFIGURED"},409);
  // Império 1: o nome da variável não garante que a chave seja de testes.
  if(!/^(?:sk|rk)_test_[A-Za-z0-9]+$/.test(stripeSecret)) return json({ok:false,code:"TEST_KEY_REQUIRED"},503);
  if(env("STRIPE_TEST_CHECKOUT_ENABLED")!=="true") return json({ok:false,code:"TEST_CHECKOUT_DISABLED"},409);
  const form=new URLSearchParams();
  form.set("mode","payment"); form.set("success_url",successUrl); form.set("cancel_url",cancelUrl); form.set("client_reference_id",user.id);
  form.set("line_items[0][price]",priceId); form.set("line_items[0][quantity]","1");
  for(const prefix of ["metadata","payment_intent_data[metadata]"]){form.set(`${prefix}[user_id]`,user.id);form.set(`${prefix}[skin_slug]`,skin.slug);form.set(`${prefix}[provider_product_id]`,priceId);}
  const stripeResponse=await fetch("https://api.stripe.com/v1/checkout/sessions",{method:"POST",headers:{Authorization:`Bearer ${stripeSecret}`,"Content-Type":"application/x-www-form-urlencoded"},body:form.toString()});
  const checkout=await stripeResponse.json().catch(()=>({}));
  if(!stripeResponse.ok||!checkout?.id||!checkout?.url||checkout.livemode!==false) return json({ok:false,code:"STRIPE_TEST_CHECKOUT_FAILED"},502);
  return json({ok:true,environment:"staging",provider:"stripe_test",checkout:{id:checkout.id,url:checkout.url},grantsEntitlement:false});
});

