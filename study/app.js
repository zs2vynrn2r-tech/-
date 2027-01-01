const URL_ = 'https://fjgskquukvzpaynabslv.supabase.co';
const KEY = 'sb_publishable_1p4_O-rYCwzNunRJ-EkFzw_ubptlTU2'; // 공개용 키. 데이터 보호는 setup.sql의 RLS가 맡는다.
const DOMAIN = '@study.example.com'; // 아이디 뒤에 붙는 가짜 메일 주소
const $ = id => document.getElementById(id);
const store = (k, v) => v === undefined ? JSON.parse(localStorage.getItem(k)) : localStorage.setItem(k, JSON.stringify(v));

let session = store('session'), progress = {}, subject = Object.keys(QUESTIONS)[0], list = [], pos = 0, view = 'home', firstRight = 0, setSize = 0, missed = [], filter = '전체';
const GOAL = 10; // 한 세트 문제 수이자 하루 목표


function el(tag, text, cls) {
  const e = document.createElement(tag);
  e.textContent = text;
  if (cls) e.className = cls;
  return e;
}

async function auth(grant, body) {
  const res = await fetch(`${URL_}/auth/v1/token?grant_type=${grant}`, {
    method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  if (!res.ok) throw Object.assign(new Error('auth'), { status: res.status });
  const data = await res.json();
  session = { access: data.access_token, refresh: data.refresh_token, user: data.user.id };
  store('session', session);
}

async function api(path, options = {}, retry = true) {
  const res = await fetch(`${URL_}/rest/v1/${path}`, {
    ...options, headers: { apikey: KEY, Authorization: `Bearer ${session.access}`, 'Content-Type': 'application/json', ...options.headers }
  });
  if (res.status === 401 && retry) {
    await auth('refresh_token', { refresh_token: session.refresh });
    return api(path, options, false);
  }
  if (!res.ok) throw new Error(res.status);
  return res;
}

async function signed(path, retry = true) {
  const res = await fetch(`${URL_}/storage/v1/object/sign/${path}`, {
    method: 'POST', headers: { apikey: KEY, Authorization: `Bearer ${session.access}`, 'Content-Type': 'application/json' }, body: '{"expiresIn":3600}'
  });
  if (retry && [400, 401, 403].includes(res.status)) { // 로그인 토큰이 만료되면 저장소는 400을 준다
    await auth('refresh_token', { refresh_token: session.refresh });
    return signed(path, false);
  }
  if (!res.ok) throw new Error(res.status);
  return `${URL_}/storage/v1${(await res.json()).signedURL}`;
}

// 서버 기록을 먼저 합친 뒤 올린다. 실패해도 이 기기에는 남아 있다.
let saving = Promise.resolve();
function sync() {
  return saving = saving.then(async () => {
    const rows = await (await api('study_progress?select=data')).json();
    // 서버에서 새로 초기화됐으면 이 기기의 풀던 답·보던 곳·공부표도 지운다
    if ((rows[0]?.data?.['#reset']?.[1] || 0) > (progress['#reset']?.[1] || 0))
      for (const k of Object.keys(localStorage)) if (['lesson:', 'plan:', 'omr:'].some(p => k.startsWith(p + session.user))) localStorage.removeItem(k);
    progress = merge(progress, rows[0]?.data);
    store('progress:' + session.user, progress);
    await api('study_progress?on_conflict=user_id', {
      method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({ user_id: session.user, data: progress })
    });
  }).catch(() => toast('서버에 저장하지 못했습니다. 기록은 이 기기에 남아 있습니다.'));
}

function btn(label, cls, onclick) {
  const b = el('button', label, cls);
  b.type = 'button';
  b.onclick = onclick;
  return b;
}

const wrongOf = name => queue(QUESTIONS[name], progress, true);
const rightCount = name => QUESTIONS[name].filter(q => progress[q[0]]?.[0] === 1).length;

let toastTimer;
function toast(message) {
  $('toast').textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').textContent = '', 4000);
}

function bar(value, max, label) {
  const p = document.createElement('progress');
  p.max = max;
  p.value = value;
  p.setAttribute('aria-label', label);
  return p;
}

function ring(value, max, caption) {
  const r = el('div', '', 'ring');
  r.style.setProperty('--p', Math.min(100, value / max * 100));
  const inner = el('div', '');
  inner.append(el('strong', `${value}/${max}`), el('small', caption));
  r.append(inner);
  return r;
}

function segmented(options, current, pick, label) {
  const g = el('div', '', 'seg');
  g.setAttribute('role', 'group');
  g.setAttribute('aria-label', label);
  for (const o of options) {
    const b = btn(o, '', () => pick(o));
    b.setAttribute('aria-pressed', o === current);
    g.append(b);
  }
  return g;
}

function empty(title, hint, action) {
  const e = el('div', '', 'empty');
  e.append(el('strong', title), el('p', hint));
  if (action) e.append(action);
  return e;
}

// 화면: home · quiz · study · exam · result · record · list · admin. 공부하거나 푸는 동안에는 탭 바를 숨긴다.
function show(name, ...children) {
  view = name;
  const full = name === 'study' || name === 'exam'; // 화면 전체를 쓰는 두 화면
  document.body.classList.toggle('full', full);
  $('tabs').hidden = name === 'quiz' || full;
  for (const b of $('tabs').children) b.toggleAttribute('aria-current', b.dataset.view === name);
  $('screen').replaceChildren(...children);
  scrollTo(0, 0);
}

function home() {
  const goal = el('section', '', 'card goal');
  const exam = nextExam(), days = daysInRow(progress);
  const terms = CHAPTERS[Object.keys(CHAPTERS)[0]].flatMap(c => c.terms);
  const name = Object.keys(QUESTIONS)[0], total = QUESTIONS[name].length;
  const top = el('div', '', 'dhead'), text = el('div', '');
  if (exam) {
    const [y, month, date] = exam.date.split('-').map(Number);
    text.append(el('h1', `제${exam.round}회 한능검`), el('p', `${y}년 ${month}월 ${date}일 ${'일월화수목금토'[new Date(y, month - 1, date).getDay()]}요일`));
  } else text.append(el('h1', '다음 시험 일정이 아직 없어요'));
  top.append(text, el('strong', !exam ? '-' : exam.days ? `D-${exam.days}` : 'D-DAY', 'dday'));
  goal.append(top);
  if (exam) {
    const link = el('a', exam.apply, 'apply'); // 일정은 바뀔 수 있어 공식 누리집으로 잇는다
    Object.assign(link, { href: 'https://www.historyexam.go.kr', target: '_blank', rel: 'noopener' });
    goal.append(link);
  }
  const stats = el('dl', '', 'stats');
  const stat = (label, value, done, max) => {
    const box = el('div', ''), dd = el('dd', value);
    if (max) dd.append(bar(done, max, label));
    box.append(el('dt', label), dd);
    stats.append(box);
  };
  const seen = terms.filter(([t]) => progress['~' + t]).length, right = rightCount(name);
  stat('본 개념', `${seen}/${terms.length}`, seen, terms.length);
  stat('맞힌 문제', `${right}/${total}`, right, total);
  stat('이어서 공부', days ? `${days}일째` : '오늘부터');
  goal.append(stats);
  const cards = Object.keys(QUESTIONS).map(name => {
    const wrong = wrongOf(name).length;
    const card = el('section', '', 'card subject');
    const actions = el('div', '', 'actions');
    const tile = (label, note, art, go) => {
      const b = btn('', 'tile', go);
      b.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${A[art]}</svg>`; // art.js의 고정 그림만
      b.append(el('strong', label), el('small', note));
      actions.append(b);
    };
    tile('챕터 공부', '개념부터 차례로', 'book', () => { subject = name; chapters(); });
    tile('섞어 10문제', '짧게 점검', 'pen', () => { subject = name; start(); });
    if (wrong) tile(`오답 ${wrong}`, '틀린 것만 다시', 'crack', () => { subject = name; start(wrongOf(name)); });
    tile('모의고사', '기출 한 회 채점', 'scroll', () => { subject = name; mockExam(); });
    card.append(el('h2', name), actions);
    return card;
  });
  // 경제는 관리자(나)의 홈에만 보인다
  if (!$('admin').hidden) {
    const card = el('section', '', 'card subject');
    card.append(el('h2', '경제 공부'), el('p', `요즘 이슈와 지표, ${ECON.date} 기준`), btn('보러 가기', 'btn', economy));
    cards.push(card);
  }
  show('home', goal, todayCard(), ...cards);
  const key = planKey();
  if (session && !store(key) && asked !== key) { asked = key; askMinutes(); }
}

// 경제 공부: 지표 흐름과 이슈. 내용은 econ.js
function economy() {
  const link = ([label, href]) => Object.assign(el('a', label, 'src'), { href, target: '_blank', rel: 'noopener' });
  const stats = el('section', '', 'card econ');
  stats.append(el('h2', '지표 흐름'), ...ECON.stats.map(([name, value, when, up]) => {
    const row = el('div', '', 'stat');
    row.append(el('h3', name), el('strong', value), el('small', when), el('p', `오르면: ${up}`));
    return row;
  }));
  const issues = ECON.issues.map((s, i) => {
    const card = el('section', '', 'card econ');
    card.append(el('h2', `${i + 1}. ${s.title}`));
    for (const [head, text] of [['무슨 일', s.what], ['왜', s.why], ['나에게', s.me]]) card.append(el('h3', head), el('p', text));
    for (const [term, meaning] of s.terms) card.append(el('p', `${term}: ${meaning}`, 'term'));
    const [question, choices, answer, explain] = s.quiz, feedback = el('p', '');
    feedback.setAttribute('role', 'status');
    const buttons = choices.map((choice, k) => btn(choice, 'choice', () => {
      buttons.forEach(b => b.disabled = true);
      buttons[answer].classList.add('right');
      if (k !== answer) buttons[k].classList.add('wrong');
      feedback.textContent = `${k === answer ? '맞았어요.' : '다시 볼까요.'} ${explain}`;
    }));
    card.append(el('h3', question), ...buttons, feedback, ...s.src.map(link));
    return card;
  });
  show('econ', btn('홈으로', 'btn', home), el('h1', '경제 공부'), el('p', `${ECON.date} 기준. 투자 권유가 아니라 공부용입니다.`), stats, ...issues);
  scrollTo(0, 0);
}

// 오늘의 공부표. 하루에 한 번 시간을 묻고, 그날 할 것을 정해 이 기기에 둔다.
const planKey = () => 'plan:' + session?.user;
let asked = '';
const store0 = () => { const p = store(planKey()); return p?.date === dayKey() ? p : null; };
const chapterDone = c => c.terms.every(([t]) => progress['~' + t]);
const subjectOfPlan = () => Object.keys(CHAPTERS)[0];

function setMinutes(minutes) {
  const list = CHAPTERS[subjectOfPlan()], left = list.map((c, i) => i).filter(i => !chapterDone(list[i]));
  const done = list.map((c, i) => i).filter(i => chapterDone(list[i]));
  const p = plan(left.length, done.length, nextExam()?.days ?? 60, minutes);
  // 안 푼 회차부터 새것 순으로. 다 풀었으면 점수가 낮은 회차를 다시 (회독)
  const official = ANSWERS['심화'];
  const points = n => { const r = progress[`!심화:${n}`]; return r && typeof r[2] === 'string' ? examScore('심화', r[2], ...official[n]).points : -1; };
  const rounds = Object.keys(official).map(Number).filter(n => paperUrl('심화', n)).sort((a, b) => points(a) - points(b) || b - a);
  store(planKey(), { date: dayKey(), since: Date.now(), minutes, ...p, chapters: left.slice(0, p.chapters), reviews: done.slice(-3), reviewed: false,
    rounds: rounds.slice(0, p.papers || (p.half ? 1 : 0)) });
  home();
}

function askMinutes() {
  document.querySelector('dialog.ask')?.remove();
  const d = el('dialog', '', 'ask'), form = el('form', ''), input = el('input', '');
  Object.assign(input, { type: 'number', min: 10, max: 720, required: true, placeholder: '직접 입력 (분)', inputMode: 'numeric' });
  input.setAttribute('aria-label', '오늘 공부할 시간 (분)');
  const pick = m => { d.close(); setMinutes(m); };
  const chips = el('div', '', 'actions');
  chips.append(...[[30, '30분'], [60, '1시간'], [120, '2시간'], [180, '3시간']].map(([m, label]) => btn(label, 'btn', () => pick(m))));
  const ok = el('button', '이 시간으로 짜기', 'btn primary');
  form.onsubmit = e => { e.preventDefault(); pick(Number(input.value)); };
  form.append(el('h2', '오늘 몇 분 공부할 수 있나요?'), chips, input, ok, btn('나중에', 'text', () => d.close()));
  d.append(form);
  document.body.append(d);
  d.showModal();
}

function todayCard() {
  const box = el('section', '', 'card today'), p = store0();
  if (!p) {
    box.append(el('h2', '오늘의 공부표'), el('p', '공부할 수 있는 시간을 알려 주면 오늘 할 양을 정해 드려요.'), btn('오늘 시간 입력', 'btn primary wide', askMinutes));
    return box;
  }
  const subjectName = subjectOfPlan(), list = CHAPTERS[subjectName], items = el('ol', '', 'tasks');
  const task = (label, note, done, go) => {
    const li = el('li', '', done ? 'done' : ''), b = btn('', 'task', go);
    b.append(el('i', done ? '✓' : ''), el('strong', label), el('small', note));
    li.append(b);
    items.append(li);
  };
  if (p.review && p.reviews.length) task('지난 챕터 외우기 다시', `약 ${p.review}분 · ${p.reviews.map(i => list[i].name).join(', ')}`, p.reviewed, () => {
    store(planKey(), { ...p, reviewed: true });
    subject = subjectName;
    learn(p.reviews.at(-1), -1);
  });
  for (const i of p.chapters) task(list[i].name, '개념, 외우기, 마무리 퀴즈, 약 12분', chapterDone(list[i]), () => { subject = subjectName; learn(i); });
  for (const n of p.rounds) task(`기출 제${n}회 ${p.half ? '절반 (1~25번)' : '한 회'}`, p.half ? '약 50분, 풀고 OMR 채점' : '약 100분, 풀고 채점한 뒤 틀린 것 확인',
    (progress[`!심화:${n}`]?.[1] || 0) >= p.since, () => { subject = subjectName; mockExam(); omr(subjectName, '심화', String(n)); });
  if (p.quiz) task('섞어 10문제', '약 10분', today(progress).total >= GOAL, () => { subject = subjectName; start(); });

  const all = items.children.length, finished = items.querySelectorAll('.done').length;
  const head = el('div', '', 'head');
  head.append(el('h2', `오늘의 공부표 ${finished}/${all}`), btn(`${p.minutes}분, 바꾸기`, 'text', askMinutes));
  box.append(head, ...(all ? [bar(finished, all, '오늘 할 일')] : []), items);
  const next = items.querySelector('li:not(.done) .task');
  if (next) box.append(btn(finished ? '이어서 하기' : '시작하기', 'btn primary wide', () => next.click()));
  if (!all) box.append(el('p', '시간이 짧으면 오답만이라도 한 번 보세요.'));
  if (p.short) box.append(el('p', `시험 전에 기출을 충분히 돌리려면 하루 ${p.need}챕터(약 ${p.need * 12}분)는 필요해요.`, 'warn'));
  return box;
}

// 기출 채점: 문제지는 공식 사이트에서 따로 열고, 여기서는 고른 답과 정답표만 다룬다. 문제 원문은 저장하지 않는다.
const COUNT = 50;
function omr(name, level = '심화', round = '') {
  const choices = level === '심화' ? 5 : 4, official = ANSWERS[level];
  const head = el('div', '', 'head');
  head.append(btn('‹ 모의고사', 'text', () => mockExam(level)), el('strong', name + ' 채점'), el('span', ''));
  const roundInput = el('select', '');
  roundInput.append(new Option('회차를 고르세요', ''));
  for (const n of Object.keys(official).sort((a, b) => b - a)) roundInput.append(new Option(`제${n}회`, n));
  if (!official[round]) round = '';
  roundInput.value = round;
  roundInput.setAttribute('aria-label', '회차');
  roundInput.onchange = () => omr(name, level, roundInput.value);
  const source = el('p', '국사편찬위원회 공개 정답으로 채점합니다. 문제 출처: 국사편찬위원회 한국사능력검정시험.');
  const paper = el('a', '', 'btn wide paper');
  if (round) {
    const url = paperUrl(level, Number(round));
    paper.textContent = url ? `제${round}회 ${level} 문제 보기 (공식 사이트)` : '이 회차는 공식 사이트에 공개된 문제가 없어요';
    if (url) paper.href = url;
    paper.target = '_blank';
    paper.rel = 'noopener';
  }
  const pdf = el('a', '', 'btn primary wide paper');
  if (round && paperUrl(level, Number(round))) {
    pdf.textContent = `제${round}회 ${level} PDF 열기${level === '기본' && round === '71' ? ' (24번 없음)' : ''}`;
    pdf.target = '_blank';
    pdf.rel = 'noopener';
    // 비공개 저장소라 로그인한 사람에게만 1시간짜리 주소를 받아 붙인다
    const path = paperPdf(level, Number(round));
    signed(path).then(url => pdf.href = url).catch(() => pdf.textContent = 'PDF를 불러오지 못했어요. 회차를 다시 골라 주세요.');
  }
  const top = [head, source, segmented(['심화', '기본'], level, l => omr(name, l, roundInput.value), '시험 종류'), roundInput, ...(pdf.textContent ? [pdf] : []), ...(round ? [paper] : [])];
  const id = `!${level}:${Number(round)}`;
  if (!round) return show('omr', ...top, empty('회차를 먼저 골라 주세요', '회차마다 답이 따로 저장됩니다.'));

  const draft = `omr:${session.user}:${id}`, saved = progress[id];
  const marks = (store(draft) || saved?.[2] || '0'.repeat(COUNT)).split('');
  const sheet = el('div', '', 'omr');
  const rows = marks.map((mark, i) => {
    const row = el('div', '');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', `${i + 1}번`);
    row.append(el('b', i + 1));
    for (let c = 1; c <= choices; c++) {
      const b = btn(c, '', () => {
        marks[i] = marks[i] === String(c) ? '0' : String(c);
        store(draft, marks.join(''));
        for (const other of row.querySelectorAll('button')) other.setAttribute('aria-pressed', other.textContent === marks[i]);
      });
      b.setAttribute('aria-pressed', mark === String(c));
      row.append(b);
    }
    sheet.append(row);
    return row;
  });
  const out = el('div', '', 'card');
  out.hidden = true;
  out.setAttribute('role', 'status');
  let sure = false; // 빈칸이 있으면 한 번 알려 주고, 다시 누르면 채점
  const mark = () => {
    const blank = marks.indexOf('0');
    if (blank >= 0 && !sure) {
      sure = true;
      rows[blank].scrollIntoView({ block: 'center' });
      rows[blank].querySelector('button').focus({ preventScroll: true });
      return toast(`안 고른 문제가 ${marks.filter(m => m === '0').length}개 있어요. 그대로 채점하려면 한 번 더 누르세요.`);
    }
    const [answers, scores] = official[round];
    out.hidden = false;
    const { right, wrong } = grade(marks.join(''), answers);
    rows.forEach((r, i) => r.classList.toggle('bad', wrong.includes(i + 1)));
    const score = examScore(level, marks.join(''), answers, scores);
    out.replaceChildren(el('h2', `${score.points}점 · ${score.rank}`), el('p', `${COUNT}문제 중 ${right}문제 맞힘`),
      el('p', wrong.length ? '틀린 번호: ' + wrong.map(n => `${n}번(정답 ${answers[n - 1]})`).join(', ') : '모두 맞혔습니다.'),
      el('small', '배점은 공개 정답표 기준입니다.'));
    progress[id] = [right, Date.now(), marks.join(''), answers];
    store('progress:' + session.user, progress);
    sync();
  };
  show('omr', ...top, el('h2', '내 답 표시'), sheet, btn('채점하기', 'btn primary wide', mark), out);
}

function chapters() {
  const eras = new Map();
  CHAPTERS[subject].forEach((c, i) => (eras.get(c.era || subject) || eras.set(c.era || subject, []).get(c.era || subject)).push([c, i]));
  let opened = false;
  const items = [...eras].map(([era, list]) => {
    const box = el('details', '', 'era');
    const done = list.filter(([c]) => c.q.every(q => progress[q[0]]?.[0] === 1)).length;
    box.append(el('summary', `${era} · ${done}/${list.length}`));
    if (!opened && done < list.length) box.open = opened = true;
    list.forEach(([c, i], n) => {
      const right = c.q.filter(q => progress[q[0]]?.[0] === 1).length;
      const b = btn('', 'card chapter', () => chapter(i));
      b.append(el('strong', `${n + 1}교시 · ${c.name}`), bar(right, c.q.length, c.name + ' 맞힌 문제'), el('small', `개념 ${c.terms.length}개 · 문제 ${right}/${c.q.length}`));
      box.append(b);
    });
    return box;
  });
  const head = el('div', '', 'head');
  head.append(btn('‹ 홈', 'text', home), el('strong', subject), el('span', ''));
  show('chapters', head, ...items);
}

function chapter(i) {
  const c = CHAPTERS[subject][i];
  const head = el('div', '', 'head');
  head.append(btn('‹ 챕터', 'text', chapters), el('strong', c.name), el('span', ''));
  const dl = el('dl', '', 'card concepts');
  for (const [term, desc] of c.terms) dl.append(el('dt', term), el('dd', desc));
  show('chapter', head,
    btn('1. 개념 공부', 'btn primary wide', () => learn(i)),
    btn('2. 마무리 퀴즈', 'btn wide', () => closing(i)),
    btn(`3. 오답 다시 외우기 (${queue(c.q, progress, true).length})`, 'btn wide', () => wrongNotes(i)),
    el('h2', '한눈에 보기'), dl);
}

// 챕터 오답: 마지막에 틀린 것만 모아 답과 해설을 외우고, 다시 푼다. 맞히면 목록에서 빠진다.
function wrongNotes(i) {
  const c = CHAPTERS[subject][i], qs = queue(c.q, progress, true);
  const head = el('div', '', 'head');
  head.append(btn('‹ ' + c.name, 'text', () => chapter(i)), el('strong', `오답 ${qs.length}`), el('span', ''));
  if (!qs.length) return show('chapter', head, empty('틀린 문제가 없어요', '마무리 퀴즈에서 틀린 문제가 여기에 모입니다.'));
  const list = el('ul', '', 'wrongs');
  for (const [text, choices, why] of qs) {
    const li = el('li', ''), answer = el('div', '', 'answer');
    answer.append(el('strong', choices[0]), el('p', why));
    li.append(btn(text, 'ask', () => li.classList.toggle('open')), answer);
    list.append(li);
  }
  const hide = btn('답 가리고 외우기', 'btn wide', () => {
    const on = list.classList.toggle('hide');
    hide.textContent = on ? '답 모두 보기' : '답 가리고 외우기';
    list.querySelectorAll('.open').forEach(li => li.classList.remove('open'));
  });
  show('chapter', head, el('p', '답을 가린 뒤 문제를 눌러 확인하세요. 다 외우면 다시 풀어 봅니다.'), hide, list,
    btn(`틀린 ${Math.min(qs.length, GOAL)}문제 다시 풀기`, 'btn primary wide', () => start(qs, () => wrongNotes(i), '오답 정리로')));
}

// 개념 공부: 화면 하나에 그림 하나와 문장 하나. 용어마다 해설 문장들 → 가리고 떠올리기.
const LESSON = () => 'lesson:' + session.user; // [과목, 챕터 이름, 장면]. 이 기기에만 둔다.
// 그림 2~3개. 배치는 문장에 맞춰 고른다(logic.js layoutFor)
// 문장에서 찾은 그림이 둘이 안 되면 주제의 그림으로 채운다
function fill(found, spare) {
  for (const [art, label] of spare) if (found.length < 2 && !found.some(f => f[0] === art || f[1] === label)) found.push([art, label]);
  return found;
}
function picture(found, step, text) {
  const d = el('div', '', `diagram n${found.length} v-${layoutFor(text, found.map(f => f[1]), step)}`);
  found.forEach(([art, label], k) => {
    const n = el('div', '', 'node new' + (k === found.length - 1 ? ' to' : ''));
    n.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${A[art]}</svg>`; // art.js의 고정 그림만
    n.append(el('strong', label));
    n.style.animationDelay = `${k * .18}s`;
    if (k) d.append(el('div', '', 'link new'));
    d.append(n);
  });
  return d;
}
const SVG = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`; // 코드에 적은 고정 문자열만
function learn(i, step) {
  const c = CHAPTERS[subject][i];
  // 용어마다 배경 → 내용 → 결과로 도식이 이어지고, 외우기는 마지막 1장
  // [그림, 이름, 용어 번호]. SECTIONS에 없는 챕터는 용어 하나가 한 구분
  const sections = SECTIONS[c.name]?.split(';').map(p => p.match(/^(\w+) (.+) ([\d,]+)$/).slice(1))
    || c.terms.map(([term], t) => [STORY[term][2].split(':')[0], term, String(t)]);
  const order = [], slides = sections.flatMap(([art, title, ids], n) => {
    const terms = ids.split(',').map(t => c.terms[t]);
    order.push(...terms);
    const sec = `${n + 1}. ${title}`;
    return [{ art, sec, say: terms.length > 1 ? terms.map(([term]) => term).join(', ') : terms[0][1] }, ...terms.flatMap(([term]) => {
      const [why, result, chain] = STORY[term], base = { term, chain, sec };
      const looks = NOTES[term][0].split(/(?<=[.!?][”’"』」)]?)\s+/).filter(Boolean);
      return [{ ...base, part: 0, say: why }, ...looks.map(say => ({ ...base, part: 1, say })), { ...base, part: 2, say: result }];
    })];
  });
  const kings = CHART[c.name]?.split(';') || [];
  const [video, points, dates] = LECTURE[c.name];
  // 왕은 한 명씩 따로 보고, 끝에서 순서를 한눈에 모아 본다
  const eras = ERA[c.name]?.split(';'), table = TABLES[c.name];
  const compare = (COMPARE[c.name] || []).map(x => {
    const [text, mine = -1] = [].concat(x), [[corner, ...heads], ...rows] = text.split(';').map(r => r.split('|'));
    return [[heads, ...rows], mine, corner];
  });
  slides.push(...kings.map((spec, k) => ({ king: k + 1, say: spec.split(':').slice(1, 3).join(' — ') })),
    ...(kings.length ? [{ head: '한눈에', say: '왕의 순서를 한 번에 훑어보세요.' }] : []),
    ...(table ? [{ head: '세기별 비교', say: '같은 때에 다른 나라에서는 누가 있었는지 가로로 읽어 보세요.' }] : []),
    ...(dates ? [{ head: '연표', say: '때를 묶어서, 위에서 아래로 일어난 순서입니다.' }] : []),
    ...points.split(';').map((say, k, all) => ({ head: '강의 핵심', say, count: `${k + 1}/${all.length}`, art: null, back: sections[k % sections.length] })), ...compare.map(t => ({ head: '한눈 비교', table: t, say: '다른 점만 골라 가로로 비교해 보세요.' })), { memorize: true });
  const review = step === -1;
  if (review) step = slides.length - 1;
  if (step === undefined) { // 보던 곳부터
    const saved = store(LESSON());
    step = saved?.[0] === subject && saved[1] === c.name && saved[2] < slides.length ? saved[2] : 0;
  }
  const s = slides[step], last = step === slides.length - 1;
  // 외우기 장까지 봤으면 다음에는 다음 챕터부터
  if (!review) store(LESSON(), [subject, last ? CHAPTERS[subject][(i + 1) % CHAPTERS[subject].length].name : c.name, last ? 0 : step]);
  if (s.part === 2) { // 결과까지 본 개념
    progress['~' + s.term] = [1, Date.now()];
    store('progress:' + session.user, progress);
    sync();
  }

  const top = el('div', '', 'ltop');
  const out = btn('', 'crumb', () => chapter(i));
  out.id = 'leave';
  out.innerHTML = SVG('M15 5l-7 7 7 7');
  out.append(el('span', s.term ? `${s.sec} | ${s.term}` : s.king ? `${c.name} | ${s.king}. ${kings[s.king - 1].split(':')[1]}` : s.head ? `${c.name} | ${s.head}` : c.name));
  top.append(out, bar(step + 1, slides.length, '개념 진행'), el('b', Math.round((step + 1) / slides.length * 100) + '%'));

  const stage = el('div', '', 'stage');
  const say = el('p', '', 'say');
  const caption = el('div', '', 'caption');
  caption.setAttribute('aria-live', 'polite');
  caption.append(say);
  if (s.memorize) {
    const list = el('ul', '', 'memo');
    for (const [term, desc] of order) {
      const tip = NOTES[term][1], li = el('li', ''), answer = el('div', '', 'answer');
      for (const row of tipRows(tip) || []) {
        const line = el('div', '', 'line');
        line.append(...row.map((x, k) => el('span', x, k % 2 ? 'op' : 'box')));
        answer.append(line);
      }
      answer.append(el('p', tip), el('small', desc));
      const name = btn(term, 'name', () => li.classList.toggle('open'));
      li.append(name, answer);
      list.append(li);
    }
    const hide = btn('가리고 떠올리기', 'btn');
    const all = el('div', '', 'recall');
    if (kings.length) all.append(tree(c.name));
    if (table) all.append(eraTable(table));
    if (dates) all.append(timeline(dates));
    all.append(...compare.map(eraTable));
    all.append(list);
    hide.onclick = () => {
      const on = all.classList.toggle('hide');
      hide.textContent = on ? '모두 보기' : '가리고 떠올리기';
      all.querySelectorAll('.open').forEach(li => li.classList.remove('open'));
    };
    all.onclick = e => e.target.closest('.tree li, .timeline li')?.classList.toggle('open');
    stage.append(el('h2', '이제 외울 것'), hide, all);
    say.textContent = '가린 뒤에는 이름이나 용어를 누르면 답이 열립니다.';
    caption.append(btn('마무리 퀴즈', 'btn primary', () => closing(i)));
  } else if (s.art) { // 영역이 바뀌는 곳
    const mark = el('div', '', 'divider');
    mark.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${A[s.art]}</svg>`;
    mark.append(el('h2', s.sec));
    const trail = el('ol', '');
    trail.append(...sections.map(([, title], n) => el('li', `${n + 1}. ${title}`, `${n + 1}. ${title}` === s.sec ? 'now' : '')));
    mark.append(trail);
    stage.append(mark);
    say.textContent = s.say;
  } else if (s.head === '한눈에') {
    stage.append(el('h2', s.head), tree(c.name));
    say.textContent = s.say;
  } else if (s.head === '세기별 비교') {
    stage.append(el('h2', s.head), eraTable(table));
    say.textContent = s.say;
  } else if (s.head === '한눈 비교') {
    stage.append(el('h2', s.head), eraTable(s.table));
    say.textContent = s.say;
  } else if (s.head === '연표') {
    stage.append(el('h2', s.head), timeline(dates));
    say.textContent = s.say;
  } else if (s.head) { // 강의 핵심: 한 장에 한 문장
    const found = fill(scene(s.say), [s.back, ...sections].map(x => [x[0], x[1]]));
    const watch = el('a', '이 강의 영상 보기', 'apply');
    watch.href = `https://www.youtube.com/watch?v=${video}&list=${PLAYLIST}`;
    watch.target = '_blank';
    watch.rel = 'noopener';
    stage.append(el('h2', `${s.head} ${s.count}`), picture(found, step, s.say), watch);
    say.textContent = s.say;
  } else if (s.king) {
    const [art, name, , items] = kings[s.king - 1].split(':');
    const card = el('div', '', 'divider'), deeds = el('ul', '', 'points'), trail = el('ol', '');
    card.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${A[art]}</svg>`; // art.js의 고정 그림만
    deeds.append(...items.split('/').map((x, k) => { const li = el('li', x); li.style.animationDelay = `${.2 + k * .12}s`; return li; }));
    trail.append(...kings.map((spec, k) => el('li', `${k + 1}. ${spec.split(':')[1]}`, k + 1 === s.king ? 'now' : '')));
    card.append(el('h2', `${s.king}. ${name}`), el('p', eras[s.king - 1], 'when'), deeds, trail);
    stage.append(card);
    say.textContent = s.say;
  } else {
    // 문장 속 낱말로 그림을 짓고, 모자라면 용어의 도식(배경·내용은 앞부터, 결과는 뒤부터)으로 채운다
    const [one, , two, , three] = s.chain.split('|').map(x => x.split(':'));
    const found = fill(scene(s.say), s.part === 2 ? [two, three, one] : [one, two, three]);
    stage.append(picture(found, step, s.say));
    say.textContent = s.say;
  }

  const prev = btn('', 'side', () => learn(i, step - 1));
  const next = btn('', 'side', () => learn(i, step + 1));
  prev.id = 'prev';
  next.id = 'next';
  prev.innerHTML = SVG('M15 4l-8 8 8 8');
  next.innerHTML = SVG('M9 4l8 8-8 8');
  prev.setAttribute('aria-label', '이전 장면');
  next.setAttribute('aria-label', '다음 장면');
  prev.disabled = !step;
  next.disabled = last;

  let from;
  stage.onpointerdown = e => from = e.pointerType === 'mouse' ? null : [e.clientX, e.clientY];
  stage.onpointerup = e => {
    if (!from) return;
    const dx = e.clientX - from[0], dy = e.clientY - from[1];
    from = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? next : prev).click();
  };

  const box = el('div', '', 'lesson');
  const help = btn('?', 'help', () => toast('← → 키, 옆 화살표, 밀기로 넘깁니다. Esc로 나갑니다.'));
  help.setAttribute('aria-label', '넘기는 방법');
  box.append(top, prev, stage, next, caption, help);
  show('study', box);
  (last ? caption.querySelector('button') : next).focus({ preventScroll: true });
}

// 왕·정부 구조도. 점선으로 잇고 세기가 바뀌면 제목을 넣는다.
function tree(chapter) {
  const list = el('ol', '', 'tree');
  const eras = ERA[chapter].split(';');
  CHART[chapter].split(';').forEach((spec, k) => {
    if (eras[k] !== eras[k - 1]) list.append(el('li', eras[k], 'era'));
    const [art, name, did] = spec.split(':'), li = el('li', '');
    li.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${A[art]}</svg>`; // art.js의 고정 그림만
    li.append(el('strong', name), el('span', did));
    list.append(li);
  });
  return list;
}

