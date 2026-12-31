// 기록 형식: { 문제글: [맞음 1|0, 시각] }
// 두 기기 기록을 합칠 때 문제마다 더 최근 것을 남긴다.
function merge(a, b) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b || {})) if (!out[k] || v[1] > out[k][1]) out[k] = v;
  // '#reset' = [1, 시각]: 그 전 기록은 지운 것. 기기에 남은 옛 기록이 되살아나지 않게 한다.
  const reset = out['#reset']?.[1];
  if (reset) for (const [k, v] of Object.entries(out)) if (v[1] < reset) delete out[k];
  return out;
}
// 오답 복습: 마지막에 틀린 것만. 문제 풀기: 안 푼 것 먼저, 그다음 오래 전에 푼 것.
function queue(questions, progress, wrongOnly) {
  return wrongOnly
    ? questions.filter(q => progress[q[0]]?.[0] === 0)
    : [...questions].sort((x, y) => (progress[x[0]]?.[1] || 0) - (progress[y[0]]?.[1] || 0));
}
// 오늘(이 기기 시간) 푼 문제 수와 맞힌 수. 같은 문제는 마지막 결과 한 번만 센다.
function today(progress, now = Date.now()) {
  const day = new Date(now).toDateString();
  const done = Object.entries(progress).filter(([k, v]) => !'@#!~'.includes(k[0]) && new Date(v[1]).toDateString() === day).map(e => e[1]);
  return { total: done.length, right: done.filter(v => v[0] === 1).length };
}
// 공부한 날은 '@2026-12-30': [푼 횟수, 시각] 으로 남긴다. (문제 기록은 마지막 시각만 남아 달력에 못 쓴다)
function dayKey(t = new Date()) {
  const d = new Date(t), two = n => String(n).padStart(2, '0');
  return `@${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}
// 오늘(오늘 아직 안 했으면 어제)부터 거꾸로 이어진 날 수
function daysInRow(progress, now = Date.now()) {
  const d = new Date(now);
  if (!progress[dayKey(d)]) d.setDate(d.getDate() - 1);
  let n = 0;
  for (; progress[dayKey(d)]; d.setDate(d.getDate() - 1)) n++;
  return n;
}
// 오늘까지 n일 동안 하루에 푼 횟수 (오래된 날부터)
function lastDays(progress, n, now = Date.now()) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (n - 1 - i));
    return { date: d, count: progress[dayKey(d)]?.[0] || 0 };
  });
}
// 공식 사이트 '기출문제 풀기'에 공개된 회차(2026-12-30 확인). 원문은 저작물이라 복사하지 않고 연결만 한다.
// shortcut: 손으로 적은 목록, 새 회차가 공개되면 여기에 더한다.
const PAPERS = { 심화: [1, '66 67 68 69 70 71 72 73 74 75 76 77 78 79 80'], 기본: [3, '55 57 58 60 61 63 64 66 67 69 71 73 75 77 79'] };
function paperUrl(level, round) {
  const [code, rounds] = PAPERS[level];
  return rounds.split(' ').includes(String(round)) ? `https://www.historyexam.go.kr/web/qbank/past?level=${code}&time=${round}` : null;
}
// 회차 PDF의 비공개 저장소(papers) 안 경로. make-papers.py로 만들고, 로그인한 사람만 받는다.
const paperPdf = (level, round) => paperUrl(level, round) && `papers/${PAPERS[level][0]}-${round}.pdf`;
// marks: 고른 답 ('0'은 안 고름)
function grade(marks, key) {
  const wrong = [...key].flatMap((answer, i) => marks[i] === answer ? [] : [i + 1]);
  return { right: key.length - wrong.length, wrong };
}
// 한능검: 배점 합계와 인증 급수 (심화 80·70·60점 = 1·2·3급, 기본 = 4·5·6급)
function examScore(level, marks, key, scores) {
  const points = [...key].reduce((n, answer, i) => n + (marks[i] === answer ? Number(scores[i]) : 0), 0);
  const step = points >= 80 ? 0 : points >= 70 ? 1 : points >= 60 ? 2 : -1;
  return { points, rank: step < 0 ? '불합격' : `${(level === '심화' ? 1 : 4) + step}급` };
}
// 외우기 문장에 'A=B', 'A→B' 꼴이 있으면 그림 한 줄씩으로. 조금이라도 애매하면 null (뜻을 그대로 보여 준다)
function tipRows(tip) {
  let s = tip.split(/\.(?:\s+|$)/).find(x => /[=→]/.test(x));
  if (!s) return null;
  s = s.replace(/[“”"]/g, '').trim();
  let parts = s.split(/,\s+|\s+\/\s+/);
  if (!parts.every(p => /[=→]/.test(p))) parts = [s];
  if (parts.length > 4) return null;
  const rows = parts.map(p => p.split(/\s*([=→])\s*/));
  const depth = t => [...t].reduce((n, c) => n + (c === '(') - (c === ')'), 0);
  // 괄호가 갈리거나, 화살표 사이에 쉼표 목록이 끼면 순서 관계를 잘못 말할 수 있다
  const bad = (t, i) => i % 2 === 0 && (!t || t.length > 30 || depth(t) || t.includes(','));
  return rows.some(r => r.length > 7 || r.some(bad)) ? null : rows;
}
// 2027년 [회차, 시험일, 접수 시작, 접수 끝]. 모르는 접수일은 비워 둔다. 해가 바뀌면 여기를 갈아 끼운다.
const EXAM_DATES = [[82, '2027-02-13', '2027-01-12', '2027-01-19'], [83, '2027-05-23', '2027-04-20', '2027-04-27'],
  [84, '2027-08-07', '2027-07-06', '2027-07-13'], [85, '2027-10-16', '2027-09-06', '2027-09-13'], [86, '2027-11-27']];
// '기원전 108년' → '기원전 2세기'. 1900년부터는 10년 단위
function era(year) {
  if (year.includes('만 년 전') || /기원전 \d{4}/.test(year)) return '선사 시대';
  const bc = year.includes('기원전'), century = year.match(/(\d+)세기/), n = parseInt(year.match(/\d+/)[0], 10);
  if (!bc && n >= 1900) return `${n - n % 10}년대`;
  return (bc ? '기원전 ' : '') + (century ? century[1] : Math.ceil(n / 100)) + '세기';
}

function nextExam(now = Date.now()) {
  const start = new Date(now).setHours(0, 0, 0, 0);
  for (const [round, date, from, to] of EXAM_DATES) {
    const days = Math.round((new Date(date + 'T00:00') - start) / 864e5);
    if (days >= 0) return { round, date, days, apply: from ? applyStatus(from, to, start) : '접수일은 누리집에서 확인' };
  }
  return null;
}
function applyStatus(from, to, start) {
  const md = d => d.slice(5).split('-').map(Number).join('.'), until = d => Math.round((new Date(d + 'T00:00') - start) / 864e5);
  const state = until(from) > 0 ? `${until(from)}일 뒤 시작` : until(to) >= 0 ? '지금 접수 중' : '정기 접수 마감';
  return `접수 ${md(from)}~${md(to)} (${state})`;
}
// 오늘 할 양. 개념은 남은 날의 앞 40% 안에 끝내고, 남는 시간은 기출에 쓴다. 챕터 1개 약 12분, 기출 1회 약 100분.
const CHAPTER_MIN = 12, PAPER_MIN = 100;
function plan(left, done, days, minutes) {
  const need = left ? Math.ceil(left / Math.max(1, Math.floor(days * 0.4))) : 0;
  const review = done ? Math.min(left ? 10 : 20, Math.floor(minutes * 0.2)) : 0;
  // 시간이 넉넉해도 하루에 필요한 양의 두 배까지만 (머리에 남게)
  const chapters = Math.min(left, need * 2, Math.max(minutes >= CHAPTER_MIN ? 1 : 0, Math.floor((minutes - review) / CHAPTER_MIN)));
  const rest = Math.max(0, minutes - review - chapters * CHAPTER_MIN);
  const papers = Math.min(2, Math.floor(rest / PAPER_MIN));
  const half = !papers && rest >= 50;
  const quiz = !papers && !half && rest >= 10;
  return { need, review, chapters, papers, half, quiz, short: chapters < Math.min(need, left) };
}
// 관리자 표 한 줄. data는 다른 사람이 올린 값이라 모양을 믿지 않는다.
function summary(data, answers) {
  const out = { solved: 0, concepts: 0, last: '', exams: {} };
  for (const [k, v] of Object.entries(data || {})) {
    if (!Array.isArray(v)) continue;
    if (k[0] === '@') {
      out.solved += Number(v[0]) || 0;
      if (k.slice(1) > out.last) out.last = k.slice(1);
    } else if (k[0] === '~') out.concepts++;
    else if (k[0] === '!') {
      const [level, round] = k.slice(1).split(':'), official = answers[level]?.[round];
      if (official && typeof v[2] === 'string') out.exams[`${level} ${round}회`] = examScore(level, v[2], ...official).points;
    }
  }
  return out;
}
if (typeof module !== 'undefined') module.exports = { era, merge, queue, today, dayKey, daysInRow, lastDays, grade, examScore, paperUrl, paperPdf, tipRows, summary, nextExam, plan };
