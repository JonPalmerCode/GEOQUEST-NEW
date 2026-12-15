import { listSlots, startSlot, deleteSlot, getCurrentCountry, setCurrentCountry, activeSlotNumber, hasCrossedBorder, isCollectionFought, markCollectionFought, appendJournalEntry, setCountryFlag, addCountryKnowledge } from './core/save.js';
import { heathenArmyData } from './data/heathenArmy.js';
import { worldState, setPreviewUnlockAll, getPreviewUnlockAll } from './core/world.js';
import { COLLECTIONS, getCollectionProgress } from './core/collections.js';
import { buildGlobe } from './globe/globe.js';

const app = document.getElementById('app');
const ui = document.getElementById('ui');
let current = null; // { dispose }

function clearUi() { ui.replaceChildren(); }
function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
function toast(msg, ms = 3800) { const t = el(`<div class="gq-toast"></div>`); t.textContent = msg; ui.appendChild(t); setTimeout(() => t.remove(), ms); }
const fade = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'gq-fade' }));
let fadeTimer = 0;
function swap(next) {
  // dim the screen while one scene is replaced by the next, then lift it once the new one has drawn
  fade.style.transition = 'none'; fade.classList.add('on'); void fade.offsetWidth; clearTimeout(fadeTimer);
  current?.dispose(); current = next;
  fadeTimer = setTimeout(() => { fade.style.transition = ''; fade.classList.remove('on'); }, next ? 350 : 80);
}

// ---------- title / save slots ----------
function showTitle() {
  swap(null); clearUi();
  const slots = listSlots();
  const root = el(`<div class="gq-title"><h1>GEOQUEST</h1><p>Explore the world on foot. Uncover its history.</p><div class="gq-slots"></div></div>`);
  const wrap = root.querySelector('.gq-slots');
  for (const s of slots) {
    const card = el(`<div class="gq-slot"><h3>Save slot ${s.slot}</h3><small></small><div class="row"></div></div>`);
    card.querySelector('small').textContent = s.exists ? `At ${s.currentCountry} · ${s.crossed} countries crossed · ${s.journal} journal entries · ${new Date(s.updatedAt).toLocaleDateString()}` : 'Empty';
    const row = card.querySelector('.row');
    const play = el(`<button class="gq-btn">${s.exists ? 'Continue' : 'New game'}</button>`);
    play.onclick = () => { startSlot(s.slot, { fresh: !s.exists }); showGlobe(); };
    row.appendChild(play);
    if (s.exists) { const del = el(`<button class="gq-btn ghost">Delete</button>`); del.onclick = () => { if (confirm(`Delete save slot ${s.slot}?`)) { deleteSlot(s.slot); showTitle(); } }; row.appendChild(del); }
    wrap.appendChild(card);
  }
  ui.appendChild(root);
}

// ---------- globe ----------
function showGlobe() {
  clearUi();
  const countries = worldState();
  const startId = countries.some((c) => c.id === getCurrentCountry()) ? getCurrentCountry() : 'denmark';
  const globe = buildGlobe({
    container: app, countries, startCountryId: startId,
    onArrive: (id) => { setCurrentCountry(id); enterCountry(id); },
    onLockedClick: (c) => toast(`${c.name} is locked. ${c.hint}`),
  });
  swap(globe);

  const sc = COLLECTIONS.scandinavianUnity, prog = getCollectionProgress(sc);
  const top = el(`<div class="gq-hud-top"><div class="gq-chip"><b>Slot ${activeSlotNumber()}</b> · click a gold beacon to sail · drag to spin · scroll to zoom</div><div class="gq-chip"></div></div>`);
  top.children[1].innerHTML = `<b>${sc.name}</b> ${prog.completedCount}/${prog.total}${isCollectionFought(sc.id) ? ' — Army followed' : ''}`;
  const bottom = el(`<div class="gq-bottom"></div>`);
  const menu = el(`<button class="gq-btn ghost">Save slots</button>`); menu.onclick = showTitle;
  const dev = el(`<button class="gq-btn ghost"></button>`);
  const setDev = () => { dev.textContent = getPreviewUnlockAll() ? 'Preview: unlock all ✓' : 'Preview: unlock all countries'; };
  setDev(); dev.onclick = () => { setPreviewUnlockAll(!getPreviewUnlockAll()); showGlobe(); };
  bottom.append(menu, dev);
  if (prog.isComplete && !isCollectionFought(sc.id)) { const raise = el(`<button class="gq-btn gq-raise">\u2694 Follow the Great Heathen Army</button>`); raise.onclick = enterBattle; bottom.prepend(raise); setTimeout(() => toast('You have learned the whole Viking north. Now follow the Danish-led Great Heathen Army to England.', 6000), 800); }
  const cw = COLLECTIONS.classicalWorld, cp = getCollectionProgress(cw);
  const chip2 = el(`<div class="gq-chip"></div>`); chip2.innerHTML = `<b>${cw.name}</b> ${cp.completedCount}/${cp.total}${isCollectionFought(cw.id) ? ' \u2014 Alexander followed' : ''}`; top.appendChild(chip2);
  if (cp.isComplete && !isCollectionFought(cw.id)) { const g = el(`<button class="gq-btn gq-raise">\u2694 Follow Alexander to Gaugamela</button>`); g.onclick = enterGaugamela; bottom.prepend(g); setTimeout(() => toast('You have learned the classical world. Alexander is marching on the Persian Empire.', 6000), 800); }
  ui.append(top, bottom);
  window.__gq = { globe, enterCountry, enterArena, enterGaugamela };
}

