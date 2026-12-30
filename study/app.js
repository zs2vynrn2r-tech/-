const URL_ = 'https://fjgskquukvzpaynabslv.supabase.co';
const KEY = 'sb_publishable_1p4_O-rYCwzNunRJ-EkFzw_ubptlTU2'; // 공개용 키. 데이터 보호는 setup.sql의 RLS가 맡는다.
const DOMAIN = '@study.example.com'; // 아이디 뒤에 붙는 가짜 메일 주소
const $ = id => document.getElementById(id);
const store = (k, v) => v === undefined ? JSON.parse(localStorage.getItem(k)) : localStorage.setItem(k, JSON.stringify(v));

let session = store('session'), progress = {}, subject = Object.keys(QUESTIONS)[0], list = [], pos = 0, streak = 0, view = 'book';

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

// 서버 기록을 먼저 합친 뒤 올린다. 실패해도 이 기기에는 남아 있다.
let saving = Promise.resolve();
function sync() {
  return saving = saving.then(async () => {
    const rows = await (await api('study_progress?select=data')).json();
    progress = merge(progress, rows[0]?.data);
    store('progress:' + session.user, progress);
    await api('study_progress?on_conflict=user_id', {
      method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({ user_id: session.user, data: progress })
    });
    $('sync').textContent = '';
  }).catch(() => $('sync').textContent = '서버에 저장하지 못했습니다. 기록은 이 기기에 남아 있습니다.');
}

function btn(label, cls, onclick) {
  const b = el('button', label, cls);
  b.type = 'button';
  b.onclick = onclick;
  return b;
}

const percent = name => {
  const all = QUESTIONS[name];
  return Math.round(all.filter(q => progress[q[0]]?.[0] === 1).length / all.length * 100);
};

function bar(value, max) {
  const p = document.createElement('progress');
  p.max = max;
  p.value = value;
  p.setAttribute('aria-label', '진행률');
  return p;
}

// 화면 넷: book(표지) · quiz(한 문제씩) · record(달력) · list(사전)
function show(name, ...children) {
  view = name;
  $('subjects').hidden = name !== 'book';
  for (const b of $('subjects').children) b.toggleAttribute('aria-current', b.dataset.name === subject);
  $('screen').replaceChildren(...children);
}

function head(title, right) {
  const h = el('div', '', 'head');
  h.append(btn('‹ 나가기', 'text', book), el('strong', title), el('span', right || ''));
  return h;
}

function book() {
  const cover = el('div', '', 'book');
  cover.append(el('strong', subject), el('span', percent(subject) + '%'), bar(percent(subject), 100));
  const wrong = queue(QUESTIONS[subject], progress, true).length;
  const links = el('div', '', 'links');
  links.append(btn(`오답 ${wrong}`, 'text', () => start(true)), btn('기록', 'text', () => record()), btn('사전', 'text', dictionary));
  const t = today(progress);
  show('book', cover, btn('이어서 →', 'btn primary pill', () => start(false)), links,
    el('p', `오늘 ${t.total}문제 · 맞힘 ${t.right}`, 'today'));
}

function start(wrong) {
  list = queue(QUESTIONS[subject], progress, wrong);
  pos = 0;
  streak = 0;
  question();
}

