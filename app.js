import { CARDS } from './data/cards.js';
import { normalizedRoute } from './routes.js';
import { CONFIG } from './data/config.js';
import { LIBRARY_GUIDES } from './data/library.js';
import { WORLDS } from './data/worlds.js';
import { dailyCardIndex, dailyStorageKey, dateKeyInTimeZone } from './lib/daily-card.js';
import { createSpreadState, revealSpreadPosition, SPREAD_LIST, SPREADS, spreadStorageKey, validateSpreadState } from './spread-state-v310.js';
import { checkPremiumEntitlement } from './premium-entitlement-v310.js';
import { createTarotState, revealNext, shuffleWaiting, validateTarotState } from './lib/tarot-state.js';
import { createJournalWorld } from './journal-world-v6.js';
import { createLibraryWorld } from './worlds/library.js';
import { createSchoolWorld } from './school-world-v322.js';
import { createWhitWorld } from './whit-world-v401.js';
import { createAccountWorld } from './account-world-v6.js';
import { createConsultationsWorld } from './worlds/consultations.js';
import { createMusicWorld } from './worlds/music.js';
import { createPremiumWorld } from './premium-world-v310.js';
import { createSkinsWorld } from './skins-world-v301.js';
import { createStoreWorld } from './worlds/store.js';
import { createVideosWorld } from './videos-world-v311.js';
import { RealityOrbEngine } from './orb-engine-v68.js';
import { createLivingUniverseV524 } from './living-universe-core-v524.js';
import { whitHash as arbitrioHash, secureWhitSeed as secureArbitrioSeed } from './whit-alma-divina-utils-v1.js';
import { whitTarotReading } from './whit-alma-divina-core-v1.js';
import { createWhitSessions } from './whit-alma-divina-sessoes-v1.js';
import { createPrivateStorage } from './private-storage-v6.js';
import { createPrivateMemoryPanel } from './private-memory-panel-v6.js';
// Somente dados pessoais locais passam por esta fachada. A sessão de conta permanece em sessionStorage.
const localStorage = createPrivateStorage({getItem:key=>globalThis.localStorage.getItem(key),setItem:(key,value)=>globalThis.localStorage.setItem(key,value),removeItem:key=>globalThis.localStorage.removeItem(key),key:index=>globalThis.localStorage.key(index),get length(){return globalThis.localStorage.length;}});
let privateViewsReady=false;
let whitSessions = createWhitSessions({ getItem:key=>localStorage.getItem(key), setItem:(key,value)=>localStorage.setItem(key,value) });

const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAROT_KEY = 'divina-bruxa-3.tarot-livre.v1';
const MENU_TRANSITION_MS = 720;

const worlds = WORLDS;
const INTENTIONS = Object.freeze({
  tarot:['tarot', 'carta-do-dia', 'tiragens', 'biblioteca'],
  learn:['escola'],
  inner:['diario', 'whit'],
  universes:['musica', 'videos', 'skins'],
  encounter:['consultas', 'loja', 'premium', 'conta']
});
const INTENTION_LABELS = Object.freeze({
  tarot:'Tarot',
  learn:'Aprender',
  inner:'Interior',
  universes:'Universos',
  encounter:'Encontro'
});
const MENU_LABELS = Object.freeze({ diario:'Diário & Espelho' });
const SECONDARY_ROUTES = new Set(['premium', 'conta']);

const body = document.body;
const main = document.querySelector('#main');
const home = document.querySelector('#home');
const tarotWorld = document.querySelector('#tarot');
const dailyWorld = document.querySelector('#daily');
const spreadsWorld = document.querySelector('#spreads');
const schoolWorld = document.querySelector('#school');
const libraryWorld = document.querySelector('#library');
const journalWorld = document.querySelector('#journal');
const whitWorld = document.querySelector('#whit');
const consultationsWorld = document.querySelector('#consultations');
const premiumWorld = document.querySelector('#premium');
const accountWorld = document.querySelector('#account');
const storeWorld = document.querySelector('#store');
const musicWorld = document.querySelector('#music');
const videosWorld = document.querySelector('#videos');
const skinsWorld = document.querySelector('#skins');
const orb = document.querySelector('#orb');
const orbCue = document.querySelector('#orbCue');
const journey = document.querySelector('#journey');
const journeyBar = document.querySelector('.journey-bar');
const journeyTrigger = document.querySelector('#journeyTrigger');
const closeJourney = document.querySelector('#closeJourney');
const orbStage = document.querySelector('#orbStage');
const constellation = document.querySelector('#constellation');
const livingMap = document.querySelector('#livingMap');
const journeyHint = document.querySelector('#journeyHint');
const announcer = document.querySelector('#announcer');
const pathNodes = [...document.querySelectorAll('.path-node')];
const routeLinks = [...document.querySelectorAll('[data-route-link]')];

let currentRoute = 'home';
let selectedIntention = null;
let focusBeforeJourney = null;
let livingUniverse = null;
let orbEngine = null;
let menuCloseTimer = 0;
let menuAfterClose = null;
let routeSettleTimer = 0;
let menuScrollY = 0;

function setJourneyIsolation(active) {
  main.inert = active;
  journeyBar.inert = active;
  orbStage.inert = active;
}

function lockJourneyViewport() {
  menuScrollY = window.scrollY;
  body.style.setProperty('--menu-scroll-y', `${menuScrollY}px`);
}

function unlockJourneyViewport() {
  body.style.removeProperty('--menu-scroll-y');
  window.scrollTo(0, menuScrollY);
}

function announce(message) {
  announcer.textContent = '';
  const revision=localStorage.revision();
  requestAnimationFrame(() => { if(revision===localStorage.revision())announcer.textContent = message; });
}

function creationStory(creation) {
  return creation?.paragraphs?.join('\n\n') || creation?.story || '';
}

function creationPresence(creation) {
  return creation?.essence || [creation?.heartline, creation?.whisper].filter(Boolean).join('\n\n');
}


function creationSignature(creation) {
  return `WHIT TARÓLOGA · ${creation?.signature || 'ALMA DIVINA'} · FICÇÃO SIMBÓLICA PARA REFLEXÃO`;
}

const depthRenderState = new WeakMap();
function renderLivingDepth(choices, response, creation) {
  if (!choices || !response) return;
  const options = Array.isArray(creation?.depthOptions) ? creation.depthOptions.filter(o=>typeof creation.depthResponses?.[o.key]==='string' && creation.depthResponses[o.key]) : [];
  const stamp=JSON.stringify(options.map(o=>[o.key,o.label,creation.depthResponses[o.key]]));
  if(depthRenderState.get(choices)===stamp)return;
  depthRenderState.set(choices,stamp);
  choices.replaceChildren();
  response.textContent = '';
  response.hidden = true;
  choices.hidden = options.length === 0;
  function buttonFor(option) {
    const button=document.createElement('button');
    button.type='button';
    button.textContent=option.label;
    button.setAttribute('aria-pressed','false');
    if(response.id)button.setAttribute('aria-controls',response.id);
    button.addEventListener('click',()=>{
      choices.querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
      response.textContent=creation.depthResponses[option.key];
      response.hidden=false;
      announce(`Whit aprofundou: ${option.label}.`);
    });
    return button;
  }
  options.filter(o=>o.key==='complete').forEach(o=>{const button=buttonFor(o);button.className='whit-depth-primary';choices.append(button);});
  const chapters=options.filter(o=>/^(?:celtic-|royal-)/.test(o.key));
  const dimensions=options.filter(o=>o.key!=='complete'&&!chapters.includes(o));
  for(const [label,items] of [['Dimensões da reflexão',dimensions],['Capítulos da tiragem',chapters]]) {
    if(!items.length)continue;
    const group=document.createElement('details');group.className='whit-depth-group';
    const summary=document.createElement('summary');summary.textContent=label;
    const buttons=document.createElement('div');buttons.className='whit-depth-buttons';
    items.forEach(o=>buttons.append(buttonFor(o)));
    group.append(summary,buttons);choices.append(group);
  }
}

function pulseOrb() {
  orb.classList.remove('is-answering');
  void orb.offsetWidth;
  orb.classList.add('is-answering');
  setTimeout(() => orb.classList.remove('is-answering'), 720);
}

