/** Ações locais explícitas: nunca transmite registros ou credenciais. */
export function createPrivateMemoryPanel({storage,getRecords,compose,onDataChange,announce}){
  const root=document.createElement('section');
  root.className='private-memory';root.setAttribute('aria-label','Memória e privacidade');
  document.querySelector('#journal .journal-layout').before(root);
  let armed=false,timer=0;
  const node=(tag,text)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el;};
  function action(text,fn){const b=node('button',text);b.type='button';b.addEventListener('click',fn);return b;}
  function render(){
    armed=false;clearTimeout(timer);root.replaceChildren();
    const title=node('h2','Memória das consultas');
    const status=node('p',storage.scope()==='locked'?'Confirmando sua conta. Os registros estão recolhidos.':storage.scope()==='account'?'Este perfil de conta · somente neste navegador.':'Visitante · somente neste navegador.');
    const note=node('p','Diário, conversa da Whit, progresso e leituras ficam separados por perfil neste aparelho. Não há sincronização nem criptografia: quem usa este navegador pode acessar dados locais. Em aparelhos compartilhados, exporte uma cópia e apague seus registros ao terminar.');
    const feedback=node('p');feedback.setAttribute('role','status');
    const controls=node('div');controls.className='private-memory__actions';
    const exportButton=action('Exportar memória deste perfil',()=>{
      try{const data=storage.exportCurrent(),url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),link=node('a');link.href=url;link.download='divina-bruxa-memoria-'+new Date().toISOString().slice(0,10)+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);feedback.textContent='Download preparado. O arquivo contém textos pessoais; guarde-o com cuidado.';}catch{feedback.textContent='Não foi possível preparar a exportação agora.';}
    });
    const copyButton=action('Copiar registros do visitante para esta conta',()=>{
      try{const result=storage.importGuest();onDataChange();const feedback=root.querySelector('[role=status]');feedback.textContent=`${result.copied} registros copiados; ${result.conflicts} já existentes preservados; ${result.errors} falhas. Os originais do visitante foram mantidos.`;announce(feedback.textContent);}catch{feedback.textContent='Entre na conta e aguarde a confirmação da identidade.';}
    });
    copyButton.hidden=storage.scope()!=='account';
    const erase=action('Apagar memória deste perfil',()=>{
      if(!armed){armed=true;erase.textContent='Confirmar: apagar todos os registros deste perfil';feedback.textContent='Esta ação remove Diário, rascunhos, conversa, progresso, cartas e histórico deste perfil neste navegador. Exporte antes se quiser uma cópia.';timer=setTimeout(()=>{armed=false;erase.textContent='Apagar memória deste perfil';},7000);return;}
      try{const result=storage.clearCurrent();onDataChange();const feedback=root.querySelector('[role=status]');feedback.textContent=`${result.removed} registros removidos; ${result.errors} falhas.${result.errors?' A exclusão não foi concluída no aparelho.':' Outros perfis foram preservados.'}`;announce(feedback.textContent);}catch{feedback.textContent='Aguarde confirmar sua identidade.';}
    });
    for(const b of [exportButton,copyButton,erase]){b.disabled=storage.scope()==='locked';controls.append(b);}
    root.append(title,status,note,controls,feedback);
    if(storage.scope()==='locked')return;
    const records=getRecords();
    const description=node('p',records.length?`${records.length} leituras disponíveis. As tiragens são arquivadas quando todas as posições são reveladas. O histórico conserva até oito tiragens e oito sequências; exporte para guardar uma cópia.`:'As leituras concluídas aparecerão aqui. Você decide o que transformar em registro do Diário.');root.append(description);
    for(const record of [...records].reverse()){
      const details=node('details');const reading=record.reading;
      details.append(node('summary',`${record.label} · ${reading.title}`));
      let loaded=false;
      details.addEventListener('toggle',()=>{
      if(!details.open||loaded)return;loaded=true;
      if(record.question)details.append(node('p','Pergunta registrada: '+record.question));
      details.append(node('p',record.cardNames.join(' · ')),node('p',reading.essence));
      if(record.persisted===false)details.append(node('p','Memória temporária nesta aba; não foi possível salvar no aparelho.'));
      const full=node('details');full.append(node('summary','Ler consulta completa'));const text=node('p',reading.depthResponses?.complete||reading.story);text.className='private-memory__reading';full.append(text);details.append(full);
      const options=Array.isArray(reading.depthOptions)?reading.depthOptions:[];
      for(const option of options.filter(o=>o.key!=='complete'&&typeof reading.depthResponses?.[o.key]==='string')){
        const depth=node('details');depth.append(node('summary',option.label));const content=node('p',reading.depthResponses[option.key]);content.className='private-memory__reading';depth.append(content);details.append(depth);
      }
      details.append(action('Preparar reflexão no Diário',()=>compose({title:reading.title,body:[record.label,record.question?'Minha pergunta: '+record.question:'',record.cardNames.join(' · '),reading.essence,'Minha reflexão:'].filter(Boolean).join('\n\n'),tags:['tarot','reflexão']})));
      });
      root.append(details);
    }
  }
  render();return Object.freeze({render});
}
