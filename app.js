import { BASE, findAllSets, isSet, explainSet, newGame, takeSet, claimNoSet, isGameOver, shuffle } from './game.js';
import { cardSVG, cardLabel, patternDefs } from './cards.js';

const STATE_KEY = 'setpractice.state.v1';
const SETTINGS_KEY = 'setpractice.settings.v1';
const $ = (id) => document.getElementById(id);

const load = (key) => {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
};
const save = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* privémodus */ }
};

const settings = { timer: false, count: true, ...load(SETTINGS_KEY) };

const fresh = () => ({ ...newGame(), found: 0, hinted: 0, hints: 0, errors: 0, elapsed: 0, seen: [] });

const valid = (s) => s && Array.isArray(s.table) && Array.isArray(s.deck) && Array.isArray(s.seen);

let game = load(STATE_KEY);
if (!valid(game)) game = fresh();

let selected = [];
let sets = [];          // sets op tafel, in willekeurige volgorde
let revealed = false;   // zijn de antwoordknoppen zichtbaar?
let shown = null;       // index van de gemarkeerde set
let busy = false;       // tijdens animaties
let lastTick = Date.now();
let toastTimer;

const persist = () => save(STATE_KEY, game);
const buzz = (pattern) => navigator.vibrate?.(pattern);
const key = (cards) => [...cards].sort((a, b) => a - b).join('-');

