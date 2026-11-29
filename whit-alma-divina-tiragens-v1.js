/** Capítulos relacionais de Cruz Celta e Mesa Real. Não sorteia nem altera acesso. */
import { WHIT_SPREADS } from './whit-alma-divina-posicoes-v1.js';
export const WHIT_SPREAD_NARRATIVE_VERSION='1.2.0';
const lower=s=>s.charAt(0).toLocaleLowerCase('pt-BR')+s.slice(1);
function ordered(layout){return [...layout.contexts].sort((a,b)=>a.position.index-b.position.index);}
function contextAt(layout,index){return layout.contexts.find(c=>c.position.index===index);}
function linkEnds(layout,link){return [contextAt(layout,link.fromPosition),contextAt(layout,link.toPosition)];}
function spatialPair(layout,link,{compact=false}={}){
  const [a,b]=linkEnds(layout,link);
  if(!a||!b)throw new Error('Relação sem cartas reveladas.');
  if(compact){
    if(link.kind==='reinforcement')return `A força de ${a.card.strength} encontra eco em ${b.card.strength}; o cuidado é ${b.card.tension}.`;
    if(link.kind==='transition')return `Uma passagem aproxima ${a.card.strength} de ${b.card.strength}; vale observar o risco de ${b.card.tension}.`;
    return `A força de ${a.card.strength} precisa de medida ao encontrar ${b.card.strength}; o cuidado é ${b.card.tension}.`;
  }
  return `Entre “${a.position.label.toLocaleLowerCase('pt-BR')}” e “${b.position.label.toLocaleLowerCase('pt-BR')}”, ${lower(a.card.scene)}. Ao lado, ${lower(b.card.scene)}. ${link.narrative}`;
}
function chapterRecord({key,label,contexts,links,paragraphs}){
  const positions=contexts.map(c=>c.position.index);
  return {key,label,positions,canonicalIds:contexts.map(c=>c.card.canonicalId),
    relatedPositions:[...new Set([...positions,...links.flatMap(l=>[l.fromPosition,l.toPosition])])].sort((a,b)=>a-b),
    links:links.map(l=>({fromPosition:l.fromPosition,toPosition:l.toPosition,from:l.from,to:l.to,kind:l.kind})),
    paragraphs,text:paragraphs.join('\n\n')};
}
function celticStatement(c){
  const image=lower(c.card.scene),strength=c.card.strength,risk=c.card.tension;
  switch(c.position.index){
    case 0:return `A situação presente é simbolizada pela cena em que ${image}; sua força é ${strength}.`;
    case 1:return `O desafio que atravessa pede atenção ao risco de ${risk}; a força de ${strength} deve ser examinada por esse limite.`;
    case 2:return `A intenção procura ${strength}, mas precisa verificar o risco de ${risk}.`;
    case 3:return `Como base simbólica, ${image}; essa sustentação pode oferecer ${strength}, sem afirmar uma causa conhecida da sua vida.`;
    case 4:return `O padrão que se afasta evoca ${c.card.symbol}; a passagem pede distinguir ${strength} do risco de ${risk}, sem declarar que esse passado aconteceu.`;
    case 5:return `O movimento possível aparece quando ${image}; a possibilidade de ${strength} precisa de condições e atenção ao risco de ${risk}.`;
    case 6:return `Uma postura a explorar encontra apoio em ${strength}; uma proposta de participação é esta: ${lower(c.card.action)}.`;
    case 7:return `No ambiente simbólico, ${image}; a tensão de ${risk} sugere o que conversar ou verificar, sem conhecer os pensamentos de outras pessoas.`;
    case 8:return `As expectativas aproximam o desejo de ${strength} do receio de ${risk}; nenhum dos dois é evidência de um acontecimento.`;
    case 9:return `A direção recebe o percurso numa proposta: ${lower(c.card.action)}. A força de ${strength} deve responder às tensões anteriores, sem decidir um destino.`;
    default:throw new Error('Posição celta inválida.');
  }
}
function celtic(layout){
  const groups=[
    {key:'celtic-knot',label:'O nó central',ids:[0,1],frame:'O nó central aproxima a situação e aquilo que a atravessa. A segunda carta exige rever a expressão da primeira; não anuncia um desastre.'},
    {key:'celtic-roots',label:'Raízes e movimento',ids:[2,3,4,5],frame:'Intenção, base, padrão que se afasta e movimento possível conversam com o nó central. O passado permanece uma lente simbólica, e o futuro uma possibilidade.'},
    {key:'celtic-direction',label:'Postura, vínculos e direção',ids:[6,7,8,9],frame:'Postura, ambiente, expectativas e direção precisam responder ao que já apareceu. A casa final não apaga o desafio, não conhece sentimentos privados e não garante um resultado.'}
  ];
  return groups.flatMap(g=>{
    const contexts=g.ids.map(i=>contextAt(layout,i)).filter(Boolean);
    if(!contexts.length)return [];
    const selected=new Set(g.ids);
    const links=layout.links.filter(l=>g.key==='celtic-knot'
      ?l.fromPosition===0&&l.toPosition===1
      :selected.has(l.fromPosition)||selected.has(l.toPosition));
    const pairs=links.map(l=>spatialPair(layout,l));
    const paragraphs=[g.frame,contexts.map(celticStatement).join(' '),
      ...(pairs.length?[`As funções presentes podem ser relacionadas assim: ${pairs.join(' ')}`]:['Ainda não há uma relação revelada para esta parte. As casas ocultas permanecem sem interpretação.']),
      'Compare o que estas imagens aproximam e o que mantêm em tensão. Uma direção útil precisa respeitar as condições da pergunta; não basta escolher a frase mais confortável.'];
    return [chapterRecord({...g,contexts,links,paragraphs})];
  });
}
function royalLineIntegration(layout,contexts){
  const segments=[];
  for(let i=0;i<contexts.length;i++){
    const a=contexts[i],b=contexts[i+1];
    const link=b&&layout.links.find(l=>l.fromPosition===a.position.index&&l.toPosition===b.position.index&&b.position.column===a.position.column+1);
    if(link){segments.push(spatialPair(layout,link,{compact:true}));i++;}
    else segments.push(`A força de ${a.card.strength} pede medida diante do risco de ${a.card.tension}.`);
  }
  return `Na linha ${contexts[0].position.row}, ${segments.map((s,i)=>i? s:lower(s)).join(' ')} Essas necessidades coexistem na linha; uma imagem não prevê o que acontecerá depois da outra.`;
}
function royal(layout){
  const all=ordered(layout),chapters=[];
  for(let row=1;row<=6;row++){
    const contexts=all.filter(c=>c.position.row===row);
    if(!contexts.length)continue;
    const positions=new Set(contexts.map(c=>c.position.index));
    const links=layout.links.filter(l=>positions.has(l.fromPosition)&&positions.has(l.toPosition));
    const connected=new Set(links.flatMap(l=>[l.fromPosition,l.toPosition]));
    const isolated=contexts.filter(c=>!connected.has(c.position.index));
    const paragraphs=[`Nesta linha, ${contexts.length} ${contexts.length===1?'imagem foi revelada':'imagens foram reveladas'}. A posição é espacial; a linha não representa um mês nem uma área fixa da vida.`,
      royalLineIntegration(layout,contexts),
      ...links.map(l=>spatialPair(layout,l)),
      ...isolated.map(c=>`Uma imagem ainda sem vizinha revelada mostra que ${lower(c.card.scene)}. Sua força de ${c.card.strength} pede cuidado com ${c.card.tension}; nenhuma vizinhança oculta é preenchida.`),
      'Repare onde duas necessidades se apoiam e onde exigem outra medida. A leitura da linha recebe todas as cartas reveladas, sem transformar cada casa numa definição isolada ou a última num destino.'];
    chapters.push(chapterRecord({key:'royal-row-'+row,label:`Linha ${row} · os fios desta passagem`,contexts,links,paragraphs}));
  }
  const center=all.filter(c=>[32,45].includes(c.position.index));
  if(center.length){
    const links=layout.links.filter(l=>l.fromPosition===32&&l.toPosition===45);
    const paragraphs=['O centro geométrico fica entre duas linhas e oferece uma referência de comparação, sem autoridade sobre o restante da mesa.',
      ...center.map(c=>`Na posição ${c.position.label.toLocaleLowerCase('pt-BR')}, ${lower(c.card.scene)}. O símbolo “${c.card.symbol}” aproxima a força de ${c.card.strength} do risco de ${c.card.tension}.`),
      ...(links.length?links.map(l=>spatialPair(layout,l)):['A outra casa central ainda não está revelada; o encontro das duas permanece aberto.']),
      'Compare o centro com as necessidades das seis linhas. Ele pode orientar uma pergunta sem substituir a diversidade das outras regiões.'];
    chapters.push(chapterRecord({key:'royal-center',label:'O centro da mesa',contexts:center,links,paragraphs}));
  }
  const vertical=layout.links.filter(l=>l.toPosition-l.fromPosition===13);
  if(vertical.length){
    const ids=new Set(vertical.flatMap(l=>[l.fromPosition,l.toPosition]));
    const paragraphs=['As relações entre linhas percorrem as vizinhas verticais reveladas. Cada coluna é uma comparação espacial, não uma hierarquia entre pessoas nem uma previsão cronológica.'];
    for(let column=1;column<=13;column++){
      const links=vertical.filter(l=>contextAt(layout,l.fromPosition).position.column===column);
      if(!links.length)continue;
      paragraphs.push(`Coluna ${column}. `+links.map(l=>{const [a,b]=linkEnds(layout,l);return `Entre as linhas ${a.position.row} e ${b.position.row}, ${lower(spatialPair(layout,l,{compact:true}))}`;}).join(' '));
    }
    paragraphs.push('Estas aproximações percorrem todas as vizinhanças verticais presentes. Nenhuma coluna precisa dar a mesma resposta que outra; observe o que muda de expressão e confira como isso conversa com as linhas horizontais.');
    chapters.push(chapterRecord({key:'royal-crossings',label:'Relações entre as linhas',contexts:all.filter(c=>ids.has(c.position.index)),links:vertical,paragraphs}));
  }
  return chapters;
}
function spatialScore(layout,link){
  const [a,b]=linkEnds(layout,link);
  return (link.kind==='transition'?4:link.kind==='contrast'?2:1)+[a,b].reduce((sum,c)=>sum+c.card.themes.filter(t=>['ruptura','conflito','incerteza','dor','sobrecarga','limite'].includes(t)).length,0);
}
function spatialHighlights(layout){
  const sorted=[...layout.links].sort((a,b)=>spatialScore(layout,b)-spatialScore(layout,a)||a.fromPosition-b.fromPosition||a.toPosition-b.toPosition);
  return sorted.filter((link,index)=>index===0||Math.floor(link.fromPosition/13)!==Math.floor(sorted[0].fromPosition/13)).slice(0,2);
}
function celticOverview(layout,{includeDirection=true}={}){
  const get=i=>contextAt(layout,i),parts=[];
  if(get(0))parts.push(`A situação encontra força em ${get(0).card.strength}.`);
  if(get(1))parts.push(`O desafio pede cuidado com ${get(1).card.tension}.`);
  if(get(2))parts.push(`A intenção procura ${get(2).card.strength}.`);
  if(get(3))parts.push(`Como base, a imagem oferece ${get(3).card.strength}.`);
  if(get(4))parts.push(`O padrão que se afasta evoca ${get(4).card.symbol}.`);
  if(get(5))parts.push(`O movimento possível precisa distinguir ${get(5).card.strength} do risco de ${get(5).card.tension}.`);
  if(get(6))parts.push(`A postura pode explorar ${get(6).card.strength}.`);
  if(get(7))parts.push(`O ambiente simbólico convida a verificar ${get(7).card.strength}, sem presumir disponibilidade real.`);
  if(get(8))parts.push(`As expectativas pedem cuidado com ${get(8).card.tension}.`);
  if(get(9)&&includeDirection)parts.push(`A direção propõe: ${lower(get(9).card.action)}.`);
  return parts.join(' ');
}
function spatialCounsel(layout,highlights){
  if(layout.spreadId==='cruz-celta'){
    const direction=contextAt(layout,9);
    return direction?`${direction.card.action}. Para avaliar essa proposta no conjunto, considere: ${celticOverview(layout,{includeDirection:false})} Compare esse gesto com as condições reais da pergunta, sem tomar a posição final como garantia.`:'A casa de síntese e direção ainda não foi revelada. Observe as funções presentes sem antecipar o desfecho; por enquanto, cuide de uma necessidade que você reconhece na realidade.';
  }
  if(!highlights.length)return `Ainda não há uma vizinhança revelada para integrar. A imagem simbólica “${ordered(layout)[0].card.symbol}” oferece um foco de observação, sem preencher o restante da mesa.`;
  const [a,b]=linkEnds(layout,highlights[0]);
  return `Na relação entre ${a.position.label.toLocaleLowerCase('pt-BR')} e ${b.position.label.toLocaleLowerCase('pt-BR')}, considere duas atitudes: ${lower(a.card.action)}; ${lower(b.card.action)}. O cuidado com ${b.card.tension} ajuda a ajustar a medida. Confira se essa proposta também cabe nas outras linhas e nas condições da pergunta; a vizinhança destacada não decide pela mesa inteira.`;
}
function enrichSpatialSpread(text,layout){
  if(!['cruz-celta','mesa-real'].includes(layout.spreadId))return text;
  const all=ordered(layout),isRoyal=layout.spreadId==='mesa-real',total=isRoyal?78:10,complete=all.length===total;
  const chapters=isRoyal?royal(layout):celtic(layout);
  const highlights=spatialHighlights(layout);
  const integration=isRoyal
    ? chapters.filter(c=>c.key.startsWith('royal-row')).map(c=>c.paragraphs[1])
    : chapters.map(c=>c.paragraphs[1]).concat(layout.links.map(l=>spatialPair(layout,l,{compact:true})));
  const overview=isRoyal
    ? [chapters.find(c=>c.key==='royal-center')?.paragraphs.slice(1,3).join(' '),...highlights.map(l=>spatialPair(layout,l,{compact:true}))].filter(Boolean).join(' ')||`A imagem simbólica “${all[0].card.symbol}” está presente; as relações ainda precisam ser reveladas.`
    : celticOverview(layout);
  const status=complete?(isRoyal?'As 78 cartas estão presentes.':'As dez posições estão presentes.'):`A mesa está em formação: ${all.length} de ${total} posições foram reveladas.`;
  const counsel=spatialCounsel(layout,highlights);
  const action=text.depthResponses.action+'\n\n'+counsel;
  const paragraphs=[...text.paragraphs.map(p=>p===text.depthResponses.action?action:p),...integration,
    'Integrar não é escolher a imagem mais agradável. Compare onde o conjunto oferece sustentação, onde pede limite e que atitude pode ser conferida no cotidiano. A interpretação pode fazer sentido sem se tornar uma prova sobre acontecimentos ou pessoas.'];
  const responses={...text.depthResponses,action,...Object.fromEntries(chapters.map(c=>[c.key,c.text]))};
  responses.complete=[text.symbolicNotice,...paragraphs].join('\n\n');
  return {...text,essence:`Leitura simbólica para reflexão. ${status} ${overview} A síntese é uma possibilidade de compreensão, sem garantir um resultado.`,
    paragraphs,story:paragraphs.join('\n\n'),counselText:counsel,depthResponses:responses,
    depthOptions:[...text.depthOptions.filter(o=>o.key!=='positions'),...chapters.map(c=>({key:c.key,label:c.label}))],chapters,
    spreadProfile:{version:WHIT_SPREAD_NARRATIVE_VERSION,total,revealed:all.length,complete,coveredCanonicalIds:all.map(c=>c.card.canonicalId),spatialRelations:layout.links.length},
    spatialProfile:{version:'1.0.0',coveredPositions:all.map(c=>c.position.index),horizontalRelations:isRoyal?layout.links.filter(l=>l.toPosition-l.fromPosition===1).length:0,verticalRelations:isRoyal?layout.links.filter(l=>l.toPosition-l.fromPosition===13).length:0,highlights:highlights.map(l=>({fromPosition:l.fromPosition,toPosition:l.toPosition})),integrationSections:integration}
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
  if(text.spatialProfile)practice=text.counselText;
  const methodText=[guide.frame,status,...sections.map(s=>s.text),practice,...(text.spatialProfile?[guide.question]:[])].join('\n\n');
  const oldAction=text.depthResponses.action;
  const actionText=text.spatialProfile?oldAction:oldAction+'\n\n'+practice;
  const paragraphs=[guide.frame,...text.paragraphs.map(p=>p===oldAction?actionText:p),...sections.map(s=>s.text)];
  const responses={...text.depthResponses,action:actionText,method:methodText};
  responses.complete=[text.symbolicNotice||'Leitura simbólica para reflexão.',...paragraphs].join('\n\n');
  return {...text,title:guide.name+' · '+text.title,essence:text.essence+' '+(text.spatialProfile?'':status+' ')+guide.frame,
    paragraphs,story:paragraphs.join('\n\n'),counselText:practice,
    depthResponses:responses,depthOptions:[...text.depthOptions,{key:'method',label:'O sentido desta tiragem'}],
    methodSections:sections,methodProfile:{version:WHIT_SPREAD_NARRATIVE_VERSION,id:layout.spreadId,total,revealed:all.length,complete,integration:guide.integration||'positions',coveredPositions:[...new Set(sections.flatMap(s=>s.positions))]}
  };
}

export function enrichWhitSpread(text,layout,{scope}={}){
  if(scope==='biblioteca')return text;
  return applyMethodGuide(enrichSpatialSpread(text,layout),layout);
}
