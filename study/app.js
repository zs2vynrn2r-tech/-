const URL_ = 'https://fjgskquukvzpaynabslv.supabase.co';
const KEY = 'sb_publishable_1p4_O-rYCwzNunRJ-EkFzw_ubptlTU2'; // 공개용 키. 데이터 보호는 setup.sql의 RLS가 맡는다.
const DOMAIN = '@study.example.com'; // 아이디 뒤에 붙는 가짜 메일 주소
const $ = id => document.getElementById(id);
const store = (k, v) => v === undefined ? JSON.parse(localStorage.getItem(k)) : localStorage.setItem(k, JSON.stringify(v));

let session = store('session'), progress = {}, subject = Object.keys(QUESTIONS)[0], wrongOnly = false, list = [], pos = 0;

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

function stat() {
  const all = QUESTIONS[subject], right = all.filter(q => progress[q[0]]?.[0] === 1).length;
  $('stat').textContent = `${subject}: ${all.length}문제 중 ${right}문제 맞힘`;
  $('bar').max = all.length;
  $('bar').value = right;
}

function start(wrong = false) {
  wrongOnly = wrong;
  list = queue(QUESTIONS[subject], progress, wrong);
  pos = 0;
  for (const b of $('subjects').children) b.toggleAttribute('aria-current', b.dataset.name === subject);
  show();
}

function show() {
  stat();
  const quiz = $('quiz'), q = list[pos];
  const modes = el('div', '', 'row');
  for (const [label, wrong] of [['문제 풀기', false], ['오답 복습', true]]) {
    const b = el('button', label, wrong === wrongOnly ? 'btn primary' : 'btn');
    b.type = 'button';
    b.onclick = () => start(wrong);
    modes.append(b);
  }
  if (!q) {
    quiz.replaceChildren(el('h2', wrongOnly ? '복습할 오답이 없습니다.' : '한 바퀴를 다 풀었습니다.'), modes);
    return;
  }
  const [text, choices, why] = q, answer = choices[0];
  const next = el('button', '다음 문제', 'btn');
  next.type = 'button';
  next.hidden = true;
  next.onclick = () => { pos++; show(); };
  const note = el('p', '', 'alert');
  note.hidden = true;
  const buttons = [...choices].sort(() => Math.random() - 0.5).map(c => {
    const b = el('button', c, 'btn choice');
    b.type = 'button';
    b.onclick = () => {
      const ok = c === answer;
      for (const other of buttons) {
        other.disabled = true;
        if (other.textContent === answer) { other.classList.add('right'); other.textContent += ' (정답)'; }
      }
      if (!ok) { b.classList.add('wrong'); b.textContent += ' (내 선택)'; }
      note.textContent = (ok ? '맞았습니다. ' : '틀렸습니다. ') + why;
      note.hidden = next.hidden = false;
      progress[text] = [ok ? 1 : 0, Date.now()];
      store('progress:' + session.user, progress);
      stat();
      sync();
    };
    return b;
  });
  quiz.replaceChildren(modes, el('p', `${pos + 1} / ${list.length}`), el('h2', text), ...buttons, note, next);
}

async function enter() {
  $('login').hidden = true;
  $('study').hidden = $('logout').hidden = false;
  progress = store('progress:' + session.user) || {};
  start();
  await sync();
  start(wrongOnly);
}

for (const name of Object.keys(QUESTIONS)) {
  const b = el('button', '');
  b.type = 'button';
  b.dataset.name = name;
  const icon = el('i', name === 'ADsP' ? 'A' : name[0]);
  icon.setAttribute('aria-hidden', 'true');
  b.append(icon, name);
  b.onclick = () => { subject = name; start(); };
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

if (session) enter();
else $('login').hidden = false;
