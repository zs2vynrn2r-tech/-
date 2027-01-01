const assert = require('assert');
const { merge, queue, today, dayKey, daysInRow, lastDays, grade, examScore, paperUrl, paperPdf, tipRows, summary, nextExam, plan } = require('./logic.js');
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
assert.deepStrictEqual(grade('12045', '12345'), { right: 4, wrong: [3] });
assert.deepStrictEqual(today({ '!심화:73': [40, now] }, now), { total: 0, right: 0 });
const ANSWERS = require('./answers.js');
assert.deepStrictEqual(require('./logic.js').merge({ old: [1, 5], fresh: [1, 20] }, { '#reset': [1, 10] }), { fresh: [1, 20], '#reset': [1, 10] });
assert.deepStrictEqual(nextExam(new Date(2026, 11, 31, 23).getTime()), { round: 82, date: '2027-02-13', days: 44, apply: '접수 1.12~1.19 (12일 뒤 시작)' });
assert.strictEqual(nextExam(new Date(2027, 0, 19, 22).getTime()).apply, '접수 1.12~1.19 (지금 접수 중)');
assert.strictEqual(nextExam(new Date(2027, 0, 20).getTime()).apply, '접수 1.12~1.19 (정기 접수 마감)');
assert.strictEqual(nextExam(new Date(2027, 10, 1).getTime()).apply, '접수일은 누리집에서 확인');
assert.strictEqual(nextExam(new Date(2027, 1, 13, 9).getTime()).days, 0);
assert.strictEqual(nextExam(new Date(2027, 1, 14).getTime()).round, 83);
assert.strictEqual(nextExam(new Date(2028, 0, 1).getTime()), null);
assert.deepStrictEqual(plan(35, 0, 44, 60), { need: 3, review: 0, chapters: 5, papers: 0, half: false, quiz: false, short: false });
assert.deepStrictEqual(plan(35, 0, 44, 240), { need: 3, review: 0, chapters: 6, papers: 1, half: false, quiz: false, short: false });
assert.strictEqual(plan(35, 0, 44, 30).short, true);
assert.strictEqual(plan(35, 0, 44, 5).chapters, 0);
assert.strictEqual(plan(0, 35, 20, 120).papers, 1);
assert.strictEqual(plan(0, 35, 0, 70).half, true);
const { STORY, CHART, SECTIONS } = require('./story.js'), ART = require('./art.js');
const chapterList = Object.values(require('./questions.js').CHAPTERS).flat();
for (const [name, line] of Object.entries(SECTIONS)) {
  const chapter = chapterList.find(c => c.name === name), parts = line.split(';').map(p => p.match(/^(\w+) (.+) ([\d,]+)$/));
  assert(chapter && parts.every(m => m && ART[m[1]]), '영역 표기 오류: ' + line);
  assert.deepStrictEqual(parts.flatMap(m => m[3].split(',').map(Number)).sort((a, b) => a - b), chapter.terms.map((_, t) => t), name + ': 용어가 빠지거나 겹침');
}
const names = Object.values(require('./questions.js').CHAPTERS).flat().map(c => c.name);
const { LECTURE } = require('./lecture.js');
const { COMPARE } = require('./story.js');
assert.deepStrictEqual(Object.keys(COMPARE).filter(n => !names.includes(n)), []);
assert.deepStrictEqual(names.filter(n => !COMPARE[n]), [], '비교표 없는 챕터');
for (const [name, list] of Object.entries(COMPARE)) for (const x of list) {
  const rows = [].concat(x)[0].split(';').map(r => r.split('|'));
  assert(rows.length > 1 && rows.every(r => r.length === rows[0].length && r.every(Boolean)), name + ' 비교표 칸 수');
}
const { scene } = require('./logic.js');
assert.deepStrictEqual(scene('농사가 시작되자 토기를 만들고 마을을 이루었다'), [['sprout', '농사'], ['pot', '토기'], ['house', '마을']]);
assert.deepStrictEqual(scene('그러나 시간이 지난 뒤'), []);
const { layoutFor } = require('./logic.js');
assert.strictEqual(layoutFor('농사가 시작되자 마을이 생겨 그래서 정착했다', ['농사', '마을']), 'flow');
assert.strictEqual(layoutFor('한의 공격 뒤 멸망했다', ['공격', '삼국 문화의 일본 전파']), 'steps');
assert.strictEqual(layoutFor('컸지만 멸망했다', ['무역', '멸망']), 'zig');
assert.strictEqual(layoutFor('불교·태학·율령을 두었다', ['불교', '태학', '율령'], 1), 'tiles');
const { era } = require('./logic.js'), { ERA, TABLES } = require('./story.js');
assert.deepStrictEqual(['기원전 8000년경', '기원전 108년', '기원전 5세기경', '676년', '700년', '701년', '1281년경', '1919년'].map(era), ['선사 시대', '기원전 2세기', '기원전 5세기', '7세기', '7세기', '8세기', '13세기', '1910년대']);
assert.deepStrictEqual(Object.keys(ERA), Object.keys(CHART));
for (const [name, list] of Object.entries(CHART)) assert.strictEqual(ERA[name].split(';').length, list.split(';').length, name + ' 왕의 때');
for (const [name, [[heads, ...rows], mine]] of Object.entries(TABLES)) assert(names.includes(name) && heads[mine] && rows.every(r => r.length === heads.length + 1), name + ' 표');
assert.deepStrictEqual(Object.keys(LECTURE), names, '강의 요약이 챕터와 어긋남');
assert.strictEqual(new Set(Object.values(LECTURE).map(l => l[0])).size, names.length, '영상 ID 중복');
for (const [name, [id, points, dates]] of Object.entries(LECTURE)) {
  assert(/^[\w-]{11}$/.test(id) && points.split(';').length >= 4, name);
  assert(dates || /성장|문화/.test(name), name + ': 연표 없음');
  const years = dates ? dates.split(';').map(row => { assert(/^[^:]+(년|세기)[^:]*:.+/.test(row), name + ': ' + row); return (/기원전|만 년 전/.test(row.split(':')[0]) ? -1 : 1) * parseInt(row.replace(/[^0-9]*(\d+).*/, '$1'), 10) * (row.includes('만 년') ? 10000 : /^[^:]*세기/.test(row) ? 100 : 1); }) : [];
  assert.deepStrictEqual(years, [...years].sort((a, b) => a - b), name + ': 연표 순서');
}
for (const [name, list] of Object.entries(CHART)) {
  assert(names.includes(name), '없는 챕터: ' + name);
  for (const spec of list.split(';')) assert(spec.split(':').length === 4 && spec.split(':')[3].split('/').every(Boolean) && ART[spec.split(':')[0]], '구조도가 잘못됨: ' + spec);
}
for (const c of Object.values(require('./questions.js').CHAPTERS).flat()) for (const [term] of c.terms) {
  const parts = STORY[term]?.[2].split('|');
  assert(parts?.length === 5 && [0, 2, 4].every(i => ART[parts[i].split(':')[0]] && parts[i].split(':')[1]), '도식이 잘못됨: ' + term);
}
assert.strictEqual(tipRows('3·1 운동은 1919년'), null);
assert.deepStrictEqual(tipRows('3·1 = 1919.'), [['3·1', '=', '1919']]);
assert.strictEqual(tipRows('금관→법흥, 대가야→진흥 순'.replace(', ', ',')), null);
assert.strictEqual(tipRows('8조법(살인=사형)'), null);
assert.deepStrictEqual(today({ '~8조법': [1, now] }, now), { total: 0, right: 0 });
const key73 = ANSWERS['심화']['73'];
assert.deepStrictEqual(summary({ '@2026-01-02': [3, 1], '@2026-01-01': [2, 1], '~a': [1, 1], '!심화:73': [50, 1, key73[0]], '!심화:999': [1, 1, '1'], x: 5 }, ANSWERS),
  { solved: 5, concepts: 1, last: '2026-01-02', exams: { '심화 73회': 100 } });