// '연도:사건;…'을 위에서부터 차례로 나타나는 연표로
function timeline(dates) {
  const list = el('ol', '', 'timeline');
  let last;
  dates.split(';').forEach((row, k) => {
    const [year, ...what] = row.split(':'), li = el('li', ''), when = era(year);
    if (when !== last) list.append(el('li', last = when, 'era'));
    li.style.animationDelay = `${k * .12}s`;
    li.append(el('strong', year), el('span', what.join(':')));
    list.append(li);
  });
  return list;
}

// 열 하나(이 챕터의 나라)를 강조한 세기별 표
function eraTable([[heads, ...rows], mine, corner = '세기']) {
  const t = el('table', '', 'eras'), row = (cells, tag) => {
    const tr = el('tr', '');
    tr.append(...cells.map((x, k) => el(k && tag === 'td' ? 'td' : 'th', x.replaceAll('/', '\n'), k && k === mine + 1 ? 'mine' : '')));
    return tr;
  };
  t.append(row([corner, ...heads], 'th'), ...rows.map(r => row(r, 'td')));
  return t;
}

// 모의고사: 왼쪽은 이어서 공부할 곳, 오른쪽은 회차 목록. 새 회차부터.
let moreRounds = false;
function mockExam(level = '심화') {
  const official = ANSWERS[level], list = Object.keys(official).map(Number).sort((a, b) => b - a);
  const chaptersList = CHAPTERS[subject], saved = store(LESSON());
  let at = saved?.[0] === subject ? chaptersList.findIndex(c => c.name === saved[1]) : -1;
  const step = at < 0 ? 0 : saved[2];
  if (at < 0) at = Math.max(0, chaptersList.findIndex(c => c.terms.some(([t]) => !progress['~' + t])));
  const terms = chaptersList.flatMap(c => c.terms), seen = terms.filter(([t]) => progress['~' + t]).length;

  const panel = el('aside', '', 'panel');
  const resume = el('div', '', 'resume');
  resume.append(el('small', seen || step ? '이어서' : '처음이에요'), el('h2', `${String(at + 1).padStart(2, '0')}  ${chaptersList[at].name}`), el('p', step ? `장면 ${step + 1}부터` : '처음부터'));
  const circle = ring(seen, terms.length, '개념 학습');
  circle.querySelector('strong').textContent = Math.floor(seen / terms.length * 100) + '%';
  circle.querySelector('small').textContent = `개념 ${seen}/${terms.length}`;
  panel.append(btn('‹ ' + subject, 'text back', home), resume, circle, btn(seen || step ? '이어서 보기 ›' : '개념 학습 시작 ›', 'cta', () => learn(at)));

  const taken = n => progress[`!${level}:${n}`], drafting = n => store(`omr:${session.user}:!${level}:${n}`) && !taken(n);
  const shown = list.filter((n, i) => moreRounds || i < 5 || taken(n) || drafting(n));
  const next = list.find(n => paperUrl(level, n) && !taken(n));
  const rounds = el('ul', '', 'rounds');
  for (const n of shown) {
    const li = el('li', ''), info = el('div', ''), record = taken(n);
    let status = drafting(n) ? '풀던 답이 있어요' : '아직 안 풀었어요';
    if (record) {
      if (typeof record[2] === 'string') {
        const { points, rank } = examScore(level, record[2], ...official[n]);
        const top = level === '심화' ? '1급' : '4급';
        status = `${points}점 · ${rank}${points < 80 ? ` · ${top}까지 ${80 - points}점` : ''}`;
      } else status = `${record[0]}문제 맞힘`;
    }
    info.append(el('strong', `제${n}회`), el('small', status + (paperUrl(level, n) ? '' : ' · 문제지 없음')));
    const pdf = btn('', 'pdf', () => openPdf(pdf, level, n));
    pdf.innerHTML = SVG('M12 4v11m-5-5 5 5 5-5M5 20h14');
    pdf.setAttribute('aria-label', `제${n}회 ${level} 문제지 PDF 열기${level === '기본' && n === 71 ? ' (24번 없음)' : ''}`);
    if (!paperUrl(level, n)) pdf.style.visibility = 'hidden';
    const take = btn(drafting(n) ? '이어 풀기 ›' : 'OMR ›', n === next ? 'take main' : 'take', () => omr(subject, level, String(n)));
    li.append(el('b', n), info, pdf, take);
    rounds.append(li);
  }
  const body = el('div', '', 'exams');
  body.append(el('h1', '모의고사'), segmented(['심화', '기본'], level, l => { moreRounds = false; mockExam(l); }, '시험 종류'), rounds);
  if (shown.length < list.length) body.append(btn(`지난 회차 ${list.length - shown.length}개 더 보기`, 'btn wide', () => { moreRounds = true; mockExam(level); }));
  body.append(el('small', '국사편찬위원회 공개 정답으로 채점합니다. 문제 출처: 국사편찬위원회 한국사능력검정시험.'));
  const box = el('div', '', 'exam');
  box.append(panel, body);
  show('exam', box);
}