function intentionForRoute(route) {
  if (route === 'whit') return 'inner';
  return Object.entries(INTENTIONS).find(([, routes]) => routes.includes(route))?.[0] || null;
}

function setActiveWorld(route) {
  const targets = {
    home,
    tarot:tarotWorld,
    'carta-do-dia':dailyWorld,
    tiragens:spreadsWorld,
    escola:schoolWorld,
    biblioteca:libraryWorld,
    diario:journalWorld,
    whit:whitWorld,
    consultas:consultationsWorld,
    premium:premiumWorld,
    conta:accountWorld,
    loja:storeWorld,
    musica:musicWorld,
    videos:videosWorld,
    skins:skinsWorld
  };
  const target = targets[route] || home;
  [home, tarotWorld, dailyWorld, spreadsWorld, schoolWorld, libraryWorld, journalWorld, whitWorld, consultationsWorld, premiumWorld, accountWorld, storeWorld, musicWorld, videosWorld, skinsWorld].forEach(section => {
    const active = section === target;
    section.hidden = !active;
    section.classList.toggle('is-active', active);
  });
  requestAnimationFrame(() => target.classList.add('is-active'));
}

function applyRoute(route, { push = true, focus = true, animate = true } = {}) {
  const next = normalizedRoute(route);
  const world = worlds[next];
  const previous = currentRoute;
  const travelling = animate && previous !== next;
  if (travelling) {
    body.dataset.travel = 'active';
    body.dataset.nextRoute = next;
    livingUniverse?.pause?.('route-travel');
    document.dispatchEvent(new CustomEvent('divina:supreme-orb-will-navigate', {
      detail:{ from:previous, to:next, source:'divina-3-recovery' }
    }));
  }
  const swap = () => {
    if (currentRoute === 'musica' && next !== 'musica') music.deactivate?.();
    if (currentRoute === 'videos' && next !== 'videos') videos.deactivate?.();
    currentRoute = next;
    body.dataset.route = next;
    body.style.setProperty('--world', world.color);
    setActiveWorld(next);
    if (next === 'tarot') tarot.render();
    if (next === 'tiragens') spreads.activate();
    if (next === 'escola') school.activate();
    if (next === 'biblioteca') library.activate();
    if (next === 'diario') journal.activate();
    if (next === 'diario') memoryPanel.render();
    if (next === 'whit') whit.activate();
    if (next === 'consultas') consultations.activate();
    if (next === 'premium') premium.activate();
    if (next === 'conta') account.activate();
    if (next === 'loja') store.activate();
    if (next === 'musica') music.activate();
    if (next === 'videos') videos.activate();
    if (next === 'skins') skins.activate();
    document.title = next === 'home' ? 'Divina Bruxa — Tarot online e Whit Taróloga' : `${world.title} — Divina Bruxa`;
    const orbLabels = {
      tarot:['Revelar a próxima carta', 'Revelar carta'],
      'carta-do-dia':['Revelar a Carta do Dia', 'Revelar a aurora'],
      tiragens:['Revelar a próxima posição da tiragem', 'Revelar posição']
    };
    const [orbLabel, cue] = orbLabels[next] || [
      next === 'home' ? 'Orbe viva: toque para despertar; toque duplo abre o Tarot Livre' : 'Abrir o mapa vivo',
      next === 'home' ? 'Toque para despertar. Toque duplo para abrir o Tarot Livre.' : 'Toque para viajar'
    ];
    orb.setAttribute('aria-label', orbLabel);
    orbCue.textContent = cue;
    if (next === 'carta-do-dia') daily.render();
    routeLinks.forEach(link => link.setAttribute('aria-current', link.dataset.routeLink === next ? 'page' : 'false'));
    const titleIds = {
      home:'homeTitle',
      tarot:'tarotTitle',
      'carta-do-dia':'dailyTitle',
      tiragens:'spreadsTitle',
      escola:'schoolTitle',
      biblioteca:'libraryTitle',
      diario:'journalTitle',
      whit:'whitTitle',
      consultas:'consultationsTitle',
      premium:'premiumTitle',
      conta:'accountTitle',
      loja:'storeTitle',
      musica:'musicTitle',
      videos:'videosTitle',
      skins:'skinsTitle'
    };
    if (focus) document.querySelector(`#${titleIds[next] || 'homeTitle'}`)?.focus?.({ preventScroll:true });
  };

  // A Orbe física nunca entra em uma captura de View Transition: isso evita
  // a cópia visual que parecia uma segunda Orbe durante a viagem.
  swap();

  if (push && normalizedRoute(location.hash) !== next) history.pushState({ route:next }, '', `#/${next}`);
  selectedIntention = intentionForRoute(next);
  announce(`${world.title}. ${world.description}`);
  clearTimeout(routeSettleTimer);
  const settle = () => {
    delete body.dataset.travel;
    delete body.dataset.nextRoute;
    livingUniverse?.setRoute?.(next);
    livingUniverse?.start?.('route-settle');
    document.dispatchEvent(new CustomEvent('divina:supreme-orb-did-navigate', {
      detail:{ from:previous, to:next, source:'divina-3-recovery' }
    }));
  };
  if (travelling && !REDUCED_MOTION) routeSettleTimer = setTimeout(settle, 620);
  else settle();
}

function renderIntention(intention = null) {
  selectedIntention = Object.hasOwn(INTENTIONS, intention) ? intention : null;
  const currentIntention = intentionForRoute(currentRoute);
  livingMap.dataset.intention = selectedIntention || '';
  journey.dataset.depth = selectedIntention ? 'destinations' : 'intentions';
  pathNodes.forEach(node => {
    const expanded = node.dataset.intention === selectedIntention;
    node.setAttribute('aria-expanded', String(expanded));
    if (node.dataset.intention === currentIntention) node.setAttribute('aria-current', 'step');
    else node.removeAttribute('aria-current');
  });
  constellation.replaceChildren();

  if (!selectedIntention) {
    delete constellation.dataset.count;
    journeyHint.textContent = 'Escolha uma intenção.';
    return;
  }

  const destinations = INTENTIONS[selectedIntention].map(route => [route, worlds[route]]);
  constellation.dataset.count = String(destinations.length);

  destinations.forEach(([route, world], index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `destination${SECONDARY_ROUTES.has(route) ? ' destination--utility' : ''}`;
    button.dataset.route = route;
    const sigil = document.createElement('span');
    sigil.setAttribute('aria-hidden', 'true');
    sigil.textContent = world.sigil;
    const label = document.createElement('b');
    label.textContent = MENU_LABELS[route] || world.label;
    button.append(sigil, label);
    button.style.animationDelay = `${index * 55}ms`;
    if (route === currentRoute) button.setAttribute('aria-current', 'page');
    button.addEventListener('click', () => {
      pulseOrb();
      closeMap({ restoreFocus:false, onClosed:() => applyRoute(route) });
    });
    constellation.append(button);
  });
  journeyHint.textContent = `${INTENTION_LABELS[selectedIntention]} — escolha uma realidade.`;
}

function openMap() {
  if (body.dataset.menu !== 'closed') return;
  clearTimeout(menuCloseTimer);
  delete journey.dataset.closing;
  focusBeforeJourney = document.activeElement;
  // O universo permanece visualmente presente, mas congela enquanto o mapa
  // recebe o toque. A Orbe continua viva no próprio motor, sem competir por
  // outro frame loop com a abertura do pentagrama.
  livingUniverse?.pause?.('menu-opening');
  body.dataset.menu = 'opening';
  journey.hidden = false;
  journey.setAttribute('aria-hidden', 'false');
  journeyTrigger.setAttribute('aria-expanded', 'true');
  lockJourneyViewport();
  setJourneyIsolation(true);
  renderIntention(null);
  document.dispatchEvent(new CustomEvent('divina:menu-state', { detail:{ state:'opening', route:currentRoute } }));
  pulseOrb();
  requestAnimationFrame(() => {
    if (body.dataset.menu !== 'opening') return;
    body.dataset.menu = 'open';
    document.dispatchEvent(new CustomEvent('divina:menu-state', { detail:{ state:'open', route:currentRoute } }));
    closeJourney.focus({ preventScroll:true });
  });
}

