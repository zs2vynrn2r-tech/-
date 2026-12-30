// 기록 형식: { 문제글: [맞음 1|0, 시각] }
// 두 기기 기록을 합칠 때 문제마다 더 최근 것을 남긴다.
function merge(a, b) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b || {})) if (!out[k] || v[1] > out[k][1]) out[k] = v;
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
  const done = Object.entries(progress).filter(([k, v]) => !'@#!'.includes(k[0]) && new Date(v[1]).toDateString() === day).map(e => e[1]);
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
if (typeof module !== 'undefined') module.exports = { merge, queue, today, dayKey, daysInRow, lastDays, grade, examScore, paperUrl, paperPdf };