// 창은 누른 순간 열어야 팝업 차단에 안 걸린다. 주소(1시간짜리)는 그 뒤에 받는다.
async function openPdf(button, level, round) {
  const w = window.open('', '_blank');
  if (!w) return toast('팝업이 막혔어요. 팝업을 허용하고 다시 눌러 주세요.');
  w.opener = null;
  w.document.body.textContent = '문제지를 불러오는 중…';
  button.disabled = true;
  try { w.location.replace(await signed(paperPdf(level, round))); }
  catch { w.close(); toast('PDF를 불러오지 못했어요. 다시 눌러 주세요.'); }
  button.disabled = false;
}

// 관리자 화면. 누가 볼 수 있는지는 서버(admin_report)가 정한다. 다른 계정에는 빈 목록이 온다.
const report = async () => (await api('rpc/admin_report', { method: 'POST', body: '{}' })).json();
function table(heads, rows) {
  const wrap = el('div', '', 'card scroll'), t = el('table', '');
  const line = (cells, tag) => { const tr = el('tr', ''); tr.append(...cells.map(c => el(tag, c))); return tr; };
  t.append(line(heads, 'th'), ...rows.map(r => line(r, 'td')));
  wrap.append(t);
  return wrap;
}
async function admin() {
  let users;
  try { users = (await report()).map(u => ({ name: u.name, ...summary(u.data, ANSWERS) })); }
  catch { return toast('기록을 불러오지 못했습니다. 잠시 뒤 다시 눌러 주세요.'); }
  users.sort((a, b) => b.solved - a.solved || a.name.localeCompare(b.name));
  const rounds = [...new Set(users.flatMap(u => Object.keys(u.exams)))].sort().reverse();
  show('admin', el('h1', '친구들 기록'),
    el('h2', '순위'), table(['순위', '이름', '푼 문항', '본 개념', '마지막 공부'], users.map((u, i) => [i + 1, u.name, u.solved, u.concepts, u.last || '-'])),
    el('h2', '모의고사 (점수)'), rounds.length ? table(['이름', ...rounds], users.map(u => [u.name, ...rounds.map(r => u.exams[r] ?? '-')])) : empty('아직 채점한 회차가 없어요', '누가 채점하면 여기에 점수가 보입니다.'),
    el('small', '본 개념은 이번 업데이트 뒤부터 셉니다.'));
}

