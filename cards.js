import { attrs, PROPS } from './game.js';

// Verschillen ook in helderheid, zodat ze bij kleurenblindheid uit elkaar te houden zijn.
const COLORS = ['#e5383b', '#12995a', '#4b2ea8'];

const SHAPES = [
  'M25 4 L47 50 L25 96 L3 50 Z',
  'M25 5 C37 5 46 14 46 26 L46 74 C46 86 37 95 25 95 C13 95 4 86 4 74 L4 26 C4 14 13 5 25 5 Z',
  'M14 6 C28 1 47 9 46 29 C45 46 36 54 38 68 C40 78 50 82 44 90 C37 99 20 97 11 90 C1 82 4 68 9 58 C15 45 14 38 8 30 C1 20 3 10 14 6 Z',
];

export const patternDefs = () =>
  COLORS.map(
    (c, i) => `<pattern id="stripe${i}" width="8" height="7" patternUnits="userSpaceOnUse">
      <rect width="8" height="2.8" fill="${c}"/></pattern>`,
  ).join('');

export function cardSVG(card) {
  const [count, color, fill, shape] = attrs(card);
  const paint = [COLORS[color], `url(#stripe${color})`, 'none'][fill];
  const width = 170;
  const used = (count + 1) * 50 + count * 10;
  const start = (width - used) / 2;
  let body = '';
  for (let i = 0; i <= count; i++) {
    body += `<path transform="translate(${start + i * 60} 0)" d="${SHAPES[shape]}" fill="${paint}" stroke="${COLORS[color]}" stroke-width="4.5" stroke-linejoin="round"/>`;
  }
  return `<svg viewBox="-3 -3 176 106" aria-hidden="true">${body}</svg>`;
}

export function cardLabel(card) {
  const [n, c, f, s] = attrs(card);
  return `${PROPS[0].values[n]} ${PROPS[1].values[c]} ${PROPS[2].values[f]} ${PROPS[3].values[s]}`;
}
