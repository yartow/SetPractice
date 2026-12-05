// Pure spellogica van Set: geen DOM, geen opslag.
// Een kaart is een getal 0..80: vier cijfers in het drietallig stelsel.

export const PROPS = [
  { name: 'Aantal', values: ['1', '2', '3'] },
  { name: 'Kleur', values: ['rood', 'groen', 'paars'] },
  { name: 'Vulling', values: ['vol', 'gestreept', 'leeg'] },
  { name: 'Vorm', values: ['ruit', 'ovaal', 'golf'] },
];

export const BASE = 12;

export const attrs = (card) => [27, 9, 3, 1].map((p) => Math.floor(card / p) % 3);

export const createDeck = () => Array.from({ length: 81 }, (_, i) => i);

export function shuffle(items, rng = Math.random) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Alle gelijk of alle verschillend <=> de som is deelbaar door 3.
export function isSet(a, b, c) {
  const x = attrs(a), y = attrs(b), z = attrs(c);
  return x.every((v, i) => (v + y[i] + z[i]) % 3 === 0);
}

export function findAllSets(cards) {
  const found = [];
  for (let i = 0; i < cards.length - 2; i++)
    for (let j = i + 1; j < cards.length - 1; j++)
      for (let k = j + 1; k < cards.length; k++)
        if (isSet(cards[i], cards[j], cards[k])) found.push([cards[i], cards[j], cards[k]]);
  return found;
}

export function explainSet(cards) {
  const all = cards.map(attrs);
  return PROPS.map((prop, i) => {
    const counts = [0, 0, 0];
    all.forEach((a) => counts[a[i]]++);
    return {
      name: prop.name,
      ok: !counts.includes(2),
      detail: counts
        .map((n, v) => (n ? `${n}× ${prop.values[v]}` : ''))
        .filter(Boolean)
        .join(', '),
    };
  });
}

export function newGame(rng = Math.random) {
  const deck = shuffle(createDeck(), rng);
  return { table: deck.slice(0, BASE), deck: deck.slice(BASE) };
}

// Verwijdert een set. Bij 12 of minder komen nieuwe kaarten op dezelfde plekken,
// bij meer dan 12 wordt niet aangevuld.
export function takeSet({ table, deck }, cards) {
  const refill = table.length - 3 < BASE ? Math.min(3, deck.length) : 0;
  const fresh = deck.slice(0, refill);
  let n = 0;
  const next = table
    .map((card) => (cards.includes(card) ? (n < fresh.length ? fresh[n++] : null) : card))
    .filter((card) => card !== null);
  return { table: next, deck: deck.slice(refill) };
}

// De speler beweert dat er geen set ligt.
export function claimNoSet(state) {
  if (findAllSets(state.table).length) return { ok: false, state };
  return {
    ok: true,
    state: {
      table: state.table.concat(state.deck.slice(0, 3)),
      deck: state.deck.slice(3),
    },
  };
}

export const isGameOver = ({ table, deck }) => deck.length === 0 && findAllSets(table).length === 0;