const closing = i => start(CHAPTERS[subject][i].q, () => chapter(i), '챕터로');

// back: 나가기·결과 화면에서 돌아갈 곳
let back = home, backLabel = '홈으로';
function start(questions, from = home, label = '홈으로') {
  back = from;
  backLabel = label;
  list = [...(questions || queue(QUESTIONS[subject], progress, false))].slice(0, GOAL);
  if (!list.length) return show('quiz', btn('‹ 나가기', 'text', home), empty('풀 문제가 없어요', '다른 과목을 골라 보세요.'));
  setSize = list.length;
  pos = firstRight = 0;
  missed = [];
  question();
}

function question() {
  const q = list[pos];
  if (!q) return result();
  const [text, choices, why] = q, answer = choices[0];
  const head = el('div', '', 'head');
  head.append(btn('‹ 나가기', 'text', back), el('strong', subject), el('span', `${pos + 1} / ${list.length}`));
  const step = bar(pos, list.length, '이번 세트 진행');
  const sheet = el('div', '', 'sheet');
  sheet.hidden = true;
  sheet.setAttribute('role', 'status');
  const title = el('strong', ''), next = btn('다음', 'btn primary', () => { pos++; question(); });
  sheet.append(title, el('p', why), next);
  const answerWith = picked => {
    const ok = picked?.dataset.choice === answer;
    for (const other of buttons) {
      other.disabled = true;
      if (other.dataset.choice === answer) { other.classList.add('right'); other.append(' (정답)'); }
    }
    if (picked && !ok) { picked.classList.add('wrong'); picked.append(' (내 선택)'); }
    title.textContent = ok ? '맞았습니다' : picked ? '틀렸습니다' : '정답을 확인하세요';
    sheet.classList.toggle('bad', !ok);
    sheet.hidden = false;
    idk.hidden = true;
    if (pos < setSize) { if (ok) firstRight++; else missed.push(q); }
    if (!ok) list.push(q); // 틀린 문제는 이번 세트 끝에 다시 나온다
    step.value = pos + 1;
    step.max = list.length;
    head.lastChild.textContent = `${pos + 1} / ${list.length}`;
    const now = Date.now(), day = dayKey(now);
    progress[text] = [ok ? 1 : 0, now];
    progress[day] = [(progress[day]?.[0] || 0) + 1, now];
    store('progress:' + session.user, progress);
    sync();
    next.focus({ preventScroll: true });
  };
  const buttons = [...choices].sort(() => Math.random() - 0.5).map((c, i) => {
    const b = btn('', 'choice', () => answerWith(b));
    b.dataset.choice = c;
    b.append(el('b', '①②③④'[i]), c);
    return b;
  });
  const idk = btn('모르겠어요', 'btn pill', () => answerWith(null));
  show('quiz', head, step, el('h2', text, 'q'), ...buttons, idk, sheet);
}