function question() {
  const q = list[pos];
  if (!q) {
    show('quiz', head(subject), el('h2', list.length ? '한 바퀴를 다 풀었습니다.' : '복습할 오답이 없습니다.'), btn('표지로', 'btn primary pill', book));
    return;
  }
  const [text, choices, why] = q, answer = choices[0];
  const count = () => `${pos + 1} / ${list.length}` + (streak > 1 ? ` · ${streak}연속` : '');
  const top = head(subject, count());
  const next = btn('다음 문제', 'btn primary pill', () => { pos++; question(); });
  next.hidden = true;
  const note = el('p', '', 'alert');
  note.hidden = true;
  note.setAttribute('role', 'status');
  const answerWith = picked => {
    const ok = picked?.dataset.choice === answer;
    for (const other of buttons) {
      other.disabled = true;
      if (other.dataset.choice === answer) { other.classList.add('right'); other.append(' (정답)'); }
    }
    if (picked && !ok) { picked.classList.add('wrong'); picked.append(' (내 선택)'); }
    note.textContent = (ok ? '맞았습니다. ' : picked ? '틀렸습니다. ' : '') + why;
    note.hidden = next.hidden = false;
    idk.hidden = true;
    if (!ok) list.push(q); // 틀린 문제는 이번 바퀴 끝에 다시 나온다
    streak = ok ? streak + 1 : 0;
    const now = Date.now(), day = dayKey(now);
    progress[text] = [ok ? 1 : 0, now];
    progress[day] = [(progress[day]?.[0] || 0) + 1, now];
    store('progress:' + session.user, progress);
    top.lastChild.textContent = count();
    sync();
    next.focus();
  };
  const buttons = [...choices].sort(() => Math.random() - 0.5).map((c, i) => {
    const b = btn('', 'choice', () => answerWith(b));
    b.dataset.choice = c;
    b.append(el('b', '①②③④'[i]), c);
    return b;
  });
  const idk = btn('모르겠어요', 'btn pill', () => answerWith(null));
  show('quiz', top, el('h2', text, 'q'), ...buttons, idk, note, next);
}

function record(month = new Date()) {
  const y = month.getFullYear(), m = month.getMonth();
  const stats = el('div', '', 'stats');
  const days = Object.keys(progress).filter(k => k[0] === '@');
  for (const [label, value] of [['이어서', daysInRow(progress) + '일'], ['공부한 날', days.length + '일'], ['푼 횟수', days.reduce((n, k) => n + progress[k][0], 0)]]) {
    const d = el('div', '');
    d.append(el('small', label), el('strong', value));
    stats.append(d);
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
  show('record', head('전체 기록'), stats, nav, cal);
}

function dictionary() {
  const search = document.createElement('input');
  search.type = 'search';
  search.placeholder = '문제·정답·해설 검색';
  search.setAttribute('aria-label', search.placeholder);
  const rows = QUESTIONS[subject].map(([text, choices, why]) => {
    const d = el('details', ''), mark = progress[text];
    d.append(el('summary', text + (mark ? (mark[0] ? ' ○' : ' ✕') : '')), el('p', '정답: ' + choices[0]), el('p', why));
    d.dataset.find = `${text} ${choices[0]} ${why}`.toLowerCase();
    return d;
  });
  search.oninput = () => rows.forEach(r => r.hidden = !r.dataset.find.includes(search.value.trim().toLowerCase()));
  show('list', head(subject + ' 사전'), search, ...rows);
}

async function enter() {
  $('login').hidden = true;
  $('study').hidden = $('logout').hidden = false;
  progress = store('progress:' + session.user) || {};
  book();
  await sync();
  if (view === 'book') book(); // 문제를 풀고 있으면 화면을 다시 그리지 않는다
}

for (const name of Object.keys(QUESTIONS)) {
  const b = btn('', '', () => { subject = name; book(); });
  b.dataset.name = name;
  const icon = el('i', name === 'ADsP' ? 'A' : name[0]);
  icon.setAttribute('aria-hidden', 'true');
  b.append(icon, name);
  $('subjects').append(b);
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

$('logout').onclick = () => { localStorage.removeItem('session'); location.reload(); };

$('theme').onclick = () => {
  const root = document.documentElement, dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  localStorage.theme = root.dataset.theme = dark ? 'light' : 'dark';
};

// 숫자 1~4로 고르기. 다음 문제는 포커스가 가 있어 Enter로 넘어간다.
addEventListener('keydown', e => {
  if ($('study').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  document.querySelectorAll('.choice')[Number(e.key) - 1]?.click();
});

if (session) enter();
else $('login').hidden = false;
