const assert = require('assert');
const { merge, queue, today, dayKey, daysInRow, lastDays } = require('./logic.js');
const { CHAPTERS, QUESTIONS: Q } = require('./questions.js');
const all = Object.values(Q).flat();
for (const [text, choices, why] of all) assert(text && why && new Set(choices).size === 4, text);
assert.strictEqual(new Set(all.map(q => q[0])).size, all.length, '문제 글 중복');
assert.deepStrictEqual(merge({ a: [1, 2], b: [0, 1] }, { a: [0, 1], b: [1, 3], c: [1, 1] }), { a: [1, 2], b: [1, 3], c: [1, 1] });
const qs = [['a'], ['b'], ['c']], p = { a: [0, 5], b: [1, 3] };
assert.deepStrictEqual(queue(qs, p, false).map(q => q[0]), ['c', 'b', 'a']);
assert.deepStrictEqual(queue(qs, p, true).map(q => q[0]), ['a']);
const now = Date.now();
assert.deepStrictEqual(today({ a: [1, now], b: [0, now], c: [1, now - 2 * 86400000] }, now), { total: 2, right: 1 });
const at = n => new Date(2026, 0, 3 - n, 12).getTime(), days = { [dayKey(at(1))]: [1, at(1)], [dayKey(at(2))]: [3, at(2)] };
assert.strictEqual(dayKey(at(0)), '@2026-01-03');
assert.strictEqual(daysInRow(days, at(0)), 2);
assert.strictEqual(daysInRow(days, at(-2)), 0);
assert.deepStrictEqual(today(days, at(1)), { total: 0, right: 0 });
assert.deepStrictEqual(lastDays(days, 3, at(0)).map(x => x.count), [3, 1, 0]);
for (const c of Object.values(CHAPTERS).flat()) {
  assert(c.terms.length >= 5 && c.q.length >= 4 && c.q.length <= 10, c.name);
  assert.strictEqual(new Set(c.terms.map(t => t[0])).size, c.terms.length, c.name + ' 용어 중복');
}
assert.deepStrictEqual(today({ '#한능검:8조법': [1, now] }, now), { total: 0, right: 0 });
console.log('ok', all.length, '챕터', Object.values(CHAPTERS).flat().length);