function closeMap({ restoreFocus = true, onClosed = null } = {}) {
  if (typeof onClosed === 'function') menuAfterClose = onClosed;
  if (!['opening','open','closing'].includes(body.dataset.menu)) {
    const afterClose = menuAfterClose;
    menuAfterClose = null;
    afterClose?.();
    return;
  }
  if (body.dataset.menu === 'closing') return;
  body.dataset.menu = 'closing';
  journey.dataset.closing = 'true';
  journeyTrigger.setAttribute('aria-expanded', 'false');
  document.dispatchEvent(new CustomEvent('divina:menu-state', { detail:{ state:'closing', route:currentRoute } }));
  clearTimeout(menuCloseTimer);
  const finish = () => {
    body.dataset.menu = 'closed';
    journey.hidden = true;
    journey.setAttribute('aria-hidden', 'true');
    delete journey.dataset.closing;
    setJourneyIsolation(false);
    unlockJourneyViewport();
    livingUniverse?.start?.('menu-closed');
    document.dispatchEvent(new CustomEvent('divina:menu-state', { detail:{ state:'closed', route:currentRoute } }));
    if (restoreFocus) (focusBeforeJourney instanceof HTMLElement ? focusBeforeJourney : journeyTrigger).focus({ preventScroll:true });
    const afterClose = menuAfterClose;
    menuAfterClose = null;
    afterClose?.();
  };
  if (REDUCED_MOTION) finish();
  else menuCloseTimer = setTimeout(finish, MENU_TRANSITION_MS);
}

function handleOrb() {
  pulseOrb();
  if (['opening','open','closing'].includes(body.dataset.menu)) return closeMap();
  if (currentRoute === 'home') return openMap();
  if (currentRoute === 'tarot') return tarot.reveal();
  if (currentRoute === 'carta-do-dia') return daily.reveal();
  if (currentRoute === 'tiragens') return spreads.reveal();
  openMap();
}

journeyTrigger.addEventListener('click', () => openMap());
closeJourney.addEventListener('click', () => closeMap());
pathNodes.forEach(node => node.addEventListener('click', () => {
  renderIntention(node.dataset.intention);
}));
routeLinks.forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  closeMap({ restoreFocus:false, onClosed:() => applyRoute(link.dataset.routeLink) });
}));

