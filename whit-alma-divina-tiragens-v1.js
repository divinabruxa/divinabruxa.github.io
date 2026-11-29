/** Capítulos relacionais de Cruz Celta e Mesa Real. Não sorteia nem altera acesso. */
import { WHIT_THEME_AXES } from './whit-alma-divina-base-v1.js';
import { WHIT_SPREADS } from './whit-alma-divina-posicoes-v1.js';
export const WHIT_SPREAD_NARRATIVE_VERSION='1.1.0';
const lower=s=>s.charAt(0).toLocaleLowerCase('pt-BR')+s.slice(1);
const unique=list=>[...new Set(list.filter(Boolean))];
const natural=list=>list.length<2?list.join(''):list.slice(0,-1).join(', ')+' e '+list.at(-1);
function ordered(layout){return [...layout.contexts].sort((a,b)=>a.position.index-b.position.index);}
function themes(contexts){const counts=new Map();for(const c of contexts)for(const t of c.card.themes)counts.set(t,(counts.get(t)||0)+1);return [...counts].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([t])=>WHIT_THEME_AXES[t]).filter(Boolean);}
function chapter({key,label,contexts,links=[],frame,closing}){
  if(!contexts.length)return null;
  const first=contexts[0],last=contexts.at(-1);
  const transition=unique(links.filter(l=>l.kind==='transition').map(l=>l.narrative)).slice(0,2);
  const contrasts=contexts.find(c=>['challenge','cost','hopeFear'].includes(c.position.role))||contexts.find(c=>c.card.themes.some(t=>['ruptura','conflito','incerteza','dor','apego'].includes(t)))||first;
  const dialogue=transition.length?transition.join(' '):`A força de ${first.card.strength} encontra a exigência de ${last.card.strength}. Essa aproximação pede cuidado com o risco de ${contrasts.card.tension}.`;
  const paragraphs=[
    `${frame} A imagem de abertura mostra que ${lower(first.card.scene)}. ${first.functionText} O conjunto deste capítulo convida a ${natural(themes(contexts))}; esses temas pertencem às imagens presentes, sem preencher as posições que ainda não foram reveladas.`,
    `${dialogue} O contraste não precisa ser resolvido por uma frase otimista. Pode indicar a diferença entre o que se deseja preservar e o que precisa de outra forma para continuar. A força de ${contrasts.card.strength} pede medida quando encontra o risco de ${contrasts.card.tension}.`,
    `${closing} Uma atitude a considerar é: ${lower(last.card.action)}. Compare essa proposta com as condições reais da pergunta. O valor do capítulo está em perceber uma relação e localizar um gesto possível, sem transformar a história em um resultado inevitável.`
  ];
  return {key,label,positions:contexts.map(c=>c.position.index),canonicalIds:contexts.map(c=>c.card.canonicalId),paragraphs,text:paragraphs.join('\n\n')};
}
function celtic(layout){
  const all=ordered(layout),select=ids=>all.filter(c=>ids.includes(c.position.index));
  const groups=[
    {key:'celtic-knot',label:'O nó central',ids:[0,1],frame:'O nó central reúne a situação presente e aquilo que a atravessa. A segunda imagem é uma tensão, não um anúncio de desastre.',closing:'Antes de procurar uma conclusão, observe o que essa tensão muda na forma de participar da situação.'},
    {key:'celtic-roots',label:'Raízes e movimento',ids:[2,3,4,5],frame:'Intenção, base, passado e movimento possível dialogam sem se tornarem uma biografia conhecida. O passado é uma função simbólica; o futuro é uma possibilidade.',closing:'Uma passagem ganha sentido quando reconhece o que oferece sustentação e o que está deixando de servir.'},
    {key:'celtic-direction',label:'Postura, vínculos e direção',ids:[6,7,8,9],frame:'Postura, ambiente, expectativas e direção mostram como uma escolha pode conversar com o contexto. A mesa não conhece pensamentos privados de outras pessoas.',closing:'A síntese recebe o percurso inteiro. Um conselho só se torna útil quando respeita a tensão da mesa e os limites da situação.'}
  ];
  return groups.map(g=>{
    const result=chapter({...g,contexts:select(g.ids),links:layout.links.filter(l=>g.ids.includes(l.fromPosition)&&g.ids.includes(l.toPosition))});
    if(!result)return null;
    const get=i=>all.find(c=>c.position.index===i);
    const segments=g.key==='celtic-roots'
      ? [get(2)&&`A intenção procura ${get(2).card.strength}.`,get(3)&&`Como base simbólica, ${lower(get(3).card.scene)}.`,get(4)&&`O padrão que se afasta evoca ${get(4).card.symbol}.`,get(5)&&`O movimento possível pede cuidado com ${get(5).card.tension}.`]
      : g.key==='celtic-direction'
      ? [get(6)&&`Uma postura a explorar encontra força em ${get(6).card.strength}.`,get(7)&&`No ambiente simbólico, ${lower(get(7).card.scene)}.`,get(8)&&`As expectativas pedem distinguir ${get(8).card.strength} do risco de ${get(8).card.tension}.`,get(9)&&`A direção reúne esse contraste numa proposta: ${lower(get(9).card.action)}.`]
      : [];
    if(segments.some(Boolean)){result.paragraphs.splice(1,0,segments.filter(Boolean).join(' '));result.text=result.paragraphs.join('\n\n');}
    return result;
  }).filter(Boolean);
}
function royal(layout){
  const all=ordered(layout),chapters=[];
  for(let row=1;row<=6;row++){
    const contexts=all.filter(c=>c.position.row===row);
    const positions=new Set(contexts.map(c=>c.position.index));
    const c=chapter({key:'royal-row-'+row,label:`Linha ${row} · os fios desta passagem`,contexts,
      links:layout.links.filter(l=>positions.has(l.fromPosition)&&positions.has(l.toPosition)),
      frame:`Nesta linha, ${contexts.length} ${contexts.length===1?'imagem foi revelada':'imagens foram reveladas'}. A linha é uma sequência espacial, sem representar um mês ou uma área fixa da vida.`,
      closing:'Observe como as imagens se aproximam ou mudam de tom ao longo da linha. A última casa não é um destino; participa do contraste e da direção deste capítulo.'});
    if(c)chapters.push(c);
  }
  const center=all.filter(c=>[32,45].includes(c.position.index));
  if(center.length)chapters.push(chapter({key:'royal-center',label:'O centro da mesa',contexts:center,
    links:layout.links.filter(l=>l.fromPosition===32&&l.toPosition===45),
    frame:'O centro geométrico fica entre duas linhas. As imagens efetivamente presentes ali oferecem um ponto de aproximação entre os fios da mesa; não representam uma autoridade superior às demais.',
    closing:'Compare o centro com os padrões das linhas antes de tratá-lo como a resposta principal.'}));
  const vertical=layout.links.filter(l=>l.toPosition-l.fromPosition===13);
  if(vertical.length){
    const strongest=vertical.find(l=>l.kind==='transition')||vertical.find(l=>l.kind==='contrast')||vertical[0];
    const selected=all.filter(c=>[strongest.fromPosition,strongest.toPosition].includes(c.position.index));
    chapters.push(chapter({key:'royal-crossings',label:'Relações entre as linhas',contexts:selected,links:[strongest],
      frame:'As vizinhanças verticais aproximam imagens de linhas diferentes. Uma relação selecionada ajuda a ler o contraste; ela não substitui as outras relações da mesa.',
      closing:`Neste ponto, as posições ${selected.map(c=>c.position.label).join(' e ')} dialogam espacialmente. Confira como esse diálogo se aproxima dos temas que reaparecem nas outras linhas.`}));
  }
  return chapters;
}
function enrichSpatialSpread(text,layout){
  if(!['cruz-celta','mesa-real'].includes(layout.spreadId))return text;
  const all=ordered(layout),total=layout.spreadId==='cruz-celta'?10:78,complete=all.length===total;
  const chapters=layout.spreadId==='cruz-celta'?celtic(layout):royal(layout);
  const themeText=natural(themes(all));
  const present=all.find(c=>c.position.index===0),obstacle=all.find(c=>c.position.index===1);
  const knot=present&&obstacle?`A situação encontra força em ${present.card.strength}, mas é atravessada pelo risco de ${obstacle.card.tension}.`:present?present.functionText:'';
  const summary=layout.spreadId==='cruz-celta'
    ? `A Cruz Celta reúne uma tensão central, suas raízes e uma direção possível. ${knot} ${complete?'As dez posições estão presentes.':'A história está em formação: '+all.length+' de dez posições foram reveladas.'} Os temas que atravessam a composição convidam a ${themeText}. ${text.tendencyText} ${text.counselText}`
    : `A Mesa Real reúne fios que precisam ser observados juntos. ${complete?'As 78 cartas estão presentes.':'A mesa está em formação: '+all.length+' de 78 cartas foram reveladas.'} Entre as imagens reveladas, os temas recorrentes convidam a ${themeText}. ${text.tendencyText} ${text.counselText}`;
  // Cada fio de linha contribui para a integração, sem transformar 78 cartas em 78 definições.
  const integration=layout.spreadId==='mesa-real'
    ? `Na leitura conjunta, ${chapters.filter(c=>c.key.startsWith('royal-row')).map(c=>`a linha ${c.key.split('-').at(-1)} convida a ${natural(themes(all.filter(x=>c.positions.includes(x.position.index))))}`).join('; ')}. Essas recorrências não apagam as diferenças de uma linha para outra. Elas ajudam a reconhecer onde um tema insiste, onde muda de expressão e onde encontra contraste. Uma predominância não define a personalidade de ninguém: descreve o repertório simbólico desta mesa.`
    : `Para integrar a Cruz Celta, não basta olhar apenas a posição final. O desafio modifica a forma de ler a situação; a base e o passado ajudam a explorar o que sustenta ou antecede o movimento; postura, ambiente e expectativas mostram o que precisa ser considerado antes de concluir. As posições ainda ocultas não recebem uma história inventada. Quando todas estiverem presentes, a direção poderá ser comparada ao percurso inteiro.`;
  const bridge=`A leitura profunda nasce dessa comparação. Se um capítulo parece pedir avanço e outro pede pausa, vale perguntar o que deve avançar e o que precisa de tempo. Duas necessidades podem coexistir sem que uma delas torne a outra falsa. A mente separa interpretação e evidência; o amor examina reciprocidade e limite; a atitude encontra escala possível; a espiritualidade dá linguagem à passagem. ${text.closing}`;
  const paragraphs=[...text.paragraphs,integration,bridge];
  const responses={...text.depthResponses,...Object.fromEntries(chapters.map(c=>[c.key,c.text]))};
  responses.complete=[text.symbolicNotice||'Uma história simbólica criada a partir do Tarot para inspirar reflexão.',...paragraphs].join('\n\n');
  return {...text,essence:'Ficção simbólica para reflexão. '+summary,paragraphs,story:paragraphs.join('\n\n'),depthResponses:responses,
    depthOptions:[...text.depthOptions.filter(o=>o.key!=='positions'),...chapters.map(c=>({key:c.key,label:c.label}))],
    chapters,spreadProfile:{version:WHIT_SPREAD_NARRATIVE_VERSION,total,revealed:all.length,complete,coveredCanonicalIds:all.map(c=>c.card.canonicalId),spatialRelations:layout.links.length}
  };
}