function result() {
  const box = el('div', '', 'empty');
  box.append(ring(firstRight, setSize, '첫 시도 정답'), el('h1', firstRight === setSize ? '모두 맞혔어요' : '한 세트를 끝냈어요'));
  if (missed.length) {
    const again = [...missed];
    box.append(btn(`틀렸던 ${again.length}문제 다시`, 'btn', () => start(again, back, backLabel)));
  }
  if (back === home) box.append(btn('10문제 더', 'btn primary', () => start()), btn('홈으로', 'text', home));
  else box.append(btn(backLabel, 'btn primary', back));
  show('result', box);
}

function record(month = new Date()) {
  const y = month.getFullYear(), m = month.getMonth();
  const stats = el('div', '', 'stats');
  const days = Object.keys(progress).filter(k => k[0] === '@');
  for (const [label, value] of [['이어서', daysInRow(progress) + '일'], ['공부한 날', days.length + '일'], ['푼 횟수', days.reduce((n, k) => n + progress[k][0], 0)]]) {
    const d = el('div', '', 'card');
    d.append(el('small', label), el('strong', value));
    stats.append(d);
  }
  const week = lastDays(progress, 7), most = Math.max(1, ...week.map(d => d.count));
  const chart = el('div', '', 'card chart');
  for (const { date, count } of week) {
    const col = el('div', ''), stick = el('i', '');
    stick.style.height = `${count / most * 80}px`;
    col.append(el('small', count), stick, el('small', '일월화수목금토'[date.getDay()]));
    chart.append(col);
  }
  const nav = el('div', '', 'head');
  const prev = btn('‹', 'text', () => record(new Date(y, m - 1))), after = btn('›', 'text', () => record(new Date(y, m + 1)));
  prev.setAttribute('aria-label', '이전 달');
  after.setAttribute('aria-label', '다음 달');
  nav.append(prev, el('strong', `${y}. ${m + 1}`), after);
  const cal = el('div', '', 'cal');
  for (const w of '월화수목금토일') cal.append(el('small', w));
  for (let i = (new Date(y, m, 1).getDay() + 6) % 7; i > 0; i--) cal.append(el('span', ''));
  for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
    const n = progress[dayKey(new Date(y, m, d))]?.[0];
    const cell = el('span', d, n ? 'done' : '');
    if (n) cell.title = `${n}번 풀었음`;
    cal.append(cell);
  }
  show('record', el('h1', '기록'), stats, el('h2', '최근 7일'), chart, nav, cal);
}