// ---------- country (lazy-loaded) ----------
async function enterCountry(id) {
  const c = worldState().find((w) => w.id === id); if (!c) return showGlobe();
  clearUi(); swap(null);
  const loading = el(`<div class="gq-toast" style="bottom:50%">${c.id === 'china' ? 'Riding the Silk Road to' : 'Sailing into'} ${c.name}…</div>`); ui.appendChild(loading);
  const mod = await c.load();
  loading.remove();
  const scene = mod.buildCountry({ container: app, ui, data: c.data, onReturnToGlobe: showGlobe, onReenter: () => enterCountry(id), launchArena: (arenaId) => enterArena(arenaId, id) });
  swap(scene); window.__gq = { ...window.__gq, explorer: scene.explorer };
  if (!mod.ownUi) { const back = el(`<div class="gq-bottom"><button class="gq-btn">Return to globe (G)</button></div>`); back.firstChild.onclick = showGlobe; ui.appendChild(back); }
}

// ---------- battle arenas reached from inside a country (Hastings, the Armada...) ----------
const ARENAS = {
  hastings: { load: () => import('./countries/hastings.js'), data: () => import('./data/england.js').then((m) => m.hastingsData), reward: 25, journal: { title: 'The Battle of Hastings', text: 'On 14 October 1066 Harold\u2019s shield wall held for most of a day on Senlac Hill. Then it broke, Harold fell, and William became king.' } },
  armada: { load: () => import('./countries/armada.js'), data: () => import('./data/england.js').then((m) => m.armadaData), reward: 25, journal: { title: 'Fireships at Calais', text: 'On the night of 7 August 1588 eight English fireships scattered the Armada\u2019s crescent off Calais without burning a single Spanish ship.' } },
};
const GEN = {
  kadesh: ['Kadesh, 1274 BC', 'Ramesses II met the Hittite king Muwatalli II at Kadesh, the largest chariot battle ever fought. Both sides claimed victory; the peace treaty that followed is the oldest surviving in the world.'],
  thermopylae: ['Thermopylae, 480 BC', 'Leonidas and his Spartans, with allied Greeks, held a narrow pass against the Persian army for days before a traitor showed the Persians a path round. The stand bought Greece time.'],
  marathon: ['Marathon, 490 BC', 'Athenians and Plataeans charged the Persian landing at Marathon and won, defeating a far larger army and saving Athens.'],
  zama: ['Zama, 202 BC', 'Scipio Africanus defeated Hannibal at Zama, ending the Second Punic War and making Rome master of the western Mediterranean.'],
  changping: ['Changping, 260 BC', 'Qin defeated Zhao at Changping, the bloodiest battle of the Warring States and a long step towards Qin unifying China.'],
};
for (const [k, [title, text]] of Object.entries(GEN)) ARENAS[k] = { load: () => import('./countries/battle-arena.js'), data: () => import('./data/arenas.js').then((m) => m.ARENA_DATA[k]), reward: 25, journal: { title, text } };
async function enterArena(arenaId, backTo) {
  const a = ARENAS[arenaId]; clearUi(); swap(null);
  const [mod, data] = await Promise.all([a.load(), a.data()]);
  const scene = mod.buildCountry({ container: app, ui, data, onReturnToGlobe: () => enterCountry(backTo), onExit: (won) => { if (won) { setCountryFlag(backTo, arenaId + 'Done'); addCountryKnowledge(backTo, a.reward); appendJournalEntry(a.journal); } enterCountry(backTo); } });
  swap(scene); window.__gq = { ...window.__gq, explorer: scene.explorer };
}

// ---------- the Great Heathen Army battle (from the globe) ----------
async function enterBattle() {
  const sc = COLLECTIONS.scandinavianUnity; clearUi(); swap(null);
  const mod = await import('./countries/heathen-army.js');
  const scene = mod.buildCountry({ container: app, ui, data: heathenArmyData, onReturnToGlobe: showGlobe, onWon: () => { markCollectionFought(sc.id); appendJournalEntry({ title: 'The Great Heathen Army', text: 'With Scandinavia explored, you followed the Danish-led Great Heathen Army to England, and the road lay open.' }); } });
  swap(scene); window.__gq = { ...window.__gq, explorer: scene.explorer };
}

async function enterGaugamela() {
  const cw = COLLECTIONS.classicalWorld; clearUi(); swap(null);
  const [mod, m] = await Promise.all([import('./countries/battle-arena.js'), import('./data/arenas.js')]);
  const scene = mod.buildCountry({ container: app, ui, data: m.ARENA_DATA.gaugamela, onReturnToGlobe: showGlobe, onExit: (won) => { if (won) { markCollectionFought(cw.id); appendJournalEntry({ title: 'Gaugamela, 331 BC', text: 'Alexander\u2019s army broke Darius III\u2019s far larger host at Gaugamela, and the Persian Empire fell to him.' }); } showGlobe(); } });
  swap(scene); window.__gq = { ...window.__gq, explorer: scene.explorer };
}

showTitle();
