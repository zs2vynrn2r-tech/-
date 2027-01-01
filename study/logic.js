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
// 문장 속 낱말 → 그림. 앞에 나온 순서로 최대 3개, 낱말이 곧 그림 이름표
const WORDS = [
  ['stone', '주먹도끼|뗀석기|간석기|돌칼|돌도끼'], ['pot', '토기|청자|백자|분청사기|도자기'], ['cave', '동굴|막집|석굴'], ['house', '움집|마을|정착|혼인|서옥|처가'],
  ['sprout', '농사|농경|농업|벼농사|곡식|모내기|농법'], ['hoe', '농기구|농민|토지|땅'], ['sack', '세금|조세|공납|수취|수확|진대법|대동법|쌀'], ['coin', '화폐|동전|명도전|무역|상업|상인|은행|시전|장시|금난전권|통공'],
  ['crown', '왕권|국왕|마립간|황제|군장|즉위'], ['sword', '전쟁|정복|침입|침략|공격|대첩|전투|동검|거란|여진|몽골'], ['bow', '별무반|사냥|화랑|의병|동학|봉기'], ['gun', '독립군|광복군|의열단|조총|총'],
  ['wall', '산성|성곽|천리장성|고인돌|요새|청해진|강동 6주|9성'], ['ship', '수군|해전|항해|일본|왜|서양|통상|개항|양요'], ['horse', '기병|북방|만주|요동|유목'], ['mountain', '산악|평양|웅진|사비|한양|개경|천도|한강'],
  ['map', '영토|지방|행정|9주|5도|8도|담로|위치|국경'], ['temple', '불교|사찰|탑|불상|화엄|선종|교종|결사'], ['book', '역사서|유학|성리학|삼국사기|삼국유사|실록|서적|사상|유교'], ['school', '국학|태학|주자감|국자감|서원|향교|학교|교육|과거'],
  ['scroll', '율령|법전|헌법|조약|개혁|제도|문서|선언|강령'], ['scale', '탕평|균역|재판|형법|평등|신분|노비|골품'], ['pen', '한글|훈민정음|과거제|글씨|문학|소설'], ['news', '신문|잡지|언론|계몽|보도'],
  ['bell', '범종|제사|제천|영고|동맹|무천|계절제'], ['drum', '탈춤|판소리|풍속|놀이|축제'], ['sun', '하늘|태양|따뜻|천문|첨성대|측우기|과학|역법'], ['snow', '추위|빙하|겨울'], ['wave', '바다|강화도|섬|갯벌|낙동강|대동강'],
  ['tree', '숲|열매|채집|나무'], ['fire', '반란|민란|난|운동|혁명|항쟁|시위'], ['crack', '멸망|붕괴|분열|위기|패배|사화|환국|붕당'], ['flag', '건국|통일|독립|광복|수립|정부|임시 정부|공화'],
  ['people', '귀족|호족|사림|백성|부족|연맹|공동체|군중'], ['person', '장군|승려|학자|지식인|천군|제사장'], ['deal', '동맹국|화친|교류|외교|회담|합작|협정|사신'], ['chain', '탄압|지배|간섭|강점|수탈|식민|억압'],
  ['ban', '금지|폐지|철폐|해산|제한'], ['vote', '선거|투표|국회|의회|대통령|총선거'], ['factory', '공업|산업|공장|회사|경제 개발|새마을'], ['train', '철도|전차|전기|근대 시설'],
  ['globe', '국제|유엔|세계|열강|냉전'], ['key', '개방|열쇠'], ['star', '전성기|최초|대표|으뜸'], ['office', '관청|부서|6부|3성|사출도|관리|관직|의정부|비변사|총독부'],
];
const WORD_RE = new RegExp(WORDS.map(([, w]) => `(${w})`).join('|'), 'g');
function scene(text, max = 3) {
  const out = [];
  for (const m of text.matchAll(WORD_RE)) {
    const art = WORDS[m.findIndex((g, i) => i && g) - 1][0];
    // 한 글자 낱말(절, 난, 시, 종, 땅…)은 띄어 쓴 낱말의 머리에서만 센다
    if (m[0].length === 1 && (/[가-힣]/.test(text[m.index - 1] || ' ') || /[가-힣]/.test((text[m.index + 1] || ' ').replace(/[은는이가을를의도와과에로]/, ' ')))) continue;
    if (out.some(([a]) => a === art)) continue;
    out.push([art, m[0]]);
    if (out.length === max) break;
  }
  return out;
}
// 문장의 짜임에 맞는 그림 배치. 흐름은 한 줄(이름이 길면 세로), 대조는 지그재그, 나열은 타일
function layoutFor(text, labels, step = 0) {
  if (labels.length < 2) return 'badge';
  const row = labels.every(x => x.length <= 7) ? 'flow' : 'steps';
  if (/지만|반면|대신|였으나|했으나/.test(text)) return 'zig';
  if (/뒤|이후|그래서|때문|면서|하자 |되자 |생기자|아서 |어서 |려고 |위해 |필요|멸망/.test(text)) return row;
  if (labels.length === 3 && /[·,]| [가-힣]+[와과] /.test(text)) return step % 2 ? 'tiles' : 'badge';
  return [row, 'hero', row, 'badge', 'tiles'][step % 5];
}
if (typeof module !== 'undefined') module.exports = { layoutFor, scene, era, merge, queue, today, dayKey, daysInRow, lastDays, grade, examScore, paperUrl, paperPdf, tipRows, summary, nextExam, plan };
