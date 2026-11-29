/** Resolução de URLs públicas para verificações locais, sem confundir query/hash com nome de arquivo. */
export function localResourcePath(raw,from='index.html'){
  if(typeof raw!=='string'||!raw||raw.startsWith('#'))return null;
  const base=new URL(from,'https://divinabruxa.com.br/'),url=new URL(raw,base);
  if(url.origin!==base.origin)return null;
  return decodeURIComponent(url.pathname).replace(/^\//,'')||'index.html';
}