assert.deepStrictEqual(summary(null, ANSWERS), { solved: 0, concepts: 0, last: '', exams: {} });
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
assert.deepStrictEqual(Object.keys(CHAPTERS), ['한능검']);
// 업데이트 뒤에도 서버에 있던 다른 기록(지운 과목 포함)은 합칠 때 남는다
assert.deepStrictEqual(merge({ 'DIKW?': [1, 1], '!ADsP:1': [1, 1] }, {}), { 'DIKW?': [1, 1], '!ADsP:1': [1, 1] });
assert.strictEqual(paperUrl('심화', 80), 'https://www.historyexam.go.kr/web/qbank/past?level=1&time=80');
assert.strictEqual(paperUrl('기본', 79), 'https://www.historyexam.go.kr/web/qbank/past?level=3&time=79');
assert.strictEqual(paperUrl('기본', 80), null);
assert.strictEqual(paperPdf('기본', 79), 'papers/3-79.pdf');
assert.strictEqual(paperPdf('기본', 80), null);
const ECON = require('./econ.js');
for (const spec of [...ECON.basics.map(b => b[5]), ...ECON.issues.map(s => s.flow)]) for (const node of spec.split('|')) assert(new RegExp(`\\b${node.split(':')[0]}:`).test(require('fs').readFileSync(__dirname + '/art.js', 'utf8')), node);
assert(ECON.basics.every(b => b.length === 6));
for (const s of ECON.issues) assert(s.title && s.story.length && s.me && s.src.every(([, u]) => u.startsWith('https://')), s.title);
console.log('ok', all.length, '챕터', Object.values(CHAPTERS).flat().length);