function dictionary() {
  const search = document.createElement('input');
  search.type = 'search';
  search.placeholder = '문제·정답·해설 검색';
  search.setAttribute('aria-label', search.placeholder);
  const rows = QUESTIONS[subject].map(([text, choices, why]) => {
    const d = el('details', ''), mark = progress[text];
    const summary = el('summary', text);
    summary.append(el('span', mark ? (mark[0] ? '맞음' : '틀림') : '안 풂', mark && !mark[0] ? 'badge bad' : 'badge'));
    d.append(summary, el('p', '정답: ' + choices[0]), el('p', why));
    d.dataset.find = `${text} ${choices[0]} ${why}`.toLowerCase();
    d.dataset.state = mark ? (mark[0] ? '맞음' : '틀림') : '안 풂';
    return d;
  });
  const none = empty('해당하는 문제가 없어요', '검색어나 필터를 바꿔 보세요.');
  const apply = () => {
    for (const r of rows) r.hidden = !r.dataset.find.includes(search.value.trim().toLowerCase()) || (filter !== '전체' && r.dataset.state !== filter);
    none.hidden = rows.some(r => !r.hidden);
  };
  search.oninput = apply;
  const chips = segmented(['전체', '틀림', '안 풂'], filter, o => { filter = o; for (const b of chips.children) b.setAttribute('aria-pressed', b.textContent === o); apply(); }, '풀이 상태');
  chips.classList.add('chips');
  show('list', el('h1', '사전'), search, chips, ...rows, none);
  apply();
}

