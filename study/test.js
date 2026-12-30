const assert = require('assert');
const { merge, queue, today, dayKey, daysInRow, lastDays, parseKey, grade, examScore } = require('./logic.js');
const { CHAPTERS, QUESTIONS: Q } = require('./questions.js');
const all = Object.values(Q).flat();
const NOTES = require('./notes.js'), terms = Object.values(CHAPTERS).flat().flatMap(c => c.terms.map(t => t[0]));
assert.deepStrictEqual(Object.keys(NOTES).sort(), [...terms].sort(), '개념 설명 누락 또는 남는 항목');
assert(Object.values(NOTES).every(n => n[0] && n[1]));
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
assert.strictEqual(parseKey('①②, 3 4\n5', 5, 5), '12345');
assert.strictEqual(parseKey('12345', 5, 4), null);
assert.strictEqual(parseKey('1234', 5, 5), null);
assert.strictEqual(parseKey('1234a', 5, 5), null);
assert.deepStrictEqual(grade('12045', '12345'), { right: 4, wrong: [3] });
assert.deepStrictEqual(today({ '!심화:73': [40, now] }, now), { total: 0, right: 0 });
const ANSWERS = require('./answers.js');
for (const [level, rounds] of Object.entries(ANSWERS)) {
  assert(Object.keys(rounds).length >= 10, level);
  for (const [round, [key, scores]] of Object.entries(rounds)) {
    assert(new RegExp(level === '심화' ? '^[1-5]{50}$' : '^[1-4]{50}$').test(key), level + round);
    assert.strictEqual([...scores].reduce((n, s) => n + Number(s), 0), 100, level + round);
  }
}
assert.deepStrictEqual(examScore('심화', '11', '11', '23'), { points: 5, rank: '불합격' });
const full = '1'.repeat(50), two = '2'.repeat(50);
assert.deepStrictEqual(examScore('심화', full, full, two), { points: 100, rank: '1급' });
assert.deepStrictEqual(examScore('기본', '1'.repeat(30) + '0'.repeat(20), full, two), { points: 60, rank: '6급' });
assert(CHAPTERS['한능검'].every(c => c.era), '시대 없는 챕터');
console.log('ok', all.length, '챕터', Object.values(CHAPTERS).flat().length);