document.addEventListener('keydown', event => {
  if (!['opening','open'].includes(body.dataset.menu)) return;
  if (event.key === 'Escape') return closeMap();
  if (event.key !== 'Tab') return;
  const focusable = [...journey.querySelectorAll('button:not(:disabled)')].filter(node => !node.hidden);
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

window.addEventListener('popstate', () => {
  const route = normalizedRoute(location.hash);
  closeMap({ restoreFocus:false, onClosed:() => applyRoute(route, { push:false, focus:false }) });
});

function initialTarotState() {
  return createTarotState(CARDS.map(card => card.id));
}

function loadTarotState() {
  try { return validateTarotState(JSON.parse(localStorage.getItem(TAROT_KEY)), CARDS.map(card => card.id)) || initialTarotState(); }
  catch { return initialTarotState(); }
}

const tarot = {
  state: loadTarotState(),
  arbitrioByPosition:new Map(),
  sequenceReading:null,
  resetArmed: false,
  resetTimer: 0,
  nodes: {
    current: document.querySelector('#currentCard'),
    image: document.querySelector('#currentCardImage'),
    empty: document.querySelector('.current-card__empty'),
    name: document.querySelector('#cardName'),
    position: document.querySelector('#cardPosition'),
    meta: document.querySelector('#cardMeta'),
    revealed: document.querySelector('#revealedCount'),
    remaining: document.querySelector('#remainingCount'),
    progress: document.querySelector('#tarotProgress'),
    trail: document.querySelector('#revealedTrail'),
    previous: document.querySelector('#previousCard'),
    next: document.querySelector('#nextCard'),
    shuffle: document.querySelector('#shuffleRemaining'),
    reset: document.querySelector('#resetTarot'),
    persistence: document.querySelector('#tarotPersistence'),
    sequenceAction:document.querySelector('#tarotSequenceAction'),
    sequenceQuestion:document.querySelector('#tarotSequenceQuestion'),
    sequencePanel:document.querySelector('#tarotSequencePanel'),
    sequenceTitle:document.querySelector('#tarotSequenceTitle'),
    sequenceStatus:document.querySelector('#tarotSequenceStatus'),
    sequenceEssence:document.querySelector('#tarotSequenceEssence'),
    sequenceChoices:document.querySelector('#tarotSequenceChoices'),
    sequenceResponse:document.querySelector('#tarotSequenceResponse'),
    sequenceHistory:document.querySelector('#tarotSequenceHistory'),
    arbitrioAction:document.querySelector('#tarotArbitrioAction'),
    arbitrioPanel:document.querySelector('#tarotArbitrio'),
    arbitrioTitle:document.querySelector('#tarotArbitrioTitle'),
    arbitrioWhisper:document.querySelector('#tarotArbitrioWhisper'),
    arbitrioStory:document.querySelector('#tarotArbitrioStory'),
    arbitrioClosing:document.querySelector('#tarotArbitrioClosing'),
    depthChoices:document.querySelector('#tarotDepthChoices'),
    depthResponse:document.querySelector('#tarotDepthResponse'),
    arbitrioSignature:document.querySelector('#tarotArbitrioSignature')
  },

  save() {
    try {
      localStorage.setItem(TAROT_KEY, JSON.stringify(this.state));
      this.nodes.persistence.textContent = 'Mesa guardada neste aparelho.';
    } catch {
      this.nodes.persistence.textContent = 'Mesa preservada somente enquanto esta página permanecer aberta.';
    }
  },

  current() {
    return this.state.cursor >= 0 ? CARDS[this.state.revealed[this.state.cursor]] : null;
  },

  imagePath(card) { return `assets/cards/${card.image}`; },

  renderArbitrio(card) {
    const creation = card ? this.arbitrioByPosition.get(this.state.cursor) : null;
    this.nodes.arbitrioAction.disabled = !card;
    this.nodes.arbitrioAction.textContent = creation ? 'RELER CONSULTA' : 'CONSULTAR WHIT TARÓLOGA';
    this.nodes.arbitrioPanel.hidden = !creation;
    if (!creation) {
      renderLivingDepth(this.nodes.depthChoices, this.nodes.depthResponse, null);
      return;
    }
    this.nodes.arbitrioTitle.textContent = creation.title;
    this.nodes.arbitrioWhisper.textContent = creationPresence(creation);
    this.nodes.arbitrioStory.textContent = '';
    this.nodes.arbitrioClosing.textContent = '';
    renderLivingDepth(this.nodes.depthChoices, this.nodes.depthResponse, creation);
    this.nodes.arbitrioSignature.textContent = creationSignature(creation);
  },

  invent() {
    const card = this.current();
    if (!card) return;
    const creation = whitTarotReading({
      cards:[card],
      positions:[`posição-${this.state.cursor + 1}`],
      seed:secureArbitrioSeed(),
      scope:'tarot-livre'
    });
    this.arbitrioByPosition.set(this.state.cursor, creation);
    this.renderArbitrio(card);
    pulseOrb();
    announce(`Whit Taróloga abriu a consulta de ${card.name} com história, tendência e conselho.`);
  },

  readSequence() {
    const cards = this.state.revealed.map(id=>CARDS[id]);
    if (!cards.length) return;
    try {
      this.sequenceReading = whitSessions.sequence({ cards, question:this.nodes.sequenceQuestion.value.trim().slice(0,700), generate:whitTarotReading });
      this.renderSequence();
      announce(`Whit leu a sequência de ${cards.length} cartas sem alterar o sorteio.`);
    } catch {
      announce('Não foi possível organizar esta sequência. A mesa e o histórico foram preservados.');
    }
  },

  renderSequence() {
    const count=this.state.revealed.length;
    this.nodes.sequenceAction.disabled = count===0;
    const record=this.sequenceReading;
    this.nodes.sequencePanel.hidden = !record;
    const entries=whitSessions.history();
    const selector=this.nodes.sequenceHistory;
    selector.replaceChildren(new Option('Escolha uma leitura salva',''));
    entries.forEach((entry,index)=>selector.add(new Option(`${index+1} · ${entry.canonicalIds.length} cartas${entry.question?' · '+entry.question.slice(0,48):''}`,String(index))));
    selector.disabled=entries.length===0;
    if(!record){this.nodes.sequenceAction.textContent='LER A SEQUÊNCIA REVELADA';return;}
    const same=whitSessions.matches(record,this.state.revealed.map(id=>CARDS[id]),this.nodes.sequenceQuestion.value.trim());
    this.nodes.sequenceAction.textContent=same?'RELER ESTA SEQUÊNCIA':'LER A SEQUÊNCIA REVELADA';
    this.nodes.sequenceTitle.textContent=record.reading.title;
    this.nodes.sequenceStatus.textContent=`Leitura de ${record.canonicalIds.length} cartas${same?' · corresponde à mesa e à pergunta atuais':' · versão anterior preservada; escolha ler para atualizar'}${record.persisted===false?' · memória temporária nesta sessão':''}.`;
    this.nodes.sequenceEssence.textContent=record.reading.essence;
    renderLivingDepth(this.nodes.sequenceChoices,this.nodes.sequenceResponse,record.reading);
  },

  render() {
    const card = this.current();
    const revealed = this.state.revealed.length;
    const remaining = this.state.waiting.length;
    this.renderSequence();
    this.nodes.revealed.textContent = String(revealed);
    this.nodes.remaining.textContent = String(remaining);
    this.nodes.progress.style.width = `${(revealed / CARDS.length) * 100}%`;
    this.nodes.previous.disabled = this.state.cursor <= 0;
    this.nodes.next.disabled = this.state.cursor < 0 || this.state.cursor >= revealed - 1;
    this.nodes.shuffle.disabled = remaining < 2;
    orbCue.textContent = currentRoute === 'tarot' ? remaining ? 'Revelar carta' : 'Círculo completo' : orbCue.textContent;

    if (!card) {
      this.nodes.current.disabled = true;
      this.nodes.current.classList.add('is-empty');
      this.nodes.image.hidden = true;
      this.nodes.empty.hidden = false;
      this.nodes.name.textContent = 'Toque na Orbe';
      this.nodes.position.textContent = 'O CÍRCULO AGUARDA';
      this.nodes.meta.textContent = 'Sempre direta · situação, tendência e conselho';
      this.nodes.trail.replaceChildren();
      this.renderArbitrio(null);
      return;
    }

    this.nodes.current.disabled = false;
    this.nodes.current.classList.remove('is-empty');
    this.nodes.empty.hidden = true;
    this.nodes.image.src = this.imagePath(card);
    this.nodes.image.alt = card.name;
    this.nodes.image.hidden = false;
    this.nodes.current.setAttribute('aria-label', `${card.name}. Ampliar carta.`);
    this.nodes.name.textContent = card.name;
    this.nodes.position.textContent = `POSIÇÃO ${this.state.cursor + 1} DE ${revealed}`;
    this.nodes.meta.textContent = 'Tarot vivo · uma mensagem para sua jornada';
    this.renderTrail();
    this.renderArbitrio(card);
  },

  renderTrail() {
    const start = Math.max(0, this.state.cursor - 2);
    const end = Math.min(this.state.revealed.length, start + 5);
    const fragment = document.createDocumentFragment();
    for (let index = start; index < end; index += 1) {
      const card = CARDS[this.state.revealed[index]];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'trail-card';
      button.setAttribute('aria-label', `Ver ${card.name}, posição ${index + 1}`);
      if (index === this.state.cursor) button.setAttribute('aria-current', 'true');
      const image = new Image();
      image.src = this.imagePath(card);
      image.alt = '';
      image.loading = 'lazy';
      image.width = 64;
      image.height = 96;
      button.append(image);
      button.addEventListener('click', () => { this.state.cursor = index; this.render(); });
      fragment.append(button);
    }
    this.nodes.trail.replaceChildren(fragment);
  },

  reveal() {
    if (!this.state.waiting.length) {
      announce('O círculo das 78 cartas está completo.');
      return;
    }
    const result = revealNext(this.state);
    const id = result.revealedId;
    this.state = result.state;
    this.save();
    this.render();
    const card = CARDS[id];
    announce(`${card.name}, posição ${this.state.cursor + 1}. ${this.state.waiting.length} cartas ainda ocultas.`);
  },

  move(delta) {
    const next = this.state.cursor + delta;
    if (next < 0 || next >= this.state.revealed.length) return;
    this.state.cursor = next;
    this.render();
    announce(`${this.current().name}, posição ${next + 1}.`);
  },

  shuffle() {
    if (this.state.waiting.length < 2) return;
    this.state = shuffleWaiting(this.state);
    this.save();
    pulseOrb();
    announce(`${this.state.waiting.length} cartas ocultas foram embaralhadas. As reveladas permaneceram no lugar.`);
  },

  reset() {
    if (!this.resetArmed && this.state.revealed.length) {
      this.resetArmed = true;
      this.nodes.reset.textContent = 'Confirmar novo círculo';
      announce('Toque novamente para apagar esta mesa e iniciar um novo círculo.');
      clearTimeout(this.resetTimer);
      this.resetTimer = setTimeout(() => {
        this.resetArmed = false;
        this.nodes.reset.textContent = 'Novo círculo';
      }, 4500);
      return;
    }
    clearTimeout(this.resetTimer);
    this.resetArmed = false;
    this.nodes.reset.textContent = 'Novo círculo';
    this.state = initialTarotState();
    this.arbitrioByPosition.clear();
    this.sequenceReading=null;
    this.nodes.sequenceQuestion.value='';
    this.save();
    this.render();
    pulseOrb();
    announce('Novo círculo iniciado. As 78 cartas aguardam.');
  }
};

tarot.nodes.previous.addEventListener('click', () => tarot.move(-1));
tarot.nodes.next.addEventListener('click', () => tarot.move(1));
tarot.nodes.shuffle.addEventListener('click', () => tarot.shuffle());
tarot.nodes.reset.addEventListener('click', () => tarot.reset());
tarot.nodes.arbitrioAction.addEventListener('click', () => tarot.invent());
tarot.nodes.sequenceAction.addEventListener('click', () => tarot.readSequence());
tarot.nodes.sequenceQuestion.addEventListener('input', () => tarot.renderSequence());
tarot.nodes.sequenceHistory.addEventListener('change', () => {
  const value=tarot.nodes.sequenceHistory.value;
  if(value==='')return;
  tarot.sequenceReading=whitSessions.history()[Number(value)]||null;
  tarot.renderSequence();
});

const cardDialog = document.querySelector('#cardDialog');
const dialogCardImage = document.querySelector('#dialogCardImage');
const dialogCardName = document.querySelector('#dialogCardName');
const dialogCardPosition = document.querySelector('#dialogCardPosition');
const dialogCardOracle = document.querySelector('#dialogCardOracle');
const dialogReferenceText = document.querySelector('#dialogReferenceText');
const dialogPublicLink = document.querySelector('#dialogPublicLink');
const dialogArbitrio = document.querySelector('#dialogArbitrio');
const dialogArbitrioLabel = document.querySelector('#dialogArbitrioLabel');
const dialogArbitrioTitle = document.querySelector('#dialogArbitrioTitle');
const dialogArbitrioClosing = document.querySelector('#dialogArbitrioClosing');
const dialogDepthChoices = document.querySelector('#dialogDepthChoices');
const dialogDepthResponse = document.querySelector('#dialogDepthResponse');
const dialogArbitrioSignature = document.querySelector('#dialogArbitrioSignature');
const dialogArbitrioAction = document.querySelector('#dialogArbitrioAction');
const dialogArbitrioNote = document.querySelector('#dialogArbitrioNote');
let dialogArbitrioContext = null;
let dialogCurrentCard=null;
let dialogCreation=null;

function renderDialogArbitrio(creation) {
  dialogCreation=creation;
  dialogArbitrio.hidden = !creation;
  dialogCardOracle.hidden = !creation;
  if (!creation) {
    renderLivingDepth(dialogDepthChoices, dialogDepthResponse, null);
    return;
  }
  dialogArbitrioLabel.textContent = 'WHIT TARÓLOGA · CONSULTA DA SUA VIDA';
  dialogArbitrioTitle.textContent = creation.title;
  dialogCardOracle.textContent = creationPresence(creation);
  dialogArbitrioClosing.textContent = '';
  renderLivingDepth(dialogDepthChoices, dialogDepthResponse, creation);
  dialogArbitrioSignature.textContent = creationSignature(creation);
  dialogArbitrioAction.textContent = 'RELER CONSULTA';
}

function showCardDialog(card, position, publicHref = '', oracleText = '', options = {}) {
  dialogCurrentCard=card;
  const arbitrioEnabled = options.arbitrio !== false;
  dialogCardImage.src = `assets/cards/${card.image}`;
  dialogCardImage.alt = card.name;
  dialogCardName.textContent = card.name;
  dialogCardPosition.textContent = position;
  dialogReferenceText.textContent = oracleText;
  dialogReferenceText.hidden = !oracleText;
  dialogArbitrioContext = arbitrioEnabled ? {
    card,
    scope:options.scope || 'carta',
    moment:position,
    intention:String(options.intention || ''),
    cards:options.cards || [card],
    positions:options.positions || [position]
  } : null;
  dialogArbitrioAction.hidden = !arbitrioEnabled;
  dialogArbitrioNote.hidden = !arbitrioEnabled;
  dialogArbitrioAction.textContent = 'CONSULTAR WHIT TARÓLOGA';
  renderDialogArbitrio(options.initialCreation || null);
  dialogPublicLink.hidden = !publicHref;
  if (publicHref) dialogPublicLink.href = publicHref;
  else dialogPublicLink.removeAttribute('href');
  cardDialog.showModal();
}

dialogArbitrioAction.addEventListener('click', () => {
  if (!dialogArbitrioContext) return;
  const creation = whitTarotReading({
    cards:dialogArbitrioContext.cards,
    positions:dialogArbitrioContext.positions,
    seed:secureArbitrioSeed(),
    question:dialogArbitrioContext.intention,
    scope:dialogArbitrioContext.scope
  });
  renderDialogArbitrio(creation);
  pulseOrb();
  announce(`Whit Taróloga revelou a história, a tendência e o conselho de ${dialogArbitrioContext.card.name}.`);
});

tarot.nodes.current.addEventListener('click', () => {
  const card = tarot.current();
  if (!card) return;
  showCardDialog(card, `POSIÇÃO ${tarot.state.cursor + 1}`, '', '', {
    scope:'tarot-livre',
    initialCreation:tarot.arbitrioByPosition.get(tarot.state.cursor)
  });
});

const daily = {
  dateKey: dateKeyInTimeZone(),
  revealedInMemory:new Set(),
  nodes: {
    date:document.querySelector('#dailyDate'),
    card:document.querySelector('#dailyCard'),
    image:document.querySelector('#dailyCardImage'),
    empty:document.querySelector('#dailyCard .current-card__empty'),
    name:document.querySelector('#dailyCardName'),
    position:document.querySelector('#dailyPosition'),
    meta:document.querySelector('#dailyCardMeta'),
    messageTitle:document.querySelector('#dailyMessageTitle'),
    message:document.querySelector('#dailyMessage'),
    depth:document.querySelector('#dailyDepth'),
    depthMessage:document.querySelector('#dailyDepthMessage'),
    closing:document.querySelector('#dailyArbitrioClosing'),
    depthChoices:document.querySelector('#dailyDepthChoices'),
    depthResponse:document.querySelector('#dailyDepthResponse'),
    signature:document.querySelector('#dailyArbitrioSignature'),
    again:document.querySelector('#dailyArbitrioAgain'),
    state:document.querySelector('#dailyState')
  },

  get card() { return CARDS[dailyCardIndex(this.dateKey, CARDS.length)]; },

  syncDateKey() {
    const next = dateKeyInTimeZone();
    if (next !== this.dateKey) this.dateKey = next;
  },

  get arbitrioSeedKey() { return `${dailyStorageKey(this.dateKey)}.arbitrio-seed.v1`; },

  arbitrioSeed() {
    try {
      const saved=localStorage.getItem(this.arbitrioSeedKey);
      if(saved)return saved;
    } catch {}
    return arbitrioHash(`${this.dateKey}:${this.card.canonicalId}`).toString(16);
  },

  record() {
    return whitSessions.daily({ dateKey:this.dateKey, card:this.card, seed:this.arbitrioSeed(), generate:whitTarotReading });
  },

  creation() { return this.record().reading; },

  renewFiction() {
    this.syncDateKey();
    if (!this.revealed) {
      this.render();
      announce('Este ciclo ainda não foi revelado. Toque na Orbe para abrir a Carta do Dia.');
      return;
    }
    this.render();
    this.nodes.depth.open = true;
    announce('A mesma leitura de hoje foi reaberta, sem mudar a carta ou a história.');
  },

  get revealed() {
    if(this.revealedInMemory.has(this.dateKey))return true;
    try { return localStorage.getItem(dailyStorageKey(this.dateKey)) === 'revealed'; }
    catch { return false; }
  },

  reveal() {
    this.syncDateKey();
    if (this.revealed) {
      this.render();
      announce(`${this.card.name}. Esta é a sua Carta do Dia até a próxima meia-noite em Brasília.`);
      return;
    }
    this.revealedInMemory.add(this.dateKey);
    try { localStorage.setItem(dailyStorageKey(this.dateKey), 'revealed'); } catch {}
    this.arbitrioSeed({ create:true });
    this.render();
    announce(`Carta do Dia: ${this.card.name}. Whit Taróloga abriu sua consulta de hoje.`);
  },

  render() {
    this.syncDateKey();
    const displayDate = new Intl.DateTimeFormat('pt-BR', {
      timeZone:'America/Sao_Paulo',
      weekday:'long',
      day:'2-digit',
      month:'long',
      year:'numeric'
    }).format(new Date());
    this.nodes.date.textContent = displayDate;
    const revealed = this.revealed;
    const card = this.card;
    this.nodes.card.disabled = !revealed;
    this.nodes.card.classList.toggle('is-empty', !revealed);
    this.nodes.empty.hidden = revealed;
    this.nodes.image.hidden = !revealed;

    if (!revealed) {
      this.nodes.image.removeAttribute('src');
      this.nodes.image.alt = '';
      this.nodes.card.setAttribute('aria-label', 'Carta do Dia ainda não revelada');
      this.nodes.name.textContent = 'Toque na Orbe';
      this.nodes.position.textContent = 'RITUAL DIÁRIO';
      this.nodes.meta.textContent = 'Uma carta · um ciclo · sem invertidas';
      this.nodes.messageTitle.textContent = 'Antes da palavra, a imagem.';
      this.nodes.message.textContent = 'Respire. Quando fizer sentido, toque na Orbe. A carta permanecerá até a próxima meia-noite em Brasília.';
      this.nodes.depth.hidden = true;
      this.nodes.depth.open = false;
      this.nodes.depthMessage.textContent = '';
      this.nodes.closing.textContent = '';
      renderLivingDepth(this.nodes.depthChoices, this.nodes.depthResponse, null);
      this.nodes.signature.textContent = '';
      this.nodes.state.textContent = 'Ainda não revelada neste aparelho.';
      if (currentRoute === 'carta-do-dia') orbCue.textContent = 'Revelar a aurora';
      return;
    }

    this.nodes.image.src = `assets/cards/${card.image}`;
    this.nodes.image.alt = card.name;
    this.nodes.card.setAttribute('aria-label', `${card.name}. Ampliar Carta do Dia.`);
    this.nodes.name.textContent = card.name;
    this.nodes.position.textContent = 'SÍMBOLO DE HOJE';
    this.nodes.meta.textContent = 'Uma carta · uma presença · uma direção';
    const dailyRecord = this.record();
    const creation = dailyRecord.reading;
    this.nodes.messageTitle.textContent = creation.title;
    this.nodes.message.textContent = creationPresence(creation);
    this.nodes.depthMessage.textContent = creationStory(creation);
    this.nodes.closing.textContent = creation.closing;
    renderLivingDepth(this.nodes.depthChoices, this.nodes.depthResponse, creation);
    this.nodes.signature.textContent = creationSignature(creation);
    this.nodes.depth.hidden = false;
    this.nodes.state.textContent = dailyRecord.persisted
      ? 'Carta e leitura de hoje salvas neste aparelho. Permanecem iguais ao reler, até a meia-noite de Brasília.'
      : 'Leitura mantida somente nesta aba: não foi possível salvar neste aparelho. Ao fechar, ela poderá não ser preservada.';
    if (currentRoute === 'carta-do-dia') orbCue.textContent = dailyRecord.persisted ? 'Carta guardada' : 'Carta revelada';
  }
};

daily.nodes.card.addEventListener('click', () => {
  if(dateKeyInTimeZone()!==daily.dateKey)daily.render();
  if (daily.revealed) showCardDialog(daily.card, 'CARTA DO DIA', '', '', {
    scope:'carta-do-dia',
    initialCreation:daily.creation()
  });
});
daily.nodes.again.addEventListener('click', () => daily.renewFiction());
function refreshDailyCycle() {
  if(currentRoute==='carta-do-dia' && dateKeyInTimeZone()!==daily.dateKey)daily.render();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDailyCycle();});
window.addEventListener('focus',refreshDailyCycle);
setInterval(()=>{if(!document.hidden)refreshDailyCycle();},30000);


const CARD_IDS = CARDS.map(card => card.id);
const CARD_BY_ID = new Map(CARDS.map(card => [card.id, card]));
const CURRENT_SPREAD_KEY = 'divina-bruxa-3.tiragem-atual.v1';

function rememberedSpreadId() {
  try {
    const value = localStorage.getItem(CURRENT_SPREAD_KEY);
    return SPREADS[value] ? value : 'conselho';
  } catch { return 'conselho'; }
}

function loadSpreadState(spreadId) {
  try {
    const parsed = JSON.parse(localStorage.getItem(spreadStorageKey(spreadId)));
    const valid = validateSpreadState(parsed, CARD_IDS);
    return valid?.spreadId === spreadId ? valid : createSpreadState(spreadId, CARD_IDS);
  } catch { return createSpreadState(spreadId, CARD_IDS); }
}

const spreads = {
  state:loadSpreadState(rememberedSpreadId()),
  premiumAccess:{ active:false, status:'unknown', entitlementKey:null },
  entitlementRequest:0,
  resetArmed:false,
  resetTimer:0,
  nodes: {
    picker:document.querySelector('#spreadPicker'),
    catalogState:document.querySelector('#spreadCatalogState'),
    gate:document.querySelector('#spreadPremiumGate'),
    gateEyebrow:document.querySelector('#spreadGateEyebrow'),
    gateTitle:document.querySelector('#spreadGateTitle'),
    gateMessage:document.querySelector('#spreadGateMessage'),
    premiumAction:document.querySelector('#spreadPremiumAction'),
    intention:document.querySelector('#spreadIntention'),
    eyebrow:document.querySelector('#spreadEyebrow'),
    name:document.querySelector('#spreadName'),
    revealed:document.querySelector('#spreadRevealed'),
    total:document.querySelector('#spreadTotal'),
    progress:document.querySelector('#spreadProgress'),
    board:document.querySelector('#spreadBoard'),
    guidance:document.querySelector('#spreadGuidance'),
    reset:document.querySelector('#resetSpread'),
    synthesis:document.querySelector('#spreadSynthesis'),
    synthesisTitle:document.querySelector('#spreadSynthesisTitle'),
    synthesisFacts:document.querySelector('#spreadSynthesisFacts'),
    synthesisPrompt:document.querySelector('#spreadSynthesisPrompt'),
    synthesisStory:document.querySelector('#spreadSynthesisStory'),
    synthesisClosing:document.querySelector('#spreadSynthesisClosing'),
    depthChoices:document.querySelector('#spreadDepthChoices'),
    depthResponse:document.querySelector('#spreadDepthResponse'),
    synthesisSignature:document.querySelector('#spreadSynthesisSignature'),
    arbitrioAgain:document.querySelector('#spreadArbitrioAgain')
  },

  get definition() { return SPREADS[this.state.spreadId]; },

  canUse() {
    return this.definition.access === 'free' || this.premiumAccess.active;
  },

  rememberSelection() {
    try { localStorage.setItem(CURRENT_SPREAD_KEY, this.state.spreadId); } catch {}
  },

  save() {
    if (!this.canUse()) return;
    this.state.intention = this.nodes.intention.value.slice(0, 180);
    try {
      localStorage.setItem(spreadStorageKey(this.state.spreadId), JSON.stringify(this.state));
    } catch {}
    this.rememberSelection();
  },

  get arbitrioSeedKey() {
    return `${spreadStorageKey(this.state.spreadId)}.arbitrio-seed.v1`;
  },

  arbitrioSeed({ renew = false } = {}) {
    try {
      const stored = localStorage.getItem(this.arbitrioSeedKey);
      if (!renew && stored) return stored;
      const seed = secureArbitrioSeed();
      localStorage.setItem(this.arbitrioSeedKey, seed);
      return seed;
    } catch {
      return arbitrioHash(`${this.state.spreadId}:${this.state.order.join(',')}`).toString(16);
    }
  },

  renewFiction() {
    if (!this.canUse() || this.state.revealed < 1) return;
    this.render();
    pulseOrb();
    announce('Whit reabriu a mesma leitura, preservando cartas, posições e a história da mesa.');
  },

  renderPicker() {
    const groups = [
      { access:'free', label:'ABERTAS' },
      { access:'premium', label:'PREMIUM' }
    ];
    const fragment = document.createDocumentFragment();
    groups.forEach(group => {
      const section = document.createElement('section');
      section.className = 'spread-picker__group';
      const heading = document.createElement('p');
      heading.textContent = group.label;
      const tray = document.createElement('div');
      SPREAD_LIST.filter(spread => spread.access === group.access).forEach(spread => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.spread = spread.id;
        button.dataset.access = spread.access;
        button.setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-label', `${spread.name}, ${spread.positions.length} ${spread.positions.length === 1 ? 'posição' : 'posições'}, ${spread.access === 'free' ? 'aberta' : 'Premium'}`);
        const name = document.createElement('span');
        name.textContent = spread.name;
        const meta = document.createElement('small');
        meta.textContent = spread.access === 'free' ? `${spread.positions.length} · ABERTA` : `${spread.positions.length} · ♢ PREMIUM`;
        button.append(name, meta);
        tray.append(button);
      });
      section.append(heading, tray);
      fragment.append(section);
    });
    this.nodes.picker.replaceChildren(fragment);
    const freeCount = SPREAD_LIST.filter(spread => spread.access === 'free').length;
    this.nodes.catalogState.textContent = `${freeCount} abertas · ${SPREAD_LIST.length - freeCount} Premium`;
  },

  async verifyPremium({ force = false } = {}) {
    if (this.definition.access !== 'premium') return;
    if (this.premiumAccess.active && !force) return;
    const requestId = ++this.entitlementRequest;
    this.premiumAccess = { active:false, status:'checking', entitlementKey:null };
    this.render();
    const session = account.getSession();
    if (requestId !== this.entitlementRequest || this.definition.access !== 'premium') return;
    const result = await checkPremiumEntitlement({
      session,
      endpoint:`${CONFIG.functionsBase}/premium-entitlement`,
      publishableKey:CONFIG.supabasePublishableKey
    });
    if (requestId !== this.entitlementRequest || this.definition.access !== 'premium') return;
    this.premiumAccess = result;
    this.render();
    if (result.active) announce('Chave Premium confirmada pela sua conta. A tiragem está aberta.');
    else if (result.status === 'signed-out') announce('Entre na sua Conta para confirmar a chave Premium.');
    else if (result.status === 'inactive') announce('Esta tiragem requer a chave Divina Bruxa Premium.');
    else announce('Não foi possível confirmar a chave agora. O acesso continua protegido.');
  },

  select(spreadId) {
    if (!SPREADS[spreadId]) return;
    if (spreadId === this.state.spreadId) {
      if (this.definition.access === 'premium') void this.verifyPremium({ force:true });
      return;
    }
    this.save();
    this.entitlementRequest += 1;
    this.state = loadSpreadState(spreadId);
    this.rememberSelection();
    this.disarmReset();
    this.render();
    announce(`${this.definition.name}. ${this.definition.positions.length} posições${this.definition.access === 'premium' ? ' em prévia Premium' : ''}.`);
    if (this.definition.access === 'premium') void this.verifyPremium();
  },

  renderGate() {
    const locked = this.definition.access === 'premium' && !this.premiumAccess.active;
    this.nodes.gate.hidden = !locked;
    if (!locked) return;
    const states = {
      checking:{ eyebrow:'CHAVE PREMIUM', title:'Confirmando sua passagem', message:'A liberação está sendo consultada com segurança na sua conta.', action:'CONSULTANDO…', disabled:true },
      'signed-out':{ eyebrow:'CONTA NECESSÁRIA', title:'Entre para consultar o acesso', message:'A chave Premium nunca é liberada por um registro deste aparelho.', action:'ABRIR CONTA', disabled:false },
      inactive:{ eyebrow:'CHAVE PREMIUM', title:'Esta tiragem é Premium', message:'Sua conta ainda não possui uma chave Premium ativa.', action:'CONHECER PREMIUM', disabled:false },
      unavailable:{ eyebrow:'ACESSO PROTEGIDO', title:'Não foi possível confirmar agora', message:'Sem confirmação do servidor, a tiragem permanece fechada. Tente novamente quando a conexão estiver estável.', action:'TENTAR NOVAMENTE', disabled:false },
      unknown:{ eyebrow:'CHAVE PREMIUM', title:'Confirme sua passagem', message:'A liberação depende de uma chave ativa confirmada pela sua conta.', action:'CONFIRMAR ACESSO', disabled:false }
    };
    const state = states[this.premiumAccess.status] || states.unknown;
    this.nodes.gateEyebrow.textContent = state.eyebrow;
    this.nodes.gateTitle.textContent = state.title;
    this.nodes.gateMessage.textContent = state.message;
    this.nodes.premiumAction.textContent = state.action;
    this.nodes.premiumAction.disabled = state.disabled;
  },

  renderSynthesis(usable, revealed, total) {
    this.synthesis = null;
    if (!usable || revealed < 1) {
      this.nodes.synthesis.hidden = true;
      this.nodes.synthesisFacts.replaceChildren();
      renderLivingDepth(this.nodes.depthChoices, this.nodes.depthResponse, null);
      return;
    }
    const cards = this.state.order.slice(0, revealed).map(cardId => CARD_BY_ID.get(cardId));
    const seed = this.arbitrioSeed();
    const snapshot = revealed===total ? whitSessions.consultation({cards,spreadId:this.state.spreadId,question:this.state.intention,seed,generate:whitTarotReading}) : null;
    const synthesis = snapshot?.reading || whitTarotReading({
      cards,
      positions:this.definition.positions.slice(0, revealed),
      seed,
      question:this.state.intention,
      scope:`tiragem-${this.state.spreadId}`
    });
    if (!synthesis) {
      this.nodes.synthesis.hidden = true;
      renderLivingDepth(this.nodes.depthChoices, this.nodes.depthResponse, null);
      return;
    }
    this.synthesis = synthesis;
    this.nodes.synthesisTitle.textContent = synthesis.title;
    this.nodes.synthesisPrompt.textContent = snapshot?.persisted===false ? 'Essência da Tiragem · memória temporária nesta aba' : 'Essência da Tiragem';
    this.nodes.synthesisStory.textContent = synthesis.essence;
    this.nodes.synthesisClosing.textContent = '';
    renderLivingDepth(this.nodes.depthChoices, this.nodes.depthResponse, synthesis);
    this.nodes.synthesisSignature.textContent = creationSignature(synthesis);
    this.nodes.synthesisFacts.replaceChildren();
    this.nodes.synthesis.dataset.complete = String(revealed >= total);
    this.nodes.synthesis.hidden = false;
  },

  render() {
    const definition = this.definition;
    const total = definition.positions.length;
    const usable = this.canUse();
    const revealed = usable ? this.state.revealed : 0;
    this.nodes.eyebrow.textContent = definition.eyebrow;
    this.nodes.name.textContent = definition.name;
    this.nodes.revealed.textContent = String(revealed);
    this.nodes.total.textContent = String(total);
    this.nodes.progress.style.width = `${(revealed / total) * 100}%`;
    this.nodes.board.dataset.spread = definition.id;
    this.nodes.board.dataset.count = String(total);
    this.nodes.board.dataset.locked = String(!usable);
    this.nodes.board.setAttribute('aria-disabled', String(!usable));
    this.nodes.intention.disabled = !usable;
    this.nodes.intention.value = usable ? this.state.intention : '';
    this.nodes.reset.disabled = !usable;
    this.nodes.picker.querySelectorAll('[data-spread]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.spread === definition.id));
    });
    this.renderGate();

    this.renderSynthesis(usable, revealed, total);
    const fragment = document.createDocumentFragment();
    definition.positions.forEach((position, index) => {
      const slot = document.createElement('article');
      slot.className = 'spread-slot';
      slot.setAttribute('role', 'listitem');
      slot.dataset.position = String(index + 1);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'spread-card';
      const visible = usable && index < revealed;
      if (visible) {
        const card = CARD_BY_ID.get(this.state.order[index]);
        button.classList.add('has-card');
        button.setAttribute('aria-label', `${position}: ${card.name}. Ampliar carta.`);
        const image = new Image();
        image.src = `assets/cards/${card.image}`;
        image.alt = card.name;
        image.loading = index < 3 ? 'eager' : 'lazy';
        image.width = 256;
        image.height = 384;
        button.append(image);
        button.addEventListener('click', () => showCardDialog(card, `${index + 1} · ${position.toUpperCase()}`, '', '', {
          scope:`tiragem-${this.state.spreadId}`,
          intention:this.state.intention,
          initialCreation:this.synthesis,
          cards:this.state.order.slice(0, revealed).map(cardId => CARD_BY_ID.get(cardId)),
          positions:definition.positions.slice(0, revealed)
        }));

        slot.append(button);
      } else {
        button.disabled = true;
        button.setAttribute('aria-label', usable ? `${position}: posição ainda oculta` : `${position}: prévia Premium bloqueada`);
      }
      const label = document.createElement('p');
      label.innerHTML = `<b>${index + 1}</b>${position}`;
      if (!visible) slot.append(button);
      slot.append(label);
      fragment.append(slot);
    });
    this.nodes.board.replaceChildren(fragment);

    if (!usable) {
      this.nodes.guidance.textContent = 'As posições estão visíveis em prévia. Confirme a chave da sua conta para revelar cartas.';
      if (currentRoute === 'tiragens') orbCue.textContent = 'Acesso Premium';
    } else if (revealed >= total) {
      this.nodes.guidance.textContent = `${definition.name} completa. Observe relações, repetições e movimento antes de concluir.`;
      if (currentRoute === 'tiragens') orbCue.textContent = 'Tiragem completa';
    } else {
      this.nodes.guidance.textContent = `Próxima: ${definition.positions[revealed]}. Toque na Orbe.`;
      if (currentRoute === 'tiragens') orbCue.textContent = 'Revelar posição';
    }
  },

  reveal() {
    if (!this.canUse()) {
      this.nodes.premiumAction.focus({ preventScroll:true });
      announce('Esta tiragem permanece fechada até a confirmação segura da chave Premium.');
      return;
    }
    const result = revealSpreadPosition(this.state);
    if (result.cardId === null) {
      announce(`${this.definition.name} já está completa.`);
      return;
    }
    this.state = result.state;
    this.save();
    this.render();
    const card = CARD_BY_ID.get(result.cardId);
    const position = this.definition.positions[result.positionIndex];
    announce(`${position}: ${card.name}. Sempre direta.`);
    const slot = this.nodes.board.querySelector(`[data-position="${result.positionIndex + 1}"]`);
    slot?.scrollIntoView?.({ behavior:REDUCED_MOTION ? 'auto' : 'smooth', block:'nearest', inline:'center' });
  },

  disarmReset() {
    clearTimeout(this.resetTimer);
    this.resetArmed = false;
    this.nodes.reset.textContent = 'Recomeçar tiragem';
  },

  reset() {
    if (!this.canUse()) {
      announce('A confirmação Premium é necessária antes de recomeçar esta tiragem.');
      return;
    }
    if (!this.resetArmed && (this.state.revealed || this.nodes.intention.value.trim())) {
      this.resetArmed = true;
      this.nodes.reset.textContent = 'Confirmar recomeço';
      announce('Toque novamente para apagar esta tiragem e sua intenção local.');
      this.resetTimer = setTimeout(() => this.disarmReset(), 4500);
      return;
    }
    const spreadId = this.state.spreadId;
    try { localStorage.removeItem(this.arbitrioSeedKey); } catch {}
    this.disarmReset();
    this.state = createSpreadState(spreadId, CARD_IDS);
    this.nodes.intention.value = '';
    this.save();
    this.render();
    pulseOrb();
    announce(`${this.definition.name} recomeçada. Todas as posições aguardam.`);
  },

  activate() {
    this.render();
    if (this.definition.access === 'premium') void this.verifyPremium({ force:true });
  }
};