async function enter() {
  $('login').hidden = true;
  $('study').hidden = $('logout').hidden = false;
  progress = store('progress:' + session.user) || {};
  home();
  report().then(rows => {
    $('admin').hidden = !rows.length;
    if (rows.length && view === 'home') home(); // 관리자에게만 보이는 카드를 그린다
  }).catch(() => {});
  await sync();
  if (view === 'home') home(); // 다른 화면에 있으면 다시 그리지 않는다
}

for (const [name, icon, open] of [['home', 'M4 11l8-7 8 7v9h-5v-6h-6v6H4z', home], ['quiz', 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', () => start()], ['record', 'M5 20v-7M12 20V4M19 20v-11', () => record()], ['list', 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11', () => dictionary()]]) {
  const b = btn('', '', open);
  b.dataset.view = name;
  const i = el('i', '');
  i.innerHTML = `<svg viewBox="0 0 24 24"><path d="${icon}"/></svg>`; // 위에 적은 고정 문자열만 들어간다
  i.setAttribute('aria-hidden', 'true');
  b.append(i, { home: '홈', quiz: '풀기', record: '기록', list: '사전' }[name]);
  $('tabs').append(b);
}

$('login').onsubmit = async e => {
  e.preventDefault();
  const { id, pw } = Object.fromEntries(new FormData(e.target)), button = e.target.querySelector('button');
  button.disabled = true;
  $('loginError').textContent = '';
  try {
    await auth('password', { email: id.trim().toLowerCase() + DOMAIN, password: pw });
    e.target.reset();
    await enter();
  } catch (err) {
    $('loginError').textContent = err.status === 400 ? '아이디나 비밀번호가 다릅니다.' : '연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요.';
  }
  button.disabled = false;
};

$('admin').onclick = admin;

$('logout').onclick = () => { localStorage.removeItem('session'); location.reload(); };

$('theme').onclick = () => {
  const root = document.documentElement, dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  localStorage.theme = root.dataset.theme = dark ? 'light' : 'dark';
};

// 개념 공부는 ← →, 문제는 숫자 1~4로 고르기. 다음 문제는 포커스가 가 있어 Enter로 넘어간다.
addEventListener('keydown', e => {
  if (e.target.matches('input') || $('study').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (view === 'study') $({ ArrowRight: 'next', ArrowLeft: 'prev', Escape: 'leave' }[e.key])?.click();
  document.querySelectorAll('.choice')[Number(e.key) - 1]?.click();
});

if (session) enter();
else $('login').hidden = false;