function toast(html, kind = '') {
  const el = $('toast');
  el.innerHTML = html;
  el.className = `visible ${kind}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.className = ''), kind === 'bad' ? 3800 : 2200);
}

// Na elke wijziging op tafel: antwoorden opnieuw berekenen en dichtklappen.
function tableChanged() {
  selected = [];
  sets = shuffle(findAllSets(game.table));
  revealed = false;
  shown = null;
  persist();
  render();
  if (isGameOver(game)) showEnd();
}

function render(newCards = []) {
  const board = $('board');
  board.style.setProperty('--rows', Math.max(BASE, game.table.length) / 3);
  board.replaceChildren(...game.table.map((card) => {
    const b = document.createElement('button');
    b.className = 'card';
    if (newCards.includes(card)) b.classList.add('enter');
    b.dataset.card = card;
    b.setAttribute('aria-label', cardLabel(card));
    b.innerHTML = cardSVG(card);
    return b;
  }));
  paint();
  renderAnswers();
  renderStats();
}

function paint() {
  for (const el of $('board').children) {
    const card = Number(el.dataset.card);
    el.classList.toggle('selected', selected.includes(card));
    el.classList.toggle('hint', shown !== null && sets[shown].includes(card));
    el.setAttribute('aria-pressed', selected.includes(card));
  }
}

function renderAnswers() {
  const box = $('answers');
  const button = (text, onClick, active) => {
    const b = document.createElement('button');
    b.className = active ? 'chip active' : 'chip';
    b.textContent = text;
    b.onclick = onClick;
    return b;
  };
  if (!settings.count) {
    box.replaceChildren(button(shown === null ? 'Toon een set' : 'Verberg set', () => {
      if (!sets.length) {
        countEmptyHint();
        return toast('Er ligt nu geen set.');
      }
      toggleHint(0);
    }, shown !== null));
  } else if (!revealed) {
    // Dichtgeklapt, anders verraadt het aantal knoppen al of er een set ligt.
    box.replaceChildren(button('Toon antwoorden', () => {
      revealed = true;
      if (!sets.length) countEmptyHint();
      renderAnswers();
    }));
  } else if (!sets.length) {
    box.replaceChildren(Object.assign(document.createElement('p'), { textContent: 'Er ligt geen set.' }));
  } else {
    const label = Object.assign(document.createElement('span'), { textContent: 'Antwoord' });
    box.replaceChildren(label, ...sets.map((_, i) => {
      const b = button(String(i + 1), () => toggleHint(i), shown === i);
      b.classList.add('number');
      b.setAttribute('aria-label', `Antwoord ${i + 1}`);
      return b;
    }));
  }
}

function countHint() {
  game.hints++;
  persist();
  renderStats();
}

// "Er ligt geen set" telt als hint, maar maar een keer per tafel.
function countEmptyHint() {
  if (game.emptyHint === key(game.table)) return;
  game.emptyHint = key(game.table);
  countHint();
}

function toggleHint(i) {
  if (busy) return;
  shown = shown === i ? null : i;
  if (shown !== null && !game.seen.includes(key(sets[i]))) {
    game.seen.push(key(sets[i]));
    countHint();
  }
  selected = [];
  paint();
  renderAnswers();
}

function renderStats() {
  $('sDeck').textContent = game.deck.length;
  $('sSets').textContent = game.found;
  $('sHints').textContent = game.hints;
  $('timerBox').hidden = !settings.timer;
  $('sTime').textContent = formatTime(game.elapsed);
}

const formatTime = (ms) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

const animate = (cards, cls, ms) => new Promise((done) => {
  const els = [...$('board').children].filter((el) => cards.includes(Number(el.dataset.card)));
  els.forEach((el) => el.classList.add(cls));
  setTimeout(() => { els.forEach((el) => el.classList.remove(cls)); done(); }, ms);
});

async function onCard(card) {
  if (busy) return;
  selected = selected.includes(card) ? selected.filter((c) => c !== card) : [...selected, card];
  buzz(8);
  paint();
  if (selected.length < 3) return;

  busy = true;
  const picked = selected;
  const current = game; // kan tijdens de animatie vervangen worden door Nieuw spel
  if (isSet(...picked)) {
    buzz([20, 40, 20]);
    await animate(picked, 'good', 450);
    if (game !== current) return;
    const before = game.table;
    if (game.seen.includes(key(picked))) game.hinted++;
    game.found++;
    Object.assign(game, takeSet(game, picked));
    busy = false;
    toast('Set! ✓', 'good');
    tableChanged();
    markNew(before);
  } else {
    buzz(120);
    game.errors++;
    persist();
    const rows = explainSet(picked)
      .map((p) => `<li class="${p.ok ? 'ok' : 'no'}">${p.ok ? '✓' : '✗'} <b>${p.name}</b> ${p.detail}</li>`)
      .join('');
    toast(`<strong>Geen set</strong><ul>${rows}</ul>`, 'bad');
    await animate(picked, 'bad', 550);
    if (game !== current) return;
    selected = [];
    busy = false;
    paint();
  }
}

function markNew(before) {
  for (const el of $('board').children)
    if (!before.includes(Number(el.dataset.card))) el.classList.add('enter');
}

function onNoSet() {
  if (busy) return;
  const before = game.table;
  const { ok, state } = claimNoSet(game);
  if (!ok) {
    buzz(120);
    game.errors++;
    persist();
    toast('<strong>Fout: er ligt wel een set.</strong><br>Zoek verder!', 'bad');
    return;
  }
  Object.assign(game, state);
  toast('Klopt, geen set. Drie kaarten erbij.', 'good');
  tableChanged();
  markNew(before);
}

function showEnd() {
  const rows = [
    ['Sets gevonden', game.found],
    ['waarvan met hint', game.hinted],
    ['Hints gebruikt', game.hints],
    ['Fouten', game.errors],
    ['Kaarten over', game.table.length],
  ];
  if (settings.timer) rows.push(['Tijd', formatTime(game.elapsed)]);
  $('summary').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  if (!$('end').open) $('end').showModal();
}

function restart() {
  game = fresh();
  busy = false;
  lastTick = Date.now();
  for (const d of document.querySelectorAll('dialog[open]')) d.close();
  tableChanged();
}

// De tijd loopt alleen als de app zichtbaar is, er geen venster open staat en het spel bezig is.
setInterval(() => {
  const now = Date.now();
  if (settings.timer && !document.hidden && !document.querySelector('dialog[open]') && !isGameOver(game)) {
    game.elapsed += now - lastTick;
    $('sTime').textContent = formatTime(game.elapsed);
  }
  lastTick = now;
}, 500);

document.addEventListener('visibilitychange', () => {
  lastTick = Date.now();
  if (document.hidden) persist();
});
window.addEventListener('pagehide', persist);

$('board').addEventListener('click', (e) => {
  const el = e.target.closest('.card');
  if (el) onCard(Number(el.dataset.card));
});
$('noSet').onclick = onNoSet;
$('openSettings').onclick = () => $('settings').showModal();
$('closeSettings').onclick = () => $('settings').close();
$('reset').onclick = () => $('confirm').showModal();
$('confirmNo').onclick = () => $('confirm').close();
$('confirmYes').onclick = restart;
$('again').onclick = restart;
$('end').addEventListener('cancel', (e) => e.preventDefault());

for (const [id, name] of [['optTimer', 'timer'], ['optCount', 'count']]) {
  $(id).checked = settings[name];
  $(id).onchange = (e) => {
    settings[name] = e.target.checked;
    save(SETTINGS_KEY, settings);
    shown = null;
    revealed = false;
    paint();
    renderAnswers();
    renderStats();
  };
}

$('defs').innerHTML = patternDefs();
$('version').textContent = `Versie ${self.APP_VERSION}`;
tableChanged();

if (new URLSearchParams(location.search).has('debug')) {
  window.__game = { get state() { return game; }, sets: () => findAllSets(game.table), refresh: tableChanged };
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
