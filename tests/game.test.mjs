import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDeck, shuffle, attrs, isSet, findAllSets, explainSet, newGame, takeSet, claimNoSet, isGameOver } from '../game.js';

const card = (a, b, c, d) => a * 27 + b * 9 + c * 3 + d;

// Maximale verzameling zonder set (20 kaarten), gevonden door gretig zoeken met herstarts.
function capSet() {
  let seed = 1;
  const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let attempt = 0; attempt < 200000; attempt++) {
    const cap = [];
    for (const c of shuffle(createDeck(), rng))
      if (!findAllSets([...cap, c]).length) cap.push(c);
    if (cap.length === 20) return cap;
  }
  throw new Error('geen cap-set gevonden');
}

test('deck heeft 81 unieke kaarten', () => {
  assert.equal(new Set(createDeck().map((c) => attrs(c).join())).size, 81);
});

test('isSet', () => {
  assert.ok(isSet(card(0, 0, 0, 0), card(1, 0, 0, 0), card(2, 0, 0, 0)));
  assert.ok(isSet(card(0, 0, 0, 0), card(1, 1, 1, 1), card(2, 2, 2, 2)));
  assert.ok(!isSet(card(0, 0, 0, 0), card(1, 0, 0, 0), card(2, 1, 0, 0)));
});

test('1080 sets in het volledige deck', () => assert.equal(findAllSets(createDeck()).length, 1080));

test('explainSet benoemt de foute eigenschap', () => {
  const r = explainSet([card(0, 0, 0, 0), card(1, 0, 0, 0), card(2, 1, 0, 0)]);
  assert.deepEqual(r.map((p) => p.ok), [true, false, true, true]);
  assert.equal(r[1].detail, '2× rood, 1× groen');
});

test('12 kaarten: aanvullen op dezelfde plekken', () => {
  const state = { table: createDeck().slice(0, 12), deck: [50, 51, 52, 53] };
  const next = takeSet(state, [0, 1, 2]);
  assert.deepEqual(next.table.slice(0, 4), [50, 51, 52, 3]);
  assert.deepEqual(next.deck, [53]);
});

test('15 kaarten: niet aanvullen', () => {
  const next = takeSet({ table: createDeck().slice(0, 15), deck: [50, 51, 52] }, [0, 1, 2]);
  assert.equal(next.table.length, 12);
  assert.equal(next.deck.length, 3);
});

test('lege stapel: niet aanvullen', () => {
  assert.equal(takeSet({ table: createDeck().slice(0, 12), deck: [] }, [0, 1, 2]).table.length, 9);
});

test('geen set claimen: goed en fout', () => {
  const wrong = claimNoSet({ table: [0, 1, 2], deck: [3, 4, 5] });
  assert.equal(wrong.ok, false);
  assert.equal(wrong.state.table.length, 3);

  const cap = capSet();
  const right = claimNoSet({ table: cap.slice(0, 12), deck: cap.slice(12, 15) });
  assert.equal(right.ok, true);
  assert.equal(right.state.table.length, 15);
});

test('cap-set van 20 bevat geen set, 21e kaart altijd wel', () => {
  const cap = capSet();
  assert.deepEqual(findAllSets(cap), []);
  for (const c of createDeck().filter((c) => !cap.includes(c)))
    assert.ok(findAllSets([...cap, c]).length);
  assert.ok(isGameOver({ table: cap, deck: [] }));
});

test('volledige spellen lopen door tot het einde', () => {
  for (let i = 0; i < 200; i++) {
    let state = newGame();
    let taken = 0;
    while (!isGameOver(state)) {
      const sets = findAllSets(state.table);
      if (sets.length) {
        state = takeSet(state, sets[0]);
        taken += 3;
      } else state = claimNoSet(state).state;
      assert.ok(state.table.length <= 21);
      assert.equal(state.table.length + state.deck.length + taken, 81);
    }
  }
});
