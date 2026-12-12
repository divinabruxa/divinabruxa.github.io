/** Catálogo proposto do Império das Realidades. Centavos BRL; não autoriza vendas.
 * A API comercial deverá carregar esta mesma fonte no servidor e persistir
 * a versão/preço de cada pedido. Importar no navegador nunca concede acesso.
 */
import { SPREAD_LIST } from './spread-state-v310.js';
const freeze = value => {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
};
export const COMMERCE_VERSION = 'imperio-proposta-20261212-v1';
export const COMMERCE_POLICY = freeze({
  currency:'brl', timezone:'America/Sao_Paulo', status:'awaiting_owner_price_approval',
  realBilling:false, checkoutEnabled:false, subscriptionsEnabled:false,
  whitCredits:{luna:1,terra:10,sol:null}, premiumIncludesAI:false,
  preserveExistingPurchases:true
});
// Preços das modalidades adicionais são propostas, não novas modalidades.
const spreadPrices = freeze({
  conselho:490, 'tres-tempos':990, 'dois-caminhos':1990, 'cruz-celta':2990,
  'mesa-real':4990, 'amor-relacao':1990, 'vinculo-percepcoes':1990,
  'trabalho-vocacao':1990, 'dinheiro-recursos':1990, 'sombra-integracao':1990,
  'ciclo-12-meses':2990, 'mandala-ano':2990, 'arvore-da-vida':2990,
  'proposito-caminho':1990, 'cura-emocional':1990
});
const product = (sku,name,priceCents,kind,extra={}) => ({
  sku,name,priceCents,kind,currency:'brl',saleEnabled:false,...extra
});
export const COMMERCE_PRODUCTS = freeze([
  product('carta-do-dia','Carta do Dia',290,'daily',{cards:1,premiumIncluded:true,repeat:'same_account_brasilia_day'}),
  ...SPREAD_LIST.map(spread => product(`tiragem-${spread.id}`,spread.name,spreadPrices[spread.id],'spread',{
    spreadId:spread.id,cards:spread.positions.length,premiumIncluded:true
  })),
  product('premium-vitalicio','Divina Bruxa Premium',19990,'lifetime',{
    entitlement:'premium_lifetime',benefits:['traditional_spreads','daily_card','school','advanced_library','advanced_diary'],
    blocker:'confirm_legacy_rights_and_server_entitlement'
  }),
  product('orbe-ia','Orbe IA',8990,'subscription',{credits:400,interval:'month',blocker:'measure_real_ai_costs_and_subscription_lifecycle'}),
  ...[[200,3990],[600,9990],[1500,19990]].map(([credits,price])=>product(`creditos-${credits}`,`${credits} créditos`,price,'credits',{credits,blocker:'atomic_ledger_and_ai_costs'})),
  product('pergunta-direta','Pergunta particular',5000,'human',{blocker:'duration_availability_booking_terms'}),
  product('carta-conselho','Conselho particular',15000,'human',{blocker:'duration_availability_booking_terms'}),
  product('leitura-mentes','Leitura simbólica de relacionamentos',20000,'human',{
    legacyId:true,blocker:'duration_availability_booking_terms',notice:'Não acessa pensamentos ou fatos privados de terceiros.'
  }),
  product('mesa-real-profissional','Mesa Real particular tradicional',25000,'human',{blocker:'duration_availability_booking_terms'}),
  product('experiencia-exclusiva','Experiência particular exclusiva Divina Bruxa',500000,'human',{
    blocker:'define_real_duration_content_conditions_availability_and_differences'
  }),
  product('clube-estrelas','Clube das Estrelas',1990,'subscription',{interval:'month',blocker:'deliverable_content_and_subscription_lifecycle'}),
  ...[
    ['ebook-iniciacao','E-book de introdução ao tarot',2990],
    ['guia-maiores','Guia completo dos Arcanos Maiores',4990],
    ['diario-digital','Diário Celestial digital',3990],
    ['manual-avancado','Manual avançado de interpretação',7990]
  ].map(([sku,name,price])=>product(sku,name,price,'download',{blocker:'finish_review_and_secure_file_delivery'}))
]);
export const commerceProduct = sku => COMMERCE_PRODUCTS.find(item=>item.sku===sku) ?? null;
export function assertCommerceCatalog(){
  const skus = COMMERCE_PRODUCTS.map(p=>p.sku);
  if(new Set(skus).size!==skus.length)throw new Error('duplicate_sku');
  for(const p of COMMERCE_PRODUCTS){
    if(!Number.isSafeInteger(p.priceCents)||p.priceCents<=0)throw new Error('invalid_price');
    if(p.currency!=='brl')throw new Error('invalid_currency');
  }
  if(COMMERCE_PRODUCTS.filter(p=>p.kind==='spread').length!==SPREAD_LIST.length)throw new Error('missing_spread');
  return true;
}
assertCommerceCatalog();