spreads.nodes.picker.addEventListener('click', event => {
  const button = event.target.closest('[data-spread]');
  if (button) spreads.select(button.dataset.spread);
});
spreads.nodes.intention.addEventListener('input', () => {
  if (spreads.canUse()) spreads.save();
});
spreads.nodes.reset.addEventListener('click', () => spreads.reset());
spreads.nodes.arbitrioAgain.addEventListener('click', () => spreads.renewFiction());
spreads.nodes.premiumAction.addEventListener('click', () => {
  if (['unavailable', 'unknown'].includes(spreads.premiumAccess.status)) {
    void spreads.verifyPremium({ force:true });
    return;
  }
  applyRoute(spreads.premiumAccess.status === 'signed-out' ? 'conta' : 'premium');
});

const school = createSchoolWorld({
  storage:localStorage,
  cards:CARDS,
  showCard:(card, position, publicHref = '', text = '') => showCardDialog(card, position, publicHref, text, { arbitrio:false }),
  announce
});
const library = createLibraryWorld({
  cards:CARDS,
  showCard:(card, position, publicHref = '', text = '') => showCardDialog(card, position, publicHref, text, {
    arbitrio:true,
    scope:'biblioteca'
  })
});
const journal = createJournalWorld({ announce, storage:localStorage });
const navigate = route => applyRoute(route);
const whit = createWhitWorld({
  storage:localStorage,
  announce,
  navigate,
  cards:CARDS,
  worlds:WORLDS,
  guides:LIBRARY_GUIDES
});
const consultations = createConsultationsWorld({ announce });
const account = createAccountWorld({ announce, onIdentityChange(userId){if(localStorage.setOwner(userId)&&privateViewsReady)resetPrivateViews();} });
const premium = createPremiumWorld({
  navigate,
  announce,
  getSession:() => account.getSession()
});
const store = createStoreWorld({ announce });
const music = createMusicWorld({ announce });
const videos = createVideosWorld({ announce });
const skins = createSkinsWorld({ navigate, announce });