// Guias editoriais das quinze modalidades. Usam as posições existentes e não sorteiam cartas.
const GUIDE_DEFINITIONS={
  conselho:{name:'Conselho',frame:'Esta mesa procura um gesto proporcional ao agora. Uma carta oferece um foco de reflexão, sem resumir sua vida nem decidir por você.',question:'Qual gesto cabe nas suas condições e qual efeito você poderá observar?',actions:[0],groups:[['Um gesto com medida',[0],'A orientação precisa caber no tempo, nos recursos e nos limites disponíveis.']]},
  'tres-tempos':{name:'Três Tempos',frame:'Origem, agora e próximo movimento formam uma comparação entre padrões. O passado é uma lente simbólica, e a direção futura depende de condições; nenhuma dessas casas fornece uma biografia ou um acontecimento certo.',question:'O que do padrão de origem merece continuidade e o que precisa mudar para o próximo passo?',actions:[2],groups:[['O que chega ao presente',[0,1],'Compare o padrão de origem com a forma de participar agora, sem afirmar que a imagem descreve um passado conhecido.'],['O que pode mudar de direção',[1,2],'A possibilidade futura precisa responder ao presente, em vez de funcionar como promessa isolada.']]},
  'dois-caminhos':{name:'Dois Caminhos',frame:'As alternativas A e B são examinadas em paralelo: cada uma tem potência e desafio. A mesa oferece critérios de comparação; não classifica uma alternativa como destino superior e não transforma A numa etapa anterior a B.',question:'Qual custo você consegue sustentar e qual valor precisa permanecer nos dois caminhos?',actions:[5],groups:[['Você diante da escolha',[0],'Reconheça sua postura sem presumir que ela já determina a decisão.'],['A potência e o desafio de A',[1,2],'A potência deste caminho precisa ser observada junto do seu custo, sem ser comparada apenas ao melhor lado da outra alternativa.'],['A potência e o desafio de B',[3,4],'Examine esta alternativa com o mesmo cuidado usado em A. Ela não acontece depois de A: é uma possibilidade paralela.'],['Um critério para comparar',[5],'O critério orienta sua reflexão sobre as alternativas; a carta não escolhe nem garante o resultado de nenhuma delas.']]},
  'cruz-celta':{name:'Cruz Celta',frame:'A situação recebe sentido ao ser atravessada pelo desafio e relacionada às raízes, à postura e à direção. O conjunto não conhece seu passado nem o pensamento de outras pessoas; suas dez funções são lentes simbólicas.',question:'Que direção respeita o desafio central sem apagar a base e os limites que a mesa apresenta?',actions:[9],groups:[],integration:'chapters'},
  'mesa-real':{name:'Mesa Real',frame:'A leitura parte de seis linhas de treze cartas e de suas relações espaciais. A presença de todo o baralho torna as contagens globais iguais entre mesas completas: o que precisa ser comparado é a distribuição, a vizinhança e a posição de cada imagem.',question:'Que relação entre regiões da mesa ajuda a localizar uma atitude possível, sem reduzir 78 cartas a uma palavra dominante?',actions:[],groups:[],integration:'chapters'},
  'amor-relacao':{name:'Amor & Relação',frame:'A mesa examina sua participação, o espaço do encontro, as necessidades e os limites. A casa da outra presença é uma imagem para investigar a dinâmica; não revela sentimentos privados nem confirma reciprocidade.',question:'Que atitude observável permite cuidar do vínculo sem abandonar uma necessidade ou ultrapassar um limite?',actions:[6,5],groups:[['Participar e encontrar',[0,1,2],'A aproximação depende de espaço para duas presenças. Nenhuma carta permite concluir o que a outra pessoa sente.'],['Cuidar sem se apagar',[3,4,5],'Uma necessidade pode receber atenção sem tornar o desafio uma culpa ou converter cuidado em controle.'],['O próximo gesto do vínculo',[6],'O gesto deve ser proporcional à reciprocidade observável e aos limites efetivamente comunicados.']]},
  'vinculo-percepcoes':{name:'Vínculo & Percepções',frame:'Percepção, observação, ambiguidade e projeção possível precisam permanecer distintas. A casa do observável formula uma verificação: a carta não fornece um fato sobre outra pessoa.',question:'O que você pode verificar numa conversa ou atitude, e o que precisa continuar sendo uma hipótese?',actions:[6,5],groups:[['Separar impressão de evidência',[0,1,2],'A percepção é experiência subjetiva; observar pede informação real; a ambiguidade não deve ser preenchida por suspeita.'],['Reconhecer sua parte na dinâmica',[3,4],'Uma projeção possível é pergunta para reflexão, não diagnóstico. A dinâmica compartilhada precisa ser conferida com quem participa dela.'],['Converter clareza em cuidado',[5,6],'O limite protege enquanto a conversa procura clareza; não autoriza vigilância, investigação íntima ou exigência de resposta.']]},
  'trabalho-vocacao':{name:'Trabalho & Vocação',frame:'Talento, valor e oportunidade são examinados junto do desafio e dos recursos a desenvolver. Uma possibilidade profissional precisa de condições verificáveis; a leitura não promete emprego, reconhecimento ou sucesso.',question:'Que habilidade e condição concreta podem sustentar um próximo passo profissional possível?',actions:[6,5],groups:[['Talento com direção',[0,1,2],'Uma capacidade ganha propósito quando conversa com a situação e com um valor que você deseja preservar.'],['Do obstáculo ao aprendizado',[3,4],'O recurso a desenvolver precisa responder ao desafio, sem transformar dificuldade em medida do seu valor.'],['Experimentar uma oportunidade',[5,6],'Uma oportunidade é hipótese a investigar: confira requisitos, acordos e condições antes de assumir um compromisso.']]},
  'dinheiro-recursos':{name:'Dinheiro & Recursos',frame:'A mesa aproxima disponibilidade, vazamento, prioridade e ação responsável. Recursos simbolizados não são saldo real, e nenhuma carta oferece previsão de ganho ou recomendação de investimento.',question:'O que é prioritário com os recursos confirmados, e qual compromisso precisa ser conferido antes de decidir?',actions:[4,5],groups:[['Reconhecer disponibilidade e tensão',[0,1,2],'Separe os recursos que de fato existem da expectativa de que eles apareçam. A imagem de vazamento sugere algo a conferir, não uma despesa conhecida.'],['Dar critério ao uso dos recursos',[3,4,5],'A ação precisa respeitar a prioridade e um critério verificável. O conselho simbólico não substitui conferir números, custos e compromissos reais.']]},
  'sombra-integracao':{name:'Sombra & Integração',frame:'A mesa pergunta como um modo de proteção pode ser reconhecido e revisto com cuidado. Não identifica trauma, causa oculta, diagnóstico ou culpa: padrões só devem ser aproximados daquilo que você reconhece na sua experiência.',question:'Que proteção ainda tem utilidade e que ajuste pode reduzir seu custo sem desrespeitar seus limites?',actions:[6,5],groups:[['Reconhecer sem se condenar',[0,1,2,3],'O contexto e a proteção possível são examinados junto do custo atual, sem afirmar uma origem psicológica que não foi contada.'],['Integrar com apoio e medida',[4,5,6],'Um recurso consciente precisa de limite e escala. Integração não exige se expor a situações inseguras nem resolver tudo sozinho.']]},
  'ciclo-12-meses':{name:'Ciclo de 12 Meses',frame:'Cada mês recebe um tema simbólico para reflexão, e não um evento agendado. As passagens podem ajudar a organizar atenção e revisões pessoais sem estabelecer uma previsão para o calendário.',question:'Que tema você deseja acompanhar e quando revisará suas condições reais, sem esperar um acontecimento prometido?',actions:[],groups:[['Primeiras três passagens',[0,1,2],'Compare os primeiros temas como perguntas de acompanhamento, sem transformar um símbolo em notícia futura.'],['Segunda parte do percurso',[3,4,5],'Uma mudança de tom convida a rever a atenção, não a prever o que acontecerá nestes meses.'],['Terceira parte do percurso',[6,7,8],'A sequência simbólica permite comparar necessidades sem impor um calendário de resultados.'],['Últimas três passagens',[9,10,11],'O fechamento procura um critério de revisão do ciclo; a última carta não determina como o ano terminará.']]},
  'mandala-ano':{name:'Mandala do Ano',frame:'O centro oferece um eixo de comparação com doze casas temáticas. Elas coexistem: uma casa não causa automaticamente a seguinte. A mandala propõe perguntas para o ciclo sem anunciar eventos nem definir quem você é.',question:'Como o tema central pode conversar com necessidades de áreas diferentes sem exigir a mesma resposta para todas?',actions:[],groups:[['O eixo que reúne sem dominar',[0],'O centro é referência de comparação, sem anular as diferenças das outras casas.'],['Presença, recursos, expressão e raízes',[1,2,3,4],'Estas áreas pedem cuidados distintos e coexistentes. A ligação relevante é com o centro, não uma cronologia entre as casas.'],['Criação, cotidiano, relações e transformação',[5,6,7,8],'Compare como o mesmo eixo encontra necessidades diferentes de expressão, convivência e limite.'],['Horizontes, vocação, comunidade e interior',[9,10,11,12],'O que se procura realizar pode ser examinado junto da participação coletiva e da necessidade de vida interior.']]},
  'arvore-da-vida':{name:'Árvore da Vida',frame:'Neste arranjo simbólico do site, intenção, expansão, limite e integração são aproximados da manifestação. As esferas oferecem funções de reflexão; a leitura não confere autoridade espiritual nem comprova uma missão predestinada.',question:'Que ajuste entre expansão e limite permite dar forma responsável à intenção?',actions:[9],groups:[['Dar forma à intenção',[0,1,2],'Uma intenção precisa de impulso e entendimento, em vez de se justificar apenas pela intensidade com que aparece.'],['Medir a expansão',[3,4,5],'Oportunidade e limite se encontram na integração; ampliar sem medida pode perder sustentação, e conter tudo pode impedir uma tentativa.'],['Levar ao cotidiano',[6,7,8,9],'Desejo, linguagem e vínculo participam da manifestação como escolhas e relações concretas, sem garantia de realização sobrenatural.']]},
  'proposito-caminho':{name:'Propósito & Caminho',frame:'Dom, valor, experiência e desapego são relacionados a um próximo passo. Propósito pode mudar de expressão ao longo da vida; a mesa não fixa uma identidade nem exige que você prove uma missão.',question:'Qual passo permite experimentar um valor seu sem exigir uma resposta definitiva sobre toda a vida?',actions:[6],groups:[['Dom e valor em movimento',[0,1,2],'Uma capacidade ganha direção ao encontrar um valor que você reconhece, sem se tornar obrigação de realizar algo grandioso.'],['Aprender e deixar espaço',[3,4],'A experiência é uma lente de aprendizado, não uma biografia conhecida. Desapego pode ser um ajuste, sem impor uma ruptura.'],['Receber apoio e experimentar',[5,6],'Apoio precisa ser verificado e o próximo passo pode ser pequeno. Você não precisa descobrir sozinho um destino inteiro antes de agir.']]},
  'cura-emocional':{name:'Cura Emocional',frame:'Aqui, cura nomeia uma reflexão de cuidado emocional, não um resultado clínico. A mesa não diagnostica nem substitui acompanhamento profissional; oferece linguagem para necessidades, recursos e limites possíveis.',question:'Que cuidado cabe no agora e que apoio humano pode ajudar se o sofrimento estiver difícil de sustentar?',actions:[5,4],groups:[['Escutar a emoção e a necessidade',[0,1],'Uma emoção não é defeito a eliminar. A necessidade sugerida deve ser comparada ao que você reconhece, sem uma explicação imposta.'],['Aproximar recurso e apoio',[2,3],'O recurso interno não elimina a possibilidade de companhia. O apoio externo é algo a procurar e verificar, sem presumir que esteja disponível.'],['Proteger o cuidado possível',[4,5],'Um limite proporcional pode permitir cuidado sem exigir exposição ou melhora imediata. Quando necessário, apoio profissional faz parte dessa possibilidade.']]}
};
function freezeGuide(value){if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.values(value).forEach(freezeGuide);Object.freeze(value);}return value;}
export const WHIT_METHOD_GUIDES=freezeGuide(GUIDE_DEFINITIONS);
function methodSection(layout,[title,positions,purpose],index){
  const contexts=positions.map(i=>layout.contexts.find(c=>c.position.index===i)).filter(Boolean);
  if(!contexts.length)return null;
  const ids=new Set(contexts.map(c=>c.position.index));
  const links=layout.links.filter(l=>ids.has(l.fromPosition)&&ids.has(l.toPosition));
  const phrases=contexts.map((c,i)=>{
    const role=c.position.role;
    const anchor=i===0?'Nesta parte da mesa':i===1?'Em diálogo com essa imagem':'O conjunto também recebe outra exigência';
    if(['challenge','cost'].includes(role))return `${anchor}, o lugar de ${c.position.lens} pede examinar ${c.card.tension}. A força de ${c.card.strength} precisa ser medida por esse custo.`;
    if(['counsel','boundary'].includes(role))return `${anchor}, o lugar de ${c.position.lens} propõe uma atitude: ${lower(c.card.action)}. Ela deve responder às necessidades da mesa e às condições reais.`;
    if(role==='future')return `${anchor}, como possibilidade de movimento, ${lower(c.card.scene)}. O risco de ${c.card.tension} é um cuidado a observar, sem garantir um acontecimento.`;
    if(['environment','observation','projection','ambiguity'].includes(role))return `${anchor}, na lente de ${c.position.lens}, ${lower(c.card.scene)}. Essa imagem formula uma questão a conferir e não uma informação sobre outra pessoa.`;
    if(role==='past')return `${anchor}, como antecedente simbólico, ${lower(c.card.scene)}. A experiência pode ser comparada a esse padrão, sem afirmar que ele aconteceu.`;
    return `${anchor}, na lente de ${c.position.lens}, ${lower(c.card.scene)}. Ela oferece ${c.card.strength} e pede atenção ao risco de ${c.card.tension}.`;
  });
  const connective=links.length?`Entre as funções presentes, as relações ajudam a comparar: ${links.slice(0,2).map(l=>l.narrative).join(' ')}`:'Esta função participa da reflexão sem impor uma sequência causal às demais. Compare sua necessidade com o contexto que você reconhece.';
  return {key:'method-'+index,title,positions:contexts.map(c=>c.position.index),text:[purpose,phrases.join(' '),connective].join(' ')};
}
function applyMethodGuide(text,layout){
  const guide=WHIT_METHOD_GUIDES[layout.spreadId];
  if(!guide)return text;
  const all=ordered(layout),definition=WHIT_SPREADS[layout.spreadId],total=definition.positions.length;
  const complete=all.length===total;
  const sections=guide.groups.map((group,i)=>methodSection(layout,group,i)).filter(Boolean);
  const status=complete?(total===1?'A posição está presente.':`As ${total} posições estão presentes.`):`Leitura parcial: ${all.length} de ${total} posições reveladas. As casas ocultas não recebem uma história.`;
  const action=guide.actions.map(i=>all.find(c=>c.position.index===i)).find(Boolean);
  const tension=all.find(c=>['challenge','cost','boundary'].includes(c.position.role));
  let practice=action
    ? `${action.card.action}. Na tiragem ${guide.name}, essa proposta precisa respeitar ${tension?`o cuidado com ${tension.card.tension}`:'as condições que você consegue verificar'}. ${guide.question}`
    : guide.actions.length
    ? `A casa que orienta o gesto desta modalidade ainda não foi revelada. Por enquanto, observe a imagem de ${all[0].card.symbol}, sem completar a direção com uma carta oculta. ${guide.question}`
    : `${guide.question} Uma forma de começar é escolher uma necessidade que você reconhece e verificar suas condições antes de agir. A distribuição simbólica não determina uma decisão.`;
  if(layout.spreadId==='dois-caminhos'){
    const branch=(label,power,risk)=>{
      const a=all.find(c=>c.position.index===power),b=all.find(c=>c.position.index===risk);
      if(a&&b)return `No caminho ${label}, a potência de ${a.card.strength} precisa ser comparada ao custo de ${b.card.tension}.`;
      if(a)return `No caminho ${label}, a potência de ${a.card.strength} está presente; seu desafio ainda não foi revelado.`;
      if(b)return `No caminho ${label}, foi revelado o risco de ${b.card.tension}; sua potência ainda não foi revelada.`;
      return `O caminho ${label} ainda não tem cartas reveladas para comparação.`;
    };
    practice=[branch('A',1,2),branch('B',3,4),action?`Como critério simbólico, ${lower(action.card.action)}.`:'A casa do critério ainda não foi revelada.',guide.question].join(' ');
  }
  const methodText=[guide.frame,status,...sections.map(s=>s.text),practice].join('\n\n');
  const oldAction=text.depthResponses.action;
  const actionText=oldAction+'\n\n'+practice;
  const paragraphs=[guide.frame,...text.paragraphs.map(p=>p===oldAction?actionText:p),...sections.map(s=>s.text)];
  const responses={...text.depthResponses,action:actionText,method:methodText};
  responses.complete=[text.symbolicNotice||'Leitura simbólica para reflexão.',...paragraphs].join('\n\n');
  return {...text,title:guide.name+' · '+text.title,essence:text.essence+' '+status+' '+guide.frame,
    paragraphs,story:paragraphs.join('\n\n'),counselText:practice,
    depthResponses:responses,depthOptions:[...text.depthOptions,{key:'method',label:'O sentido desta tiragem'}],
    methodSections:sections,methodProfile:{version:WHIT_SPREAD_NARRATIVE_VERSION,id:layout.spreadId,total,revealed:all.length,complete,integration:guide.integration||'positions',coveredPositions:[...new Set(sections.flatMap(s=>s.positions))]}
  };
}

export function enrichWhitSpread(text,layout,{scope}={}){
  if(scope==='biblioteca')return text;
  return applyMethodGuide(enrichSpatialSpread(text,layout),layout);
}
