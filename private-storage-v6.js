/** Separação local de dados por perfil. Não autentica, não criptografa e não acessa a rede. */
const PREFIX='divina-bruxa.private.v6.';
const FIXED=new Set(['divina-bruxa-3.tarot-livre.v1','divina-bruxa-3.tiragem-atual.v1','divina-bruxa-3.diario.entradas.v1','divina-bruxa-3.diario.rascunho.v1','divina-bruxa-3.escola.progresso.v1','divina-bruxa-3.whit.conversa-local.v11','divina-bruxa-3.whit.materia.v1','divina-bruxa-3.whit.espirito.v1','divina-bruxa.whit.tarot.sequence.history.v1','divina-bruxa.whit.consultations.history.v1']);
export function privateDataKey(key){return typeof key==='string'&&(FIXED.has(key)||/^divina-bruxa-3\.carta-do-dia\.\d{4}-\d{2}-\d{2}(?:\.arbitrio-seed\.v1)?$/.test(key)||/^divina-bruxa\.whit\.daily\.snapshot\.v1\.\d{4}-\d{2}-\d{2}$/.test(key)||/^divina-bruxa-3\.tiragem\.[a-z0-9-]+\.v1(?:\.arbitrio-seed\.v1)?$/.test(key));}
export function createPrivateStorage(backing){
  let owner='locked',revision=0;
  const memory=new Map(),failed=new Set();
  const scopePrefix=who=>PREFIX+who+'.';
  const physical=(who,key)=>scopePrefix(who)+encodeURIComponent(key);
  const requireKey=key=>{if(!privateDataKey(key))throw new TypeError('Chave fora da memória privada.');};
  function read(who,key){
    if(who==='locked')return null;
    const path=physical(who,key);
    if(failed.has(path)&&memory.has(path))return memory.get(path);
    try{
      const raw=backing.getItem(path);
      if(raw!==null){const envelope=JSON.parse(raw);if(envelope?.schema!==1||!(envelope.value===null||typeof envelope.value==='string'))throw Error('Registro local inválido.');memory.set(path,envelope.value);return envelope.value;}
      // Dados anteriores pertencem ao espaço de visitante, nunca a uma conta automaticamente.
      const legacy=who==='guest'?backing.getItem(key):null;memory.set(path,legacy);return legacy;
    }catch{return memory.get(path)??null;}
  }
  function write(who,key,value){
    if(who==='locked')throw Error('A identidade local ainda está sendo confirmada.');
    const path=physical(who,key);memory.set(path,value);
    try{backing.setItem(path,JSON.stringify({schema:1,value}));failed.delete(path);}catch{failed.add(path);throw Error('Não foi possível persistir neste aparelho.');}
  }
  function keys(who){
    const result=new Set();
    const inspect=path=>{
      if(typeof path!=='string')return;
      if(path.startsWith(scopePrefix(who))){try{const key=decodeURIComponent(path.slice(scopePrefix(who).length));if(privateDataKey(key))result.add(key);}catch{}}
      if(who==='guest'&&privateDataKey(path))result.add(path);
    };
    try{for(let i=0;i<backing.length;i++)inspect(backing.key(i));}catch{}
    for(const path of memory.keys())inspect(path);
    return [...result].sort();
  }
  return Object.freeze({
    getItem(key){requireKey(key);return read(owner,key);},
    setItem(key,value){requireKey(key);if(typeof value!=='string')throw TypeError('Valor local inválido.');write(owner,key,value);},
    removeItem(key){requireKey(key);write(owner,key,null);},
    setOwner(userId){const next=userId===null?'guest':typeof userId==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)?'account-'+userId.toLowerCase():'locked';if(next===owner)return false;owner=next;revision++;return true;},
    scope:()=>owner==='locked'?'locked':owner==='guest'?'guest':'account',
    revision:()=>revision,
    persisted:()=>!keys(owner).some(key=>failed.has(physical(owner,key))),
    exportCurrent(){if(owner==='locked')throw Error('Aguarde confirmar a identidade.');return {schema:'divina-bruxa-private-v6',exportedAt:new Date().toISOString(),profile:owner==='guest'?'visitante':'conta-local',records:Object.fromEntries(keys(owner).map(key=>[key,read(owner,key)]).filter(([,value])=>value!==null))};},
    importGuest(){
      if(!owner.startsWith('account-'))throw Error('Abra uma conta para copiar dados do visitante.');
      let copied=0,conflicts=0,errors=0;
      for(const key of keys('guest')){const value=read('guest',key);if(value===null)continue;if(read(owner,key)!==null){conflicts++;continue;}try{write(owner,key,value);copied++;}catch{errors++;}}
      revision++;return {copied,conflicts,errors};
    },
    clearCurrent(){
      if(owner==='locked')throw Error('Aguarde confirmar a identidade.');let removed=0,errors=0;
      for(const key of keys(owner)){const path=physical(owner,key);memory.set(path,null);try{if(owner==='guest')backing.removeItem(key);backing.removeItem(path);failed.delete(path);removed++;}catch{failed.add(path);errors++;}}
      revision++;return {removed,errors};
    }
  });
}