// A mudança de perfil descarta caches, rascunhos visíveis e pedidos antigos de acesso.
function resetPrivateViews(){
  announcer.textContent='';
  whitSessions=createWhitSessions(localStorage);
  clearTimeout(tarot.resetTimer);tarot.resetArmed=false;tarot.nodes.reset.textContent='Novo círculo';
  tarot.state=loadTarotState();tarot.arbitrioByPosition.clear();tarot.sequenceReading=null;tarot.nodes.sequenceQuestion.value='';
  for(const key of ['sequenceTitle','sequenceStatus','sequenceEssence'])tarot.nodes[key].textContent='';
  renderLivingDepth(tarot.nodes.sequenceChoices,tarot.nodes.sequenceResponse,null);
  for(const key of ['arbitrioTitle','arbitrioWhisper','arbitrioStory','arbitrioClosing','arbitrioSignature'])tarot.nodes[key].textContent='';
  tarot.render();
  daily.revealedInMemory.clear();daily.render();
  spreads.entitlementRequest++;spreads.premiumAccess={active:false,status:'unknown',entitlementKey:null};spreads.disarmReset();
  spreads.state=loadSpreadState(rememberedSpreadId());
  for(const key of ['synthesisTitle','synthesisPrompt','synthesisStory','synthesisClosing','synthesisSignature'])spreads.nodes[key].textContent='';
  spreads.render();
  school.resetScope();journal.resetScope();whit.resetScope();
  if(cardDialog.open)cardDialog.close();dialogArbitrioContext=null;dialogCurrentCard=null;renderDialogArbitrio(null);
  for(const node of [dialogCardName,dialogCardPosition,dialogCardOracle,dialogReferenceText,dialogArbitrioTitle,dialogArbitrioClosing,dialogArbitrioSignature])node.textContent='';
  dialogCardImage.removeAttribute('src');dialogCardImage.alt='';dialogPublicLink.removeAttribute('href');
  for(const section of [tarotWorld,dailyWorld,spreadsWorld,schoolWorld,journalWorld,whitWorld])section.inert=localStorage.scope()==='locked';
  memoryPanel.render();
  if(currentRoute==='tiragens'&&localStorage.scope()!=='locked')spreads.verifyPremium();
}
function memoryRecords(){
  const named=record=>({...record,cardNames:record.canonicalIds.map(id=>CARDS.find(card=>card.canonicalId===id)?.name||id)});
  const records=[...whitSessions.history().map(r=>({...r,label:'Tarot Livre'})),...whitSessions.consultations().map(r=>({...r,label:SPREADS[r.spreadId].name}))];
  try{for(const [key,value] of Object.entries(localStorage.exportCurrent().records).filter(([key])=>key.startsWith('divina-bruxa.whit.daily.snapshot.v1.')).slice(-8)){
    const r=JSON.parse(value);if(CARDS.some(c=>c.canonicalId===r.canonicalId)&&r.reading?.title&&r.reading?.essence&&typeof r.reading?.depthResponses?.complete==='string')records.push({...r,canonicalIds:[r.canonicalId],label:'Carta do Dia · '+r.dateKey});
  }}catch{}
  return records.map(named);
}
const memoryPanel=createPrivateMemoryPanel({storage:localStorage,getRecords:memoryRecords,compose:value=>journal.compose(value),onDataChange:resetPrivateViews,announce});
const cardMemoryActions=document.createElement('div');cardMemoryActions.className='card-memory-actions';
for(const [label,action] of [
  ['Estudar na Escola',()=>{if(!dialogCurrentCard)return;school.openCard(dialogCurrentCard);cardDialog.close();applyRoute('escola');}],
  ['Refletir no Diário',()=>{if(!dialogCurrentCard)return;const card=dialogCurrentCard;const reading=dialogCreation;cardDialog.close();applyRoute('diario');journal.compose({title:card.name,body:[card.name,reading?.essence||'', 'Minha reflexão:'].filter(Boolean).join('\n\n'),tags:['tarot',card.name]});}]
]){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',action);cardMemoryActions.append(b);}
dialogPublicLink.after(cardMemoryActions);
privateViewsReady=true;
resetPrivateViews();
account.restoreIdentity();
addEventListener('focus',()=>account.recheckIdentity());
addEventListener('storage',event=>{if(event.key===null||event.key?.startsWith('divina-bruxa.private.v6.')||event.key?.startsWith('divina-bruxa-3.diario.')||event.key?.startsWith('divina-bruxa.whit.'))resetPrivateViews();});

document.querySelector('#closeCardDialog').addEventListener('click', () => cardDialog.close());
cardDialog.addEventListener('click', event => {
  const box = cardDialog.getBoundingClientRect();
  const outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
  if (outside) cardDialog.close();
});

tarot.render();
daily.render();
spreads.renderPicker();
spreads.render();

livingUniverse = createLivingUniverseV524();
orbEngine = new RealityOrbEngine(document.querySelector('#orbCanvas'), {
  onTap: detail => handleOrb(detail),
  onDoubleTap: () => {
    closeMap({ restoreFocus:false, onClosed:() => applyRoute('tarot') });
  }
});
globalThis.divinaRealityOrb = orbEngine;

applyRoute(normalizedRoute(location.hash), { push:false, focus:false, animate:false });

if ('serviceWorker' in navigator) {
  addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('./sw.js?v=alma-divina-experiencia-1.0.0', { updateViaCache:'none' });
      await registration.update();
      if (registration.waiting) registration.waiting.postMessage({ type:'SKIP_WAITING' });
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) worker.postMessage({ type:'SKIP_WAITING' });
        });
      });
    } catch {}
  }, { once:true });
}
