/* Divina Bruxa 4.2.1 · Lançamento público. */
const CACHE = 'divina-bruxa-3-shell-20261129-validacao-8';
const PREFIX = 'divina-bruxa-';
const CORE = [
  './icon-192.png', './icon-512.png', './icon-maskable-192.png', './icon-maskable-512.png', './icon-180.png', './icon-32.png', './favicon.ico',
  './experiencia-movel-v7.css', './interface-acessivel-v7.js',
  './private-storage-v6.js', './private-memory-panel-v6.js', './private-memory-v6.css',
  './whit-carta-do-dia-conteudo-v1.js',
  './whit-alma-divina-experiencia-v1.css', './whit-alma-divina-tiragens-v1.js', './whit-alma-divina-sessoes-v1.css', './whit-alma-divina-sessoes-v1.js', './whit-alma-divina-voz-v1.js', './whit-alma-divina-utils-v1.js', './whit-alma-divina-core-v1.js', './whit-alma-divina-base-v1.js', './whit-alma-divina-posicoes-v1.js', './whit-alma-divina-relacoes-v1.js',
  './index.html', './styles.css', './app.js', './manifest.webmanifest', './assets/orbe.webp',
  './orb-engine-v68.js', './living-universe-core-v524.js', './living-universe-core-v524.css', './skins-world-v301.js',
  './divina-orb-thumb-v1.webp', './divina-universe-retina-v523.webp', 
  './whit-world-v401.js',
  './data/cards.js', './data/config.js', './data/consultations.js', './data/library.js', './data/media.js',
  './data/plans.js', './school-data-v322.js', './data/skins.js', './data/store.js', './data/worlds.js',
  './routes.js', './lib/daily-card.js', './lib/tarot-state.js', './premium-entitlement-v310.js', './spread-state-v310.js',
  './account-world-v6.js', './worlds/consultations.js', './journal-world-v6.js', './worlds/library.js',
  './worlds/music.js', './premium-world-v310.js', './school-world-v322.js',
  './worlds/store.js', './videos-world-v311.js'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE.map(path=>new Request(new URL(path,self.location.href||self.location.origin+'/'),{cache:'reload'})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

// Cache indisponível ou cheio não deve bloquear uma resposta válida da rede.
async function openCache(){try{return await caches.open(CACHE);}catch{return null;}}
// Apenas caminhos do núcleo e somente o parâmetro público v compartilham a cópia.
let coreURLs=null;
function coreCacheKey(request){
  try{
    const base=self.location.href||self.location.origin+'/';
    const url=new URL(typeof request==='string'?request:request.url,base);
    if([...url.searchParams.keys()].some(key=>key!=='v'))return null;
    url.search='';url.hash='';
    if(!coreURLs)coreURLs=new Set(CORE.map(path=>new URL(path,base).href));
    return coreURLs.has(url.href)?url.href:null;
  }catch{return null;}
}
async function cachedResponse(cache,request){
  try{
    const exact=await cache?.match(request);if(exact)return exact;
    const key=coreCacheKey(request);return key?await cache?.match(key):undefined;
  }catch{return undefined;}
}
async function rememberResponse(cache,request,response){
  if(!cache||!response.ok||/\b(?:private|no-store)\b/i.test(response.headers.get('Cache-Control')||''))return;
  try{await cache.put(coreCacheKey(request)||request,response.clone());}catch{}
}
async function networkFirst(request) {
  const cache = await openCache();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(new Request(request, { cache:'no-store', signal:controller.signal }));
    if(response.ok)await rememberResponse(cache,request,response);
    if(response.status>=500)return (await cachedResponse(cache,request))||response;
    return response;
  } catch {
    return (await cachedResponse(cache,request)) || (request.mode === 'navigate' ? (await cachedResponse(cache,'./index.html')) || Response.error() : Response.error());
  } finally { clearTimeout(timeout); }
}
async function assetCache(request) {
  const cache = await openCache();
  const cached = await cachedResponse(cache,request);
  if(cached)return cached;
  const response = await fetch(request);
  await rememberResponse(cache,request,response);
  return response;
}
function publicCacheRequest(request,url){
  if(request.method!=='GET'||url.origin!==self.location.origin||request.headers.has('Authorization'))return false;
  if(/^\/(?:auth|rest|functions)\/v1(?:\/|$)/.test(url.pathname))return false;
  return !['access_token','refresh_token','token','code'].some(key=>url.searchParams.has(key));
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (!publicCacheRequest(request,url)) return;
  const code = request.mode === 'navigate' || /\.(?:html?|js|mjs|css|json|webmanifest)$/i.test(url.pathname);
  const onDemandAsset = /\/assets\/(?:cards|skins)\//.test(url.pathname);
  if (code) event.respondWith(networkFirst(request));
  else if (onDemandAsset || coreCacheKey(request)) event.respondWith(assetCache(request));
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
