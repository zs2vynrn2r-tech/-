"use strict";
{
const { iso, parse, addDays, today, isDay, STEPS, FIELDS, O, cleanDays, cleanPlan, cleanGuide, cleanFacts, cleanVideos, PROMPTS } = Roadmap;
const cloud = window.cloud;   // set by cloud.js on the site with its own sign-in; absent on claude.ai

// ---------- small helpers ----------
const $ = id => document.getElementById(id);
const app = $("app");
// Text always goes in as text nodes: answers and search results are never treated as HTML.
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "value" || k === "checked") e[k] = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...kids.flat(9).filter(k => k != null && k !== false && k !== ""));
  return e;
}
const daysTo = s => Math.round((parse(s) - parse(today())) / 864e5);
const dayName = s => { const d = parse(s); return `${d.getMonth() + 1}.${d.getDate()} (${"일월화수목금토"[d.getDay()]})`; };
const dLabel = s => { const n = daysTo(s); return n === 0 ? "D-day" : `D-${n}`; };
const wait = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no({ code: "timeout" }), ms))]);

// ---------- a clip for the major: first match wins, so narrower fields come first ----------
const CLIPS = [
  ["library", "인문, 사회, 교육", /문헌|국어|문학|영어|언어|사학|역사|철학|사회|심리|정치|외교|행정|법학|복지|신학/],
  ["design", "디자인, 예술, 미디어", /디자인|미술|예술|음악|영상|영화|미디어|연극|패션|의류|사진|애니|공예|무용|만화/],
  ["care", "의료, 보건", /간호|의예|의학|의료|약학|치의|치위생|물리치료|작업치료|보건|재활|수의|한의|임상|응급|방사선/],
  ["port", "무역, 물류, 해운", /무역|물류|해운|항만|항해|유통|통상|해양(?!공)/],
  ["office", "경영, 경제, 금융", /경영|경제|금융|회계|세무|마케팅|광고|보험|부동산|관광|호텔|창업/],
  ["build", "건축, 토목, 도시", /건축|토목|도시|건설|조경|실내/],
  ["code", "컴퓨터, 데이터", /컴퓨터|소프트|인공지능|\bAI|데이터|정보|보안|게임|통계|수학/i],
  ["chip", "전기, 전자, 반도체", /전기|전자|반도체|통신|디스플레이|제어/],
  ["lab", "화학, 생명, 소재", /화학|화공|생명|생물|식품|바이오|환경|신소재|재료|농|산림|축산|물리|유전|에너지/],
  ["robot", "기계, 자동차, 조선", /기계|자동차|조선|항공|로봇|메카|산업|선박|공학/],
  ["library", "인문, 사회, 교육", /교육/],
];
const clipFor = major => CLIPS.find(c => c[2].test(major)) || ["library", "", null];
function clip(major) {
  const [file, name] = clipFor(major), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const v = h("video", { src: `video/${file}.mp4`, poster: `video/${file}.jpg`, loop: true, playsinline: true, preload: "metadata", width: 854, height: 480, "aria-label": (name || "공부하는 장면") + " 영상" });
  v.muted = true; v.autoplay = !still;
  const b = btn(still ? "재생" : "멈추기", () => { if (v.paused) v.play().catch(() => {}); else v.pause(); });
  v.onplay = () => { b.textContent = "멈추기"; }; v.onpause = () => { b.textContent = "재생"; };
  return h("figure", { class: "clip", "data-clip": file }, v, h("figcaption", {}, h("span", {}, name ? `${name} 분야` : "공통 영상", h("span", { class: "muted" }, " 힉스필드로 만든 AI 영상")), b));
}
let clipTimer;
function showClip() {
  const box = $("clip"), m = (draft.major || "").trim();
  if (!box) return;
  if (!m) return box.replaceChildren();
  if (box.firstChild?.dataset.clip !== clipFor(m)[0] || !clipFor(m)[1]) box.replaceChildren(clip(m));
}

// ---------- state ----------
let sample = null, db = null, uid = null, ready = null;
let profile = null, map = null, done = {}, draft = {}, step = 0, year = null;
let job = null, jobErr = "", hideDone = false;   // job: {ctl, rows}
let loadErr = false, booted = false, signErr = false;

// ---------- saving: the person's own private documents, or this browser when the account cannot write ----------
let localOnly = false;
const lkey = k => `career-roadmap:${uid}:${k}`;
const ref = k => db.doc(`data/users/${uid}/${k}`);
const queue = {};
function save(k, body) {
  const data = JSON.parse(JSON.stringify(body));
  return queue[k] = (queue[k] || Promise.resolve()).then(async () => {
    if (!localOnly) {
      try { await ref(k).set(data); return; }
      catch (e) {
        // invalid_argument is how the store answers an account that may only read
        if (e?.code !== "invalid_argument") { say("저장하지 못했다. 인터넷 연결을 확인하고 다시 시도한다."); return; }
        localOnly = true;
      }
    }
    try { localStorage.setItem(lkey(k), JSON.stringify(data)); say("이 계정은 사이트에 저장할 권한이 없어서 지금 쓰는 브라우저에만 저장한다."); }
    catch { say("이 브라우저에서는 저장할 수 없다. 창을 닫으면 내용이 사라진다."); }
  });
}
async function load(k) {
  const s = await wait(ref(k).get(), 10000);
  if (s.exists) return JSON.parse(JSON.stringify(s.data()));
  if (s.metadata?.fromCache) throw { code: "unconfirmed" };   // "nothing cached" is not "nothing saved"
  try {
    const l = JSON.parse(localStorage.getItem(lkey(k)));
    if (l) localOnly = true;
    return l;
  } catch { return null; }
}
async function loadAll() {
  loadErr = false;
  try {
    const [p, m, c] = await Promise.all(["profile", "roadmap", "checks"].map(load));
    profile = p; map = m; done = c && m && c.rid === m.id ? c.done || {} : {};
    if (!Object.keys(draft).length) draft = { ...(p || {}) };
  } catch { loadErr = true; }
}
function say(t) { $("notice").textContent = t; $("notice").hidden = !t; }

// ---------- asking Claude ----------
// On claude.ai the page sends the prompt itself. On the own site the server writes it, so its key answers nothing else.
const ask = (kind, body, o) => sample.run ? sample.run(kind, body, o) : sample.json(PROMPTS[kind](body), kind === "facts" ? { ...o, webSearch: true } : o);
const ERR = {
  not_granted: "Claude 사용을 허용해야 로드맵을 만들 수 있다. 페이지를 새로 열고 다시 시도한 뒤 허용을 누른다.",
  sampling_disabled: "이 계정에서는 Claude를 쓸 수 없어서 로드맵을 만들지 못한다.",
  rate_limited: "Claude 사용 한도에 걸렸다. 한도가 다시 차면 이어서 만든다. 무료 계정은 보통 5시간마다 찬다. 끝난 단계는 다시 하지 않는다.",
  session_expired: "로그인이 풀렸다. Claude에 다시 로그인한 뒤 시도한다.",
  refused: "이 내용으로는 만들 수 없었다. 답변을 고친 뒤 다시 시도한다.",
  invalid_json: "답이 중간에 끊겼다. 다시 시도한다.",
  empty: "답에 빠진 내용이 있었다. 다시 시도한다.",
};
const errText = e => e?.text || ERR[e?.code] || "만드는 중에 연결이 끊겼다. 다시 시도한다.";

// Search results wait in this browser until the roadmap is whole, so a build cut off by a usage limit does not search again.
// The own site's server keeps its own copy for the day.
async function findFacts(p, now, o) {
  const key = JSON.stringify(p);
  if (!cloud) try {
    const l = JSON.parse(localStorage.getItem(lkey("facts")));
    if (l?.key === key && l.day >= addDays(now, -7)) return l.facts;
  } catch {}
  const facts = cleanFacts(await ask("facts", { p, now }, o));
  if (!cloud && facts.length) try { localStorage.setItem(lkey("facts"), JSON.stringify({ key, day: now, facts })); } catch {}
  return facts;
}
const canSearch = async () => !!(await sample.limits().catch(() => null))?.webSearch;
// These would stop the next step too; any other search failure just means a roadmap without sources.
const STOP = ["cancelled", "not_granted", "sampling_disabled", "session_expired", "rate_limited", "limit"];
async function addGuide(p, facts, now, o) {
  const guide = cleanGuide(await ask("guide", { p, facts, now }, o));
  if (!guide.orgs.length) throw { code: "empty" };
  Object.assign(map, guide);
  save("roadmap", map);
  try { localStorage.removeItem(lkey("facts")); } catch {}
}
// The visitor's own Claude looks for videos, so a career nobody planned for gets its own list.
async function addVideos(p, now, o) {
  const certs = map.certs.map(c => c.name).slice(0, 4);
  let found;
  if (cloud) found = await sample.run("videos", { p, certs }, o);
  else {
    const { text, sources } = await sample(PROMPTS.videos({ p, certs, now }), { ...o, webSearch: true });
    try { found = cleanVideos(JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)), sources); } catch { throw { code: "invalid_json" }; }
  }
  if (!found.videos.length && !found.words.length) throw { code: "empty" };
  map.found = { day: now, ...found };
  save("roadmap", map);
}
const finished = () => job.rows.filter(r => !["대기", "진행 중"].includes(r[1])).length;
async function build() {
  if (job) return;
  const p = profile, now = today(), ctl = new AbortController(), o = { signal: ctl.signal };
  jobErr = ""; say("");
  job = { ctl, rows: [["채용 정보 찾기", "진행 중"], ["일정 짜기", "대기"], ["공부법과 지원처 정리", "대기"], ["내 진로에 맞는 영상 찾기", "대기"]] };
  const mark = (i, t) => {   // patch the row, so the clip on this screen keeps playing
    job.rows[i][1] = t;
    const cell = document.querySelectorAll(".jobs li span:last-child")[i];
    if (cell) { cell.textContent = t; cell.className = t === "진행 중" ? "run" : "muted"; $("bar").value = finished(); }
  };
  go("home");
  let planned = false;
  try {
    if (!sample) throw { code: "sampling_disabled" };
    let facts = [];
    if (await canSearch()) {
      try { facts = await findFacts(p, now, o); mark(0, facts.length ? "끝" : "찾은 자료 없음"); }
      catch (e) { if (STOP.includes(e?.code)) throw e; mark(0, "찾지 못함"); }
    } else mark(0, "검색을 쓸 수 없음");
    // One step at a time, each saved when it is done: a limit in the last step still leaves a usable roadmap.
    mark(1, "진행 중");
    const plan = cleanPlan(await ask("plan", { p, facts, now }, o));
    if (!plan.months.length || !plan.days.length) throw { code: "empty" };
    map = { id: String(Date.now()), made: now, major: p.major, company: p.company, ...plan,
      sources: facts.filter(f => f.url).map(f => ({ title: f.title || f.org || f.url, url: f.url })) };
    done = {}; year = null; planned = true;
    save("roadmap", map); save("checks", { rid: map.id, done });
    mark(1, "끝"); mark(2, "진행 중");
    await addGuide(p, facts, now, o);
    mark(2, "끝");
    if (await canSearch()) {
      mark(3, "진행 중");
      // The roadmap is whole by now, so a failed search only leaves a button on the videos tab.
      try { await addVideos(p, now, o); } catch { say("로드맵은 다 만들었다. 내 진로에 맞는 영상은 영상 탭에서 이어서 찾는다."); }
    }
  } catch (e) {
    ctl.abort();
    jobErr = e?.code === "cancelled" ? "만들기를 멈췄다. 끝난 단계는 저장되어 있다." : errText(e);
    if (planned) jobErr = "일정까지 만들었다. 공부법, 자격증, 지원처, 자소서는 그 탭에서 이어서 만든다. " + jobErr;
    if (map) { say(jobErr); jobErr = ""; }
  }
  job = null;
  render();
}
// Work on a roadmap that is already on screen.
async function extend(fn) {
  if (job) return;
  const ctl = new AbortController();
  jobErr = ""; say(""); job = { ctl, more: true }; render();
  try {
    if (!sample) throw { code: "sampling_disabled" };
    await fn({ signal: ctl.signal });
  } catch (e) { jobErr = e?.code === "cancelled" ? "" : errText(e); }
  job = null;
  render();
}
const restOfGuide = () => extend(async o => {
  let facts = [];
  if (await canSearch()) try { facts = await findFacts(profile, today(), o); } catch (e) { if (STOP.includes(e?.code)) throw e; }
  await addGuide(profile, facts, today(), o);
});
const moreVideos = () => extend(async o => {
  if (!await canSearch()) throw { text: "이 계정에서는 웹 검색을 쓸 수 없다. 아래 검색어로 유튜브에서 직접 찾는다." };
  await addVideos(profile, today(), o);
});
// The daily plan covers a week at a time; this writes the next one.
const nextDays = () => extend(async o => {
  const last = map.days.at(-1)?.date, from = last && last >= today() ? addDays(last, 1) : today();
  const left = map.days.flatMap(d => d.tasks.filter((_, i) => !done[`d:${d.date}:${i}`]).map(t => t.t)).slice(-12);
  const days = cleanDays(O(await ask("days", { p: profile, now: today(), map: { months: map.months, deadlines: map.deadlines }, left, from }, o)).days)
    .filter(d => d.date >= from);
  if (!days.length) throw { code: "empty" };
  map.days = [...map.days.filter(d => d.date >= addDays(today(), -14)), ...days];
  save("roadmap", map);
});

// ---------- pieces ----------
// Photographs are scenery, so they carry no alt text; their authors are listed in the footer.
const pic = (name, first) => h("div", { class: "pic", "data-slot": name }, h("img", { src: `img/${name}.jpg`, alt: "", decoding: "async", loading: first ? null : "lazy", fetchpriority: first ? "high" : null }));
const banner = (name, ...kids) => h("header", { class: "banner" }, pic(name, true), h("div", { class: "over" }, kids));
const btn = (t, fn, main) => h("button", { type: "button", class: main ? "btn main" : "btn", onclick: fn }, t);
const head = (t, sub) => h("div", {}, h("h1", {}, t), sub && h("p", { class: "muted" }, sub));
const none = t => h("p", { class: "muted" }, t);
const route = st => h("ol", { class: "route" }, st.map(s => h("li", {}, h("span", { class: "date" }, s.when), h("b", {}, s.label))));
function check(key, text, when) {
  return h("label", { class: "check" },
    h("input", { type: "checkbox", id: "c-" + key.replace(/\W/g, "-"), checked: !!done[key], onchange: e => {
      if (e.target.checked) done[key] = true; else delete done[key];
      save("checks", { rid: map.id, done });
      $("tally")?.replaceWith(tally());
    } }), h("span", {}, when && h("span", { class: "date" }, when), text));
}
const tasks = d => h("ul", { class: "tasks" }, d.tasks.map((t, i) => h("li", {}, check(`d:${d.date}:${i}`, t.t), t.how.length > 0 && h("ul", { class: "how" }, t.how.map(x => h("li", {}, x))))));
function tally() {
  const all = map.days.flatMap(d => d.tasks.map((_, i) => `d:${d.date}:${i}`)), n = all.filter(k => done[k]).length;
  return h("label", { id: "tally", class: "progress" }, `하루 할 일 ${all.length}개 중 ${n}개를 끝냈다`, h("progress", { max: all.length || 1, value: n }));
}
const badge = est => h("span", { class: est ? "badge warn" : "badge" }, est ? "추정" : "확정");
const lanes = ds => h("ul", { class: "lanes" }, ds.map(d => h("li", {}, h("span", { class: "date" }, dayName(d.date)), h("span", {}, d.what, " ", d.est != null && badge(d.est)), h("span", { class: "tag" }, dLabel(d.date)))));

// ---------- videos ----------
const stamp = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const film = v => {
  const url = `https://www.youtube.com/watch?v=${v.id}`, out = (href, ...t) => h("a", { href, target: "_blank", rel: "noopener" }, t);
  return h("article", { class: "card" }, h("h2", {}, out(url, v.title)), h("p", { class: "muted" }, `${v.ch}, ${v.len}`),
    v.points ? [h("p", {}, v.who), h("ul", { class: "points" }, v.points.map(([s, t]) => h("li", {}, out(`${url}&t=${s}s`, stamp(s)), h("span", {}, t))))]
      : h("p", { class: "help" }, "아직 요약하지 않은 영상이다. 제목과 채널을 보고 골랐다."));
};
const tubeSearch = q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
function foundVideos() {
  const f = map.found, out = (href, t) => h("a", { href, target: "_blank", rel: "noopener" }, t);
  const words = f?.words.length ? f.words : [`${map.major} 취업`, profile.role && `${profile.role} 하는 일`, `${map.company} 합격 후기`].filter(Boolean);
  return h("section", { class: "stack found" }, h("h2", {}, `${profile.role || map.major} 준비에 맞춰 찾은 영상`),
    f?.videos.length > 0 && [h("div", { class: "two films" }, f.videos.map(v => h("article", { class: "card" },
        h("h3", {}, out(v.id ? `https://www.youtube.com/watch?v=${v.id}` : tubeSearch(`${v.title} ${v.ch}`), v.title)),
        h("p", { class: "muted" }, [v.ch, v.topic].filter(Boolean).join(", ")), v.about && h("p", {}, v.about), v.why && h("p", {}, "고른 이유: ", v.why),
        !v.id && h("p", { class: "help" }, "영상 주소를 확인하지 못해서 유튜브 검색으로 연결한다.")))),
      h("p", { class: "help" }, `${dayName(f.day)}에 Claude가 웹에서 찾았다. 설명은 검색 결과에 나온 내용만 정리한 것이고, 영상 전체를 보고 요약한 것이 아니다.`)],
    !(cloud && f?.day === today()) && h("div", { class: "row" }, h("button", { type: "button", class: f ? "btn" : "btn main", disabled: !!job, onclick: moreVideos }, job ? "영상을 찾는 중" : f ? "영상 다시 찾기" : "내 진로에 맞는 영상 찾기"), job && btn("그만두기", () => job?.ctl.abort())),
    jobErr && h("p", { role: "alert" }, jobErr),
    h("p", {}, "유튜브에서 직접 찾기: ", words.flatMap((w, i) => [i ? ", " : "", out(tubeSearch(w), w)])));
}
// The person's own field and certificates come first in the list.
function videos(mine = []) {
  const box = h("div", { class: "two films" }), show = k => box.replaceChildren(...VIDEOS.find(t => t[0] === k)[3].map(film));
  const group = (name, ts) => ts.length > 0 && h("optgroup", { label: name }, ts.map(t => h("option", { value: t[0] }, t[1])));
  const rest = VIDEOS.filter(t => !mine.includes(t));
  const pick = h("select", { id: "topic", onchange: e => show(e.target.value) }, group("내 로드맵", mine), group("전공", rest.filter(t => !t[2])), group("자격증과 시험", rest.filter(t => t[2])));
  show(pick.value);
  return [h("div", { class: "field pick" }, h("label", { for: "topic" }, "전공이나 자격증"), pick), box,
    h("p", { class: "help" }, "요약은 영상 자막을 Claude가 읽고 정리했다. 영상을 만든 사람의 경험이니 시험 일정과 제도는 공식 공고에서 확인한다.")];
}
function myVideos() {
  const words = [...(map.certs || []), ...(map.exam || [])].map(c => c.name).concat(map.deadlines.map(d => d.what)).join("\n");
  const [field, , known] = clipFor(map.major);   // an unknown major has a clip but no field
  return VIDEOS.filter(t => t[2] ? t[2].test(words) : known && t[0] === field);
}

// ---------- screens ----------
const V = {
  start() {
    const demo = [{ date: addDays(today(), 12), what: "일반기계기사 필기 접수" }, { date: addDays(today(), 40), what: "토익 재응시" }, { date: addDays(today(), 75), what: "하계 인턴 지원" }];
    return h("div", {}, h("section", { class: "hero" }, pic("hero", true),
      h("div", { class: "wrap over" },
        h("h1", {}, "내 전공으로 그 회사까지 가는 길"),
        h("p", {}, "전공과 가고 싶은 기업을 적으면 월별 계획부터 오늘 할 일까지 만들어 준다."),
        cloud ? h("div", { class: "card stack login" }, cloudLogin()) : [h("button", { type: "button", class: "btn main", onclick: signIn, disabled: !booted }, booted ? "Claude 계정으로 로그인" : "계정 확인 중"),
        signErr
          ? h("p", { role: "alert" }, "로그인된 Claude 계정을 찾지 못했다. ", h("a", { href: "https://claude.ai/login" }, "Claude에 로그인"), "한 뒤 이 페이지를 새로 연다.")
          : h("p", { class: "help" }, "비밀번호를 새로 만들지 않는다. 답변은 내 계정이나 지금 쓰는 브라우저에만 저장되어 다른 방문자에게 보이지 않는다.")])),
      h("section", { class: "wrap sample" },
        h("h2", {}, "이런 로드맵이 나온다"), h("p", { class: "muted" }, "예시: 기계공학과 3학년, 자동차 회사 연구개발"),
        route([{ when: "겨울방학", label: "기사 필기와 토익" }, { when: "1학기", label: "설계 프로젝트" }, { when: "여름방학", label: "현장 인턴" }, { when: "2학기", label: "공채 지원" }]),
        h("div", { class: "card", style: "margin-top:var(--space-md)" }, h("h2", {}, "다가오는 일정"), lanes(demo))),
      h("section", { class: "wrap fields stack" }, h("h2", {}, "전공과 자격증별 유튜브 영상"), videos()),
      h("section", { class: "wrap fields" }, h("h2", {}, "전공마다 다른 길을 그린다"),
        h("div", { class: "shots" }, ["port", "care", "build", "code"].map(k => h("figure", {}, pic(k), h("figcaption", {}, CLIPS.find(c => c[0] === k)[1]))))));
  },
  loading: () => h("div", { class: "stack", role: "status" }, h("p", { class: "muted" }, "저장된 로드맵을 불러오는 중"), h("div", { class: "skel" }), h("div", { class: "skel" })),
  failed: () => h("div", { class: "stack" }, head("저장된 내용을 불러오지 못했다", "이미 저장한 로드맵을 덮어쓰지 않도록 여기서 멈췄다. 인터넷 연결을 확인한다."),
    h("div", { class: "row" }, btn("다시 불러오기", async () => { booted = false; render(); await loadAll(); booted = true; render(); }, true))),

  profile() {
    const s = STEPS[step], last = step === STEPS.length - 1;
    const field = f => {
      const id = "f-" + f.k, hid = id + "-help";
      const at = { id, name: f.k, "aria-describedby": hid, "aria-required": f.req ? "true" : null, value: draft[f.k] || "", maxlength: f.long ? 1500 : 120, autocomplete: "off",
        oninput: e => { draft[f.k] = e.target.value; if (f.k === "major") { clearTimeout(clipTimer); clipTimer = setTimeout(showClip, 400); } if (e.target.getAttribute("aria-invalid")) test(f, true); }, onblur: () => { if (draft[f.k]) test(f); } };
      let c;
      if (f.opts) { delete at.maxlength; c = h("select", at, h("option", { value: "" }, "고르기"), f.opts.map(o => h("option", { value: o }, o))); c.value = draft[f.k] || ""; }
      else if (f.long) c = h("textarea", { ...at, placeholder: f.ph });
      else c = h("input", { ...at, type: "text", placeholder: f.ph });
      return h("div", { class: "field" }, h("label", { for: id }, f.label, f.req && h("span", {}, " (꼭 필요)")), c, h("p", { class: "help", id: hid }, f.help || ""),
        f.k === "major" && h("div", { id: "clip", "aria-live": "polite" }, draft.major?.trim() && clip(draft.major)));
    };
    return h("form", { class: "form stack", novalidate: true, onsubmit: submit },
      h("ol", { class: "steps", "aria-label": "진행 단계" }, STEPS.map((x, i) => h("li", { class: i < step ? "done" : null, "aria-current": i === step ? "step" : null }, x.name))),
      head(s.title, step === 0 ? "아는 만큼만 적어도 된다. 적을수록 계획이 나에게 맞는다." : ""),
      s.fields.map(field),
      step === 2 && h("p", { class: "help" }, "주민등록번호, 전화번호, 집 주소는 필요 없으니 쓰지 않는다."),
      last && h("p", { class: "help" }, "답변은 로드맵을 만들 때 Claude에 전달된다. 웹 검색에는 전공, 기업, 하고 싶은 일, 추천한 자격증 이름만 쓴다. 만드는 데 몇 분 걸리고 ", cloud ? "하루에 한 번 만들 수 있다." : "내 Claude 사용량을 쓴다.", map && " 새로 만들면 지금 로드맵과 체크 표시는 바뀐다."),
      h("div", { class: "row" },
        step > 0 && btn("이전", () => { step--; render(true); }),
        h("button", { type: "submit", class: "btn main", disabled: !!job }, last ? (map ? "로드맵 다시 만들기" : "로드맵 만들기") : "다음")),
      profile && h("div", { class: "row" },
        btn("내 정보 모두 지우기", () => $("wipe").showModal()),
        h("dialog", { id: "wipe", class: "modal", "aria-labelledby": "wipe-t" }, h("h2", { id: "wipe-t" }, "모두 지울까요?"),
          h("p", {}, `답변, 로드맵, 체크 표시를 모두 지운다. 되돌릴 수 없다.${cloud ? " 아이디는 남는다. 아이디도 지우려면 운영자에게 말한다." : ""}`),
          h("div", { class: "row" }, btn("그대로 두기", () => $("wipe").close()), btn("모두 지우기", () => { $("wipe").close(); wipe(); })))));
  },

  working: () => h("div", { class: "stack form", role: "status" },
    head("로드맵을 만들고 있다", `${profile.major}에서 ${profile.company}까지. 몇 분 걸리니 이 창을 열어 둔다.`),
    clip(profile.major),
    h("progress", { id: "bar", max: job.rows.length, value: finished(), "aria-label": "만들기 진행" }),
    h("ul", { class: "jobs card" }, job.rows.map(([a, b]) => h("li", {}, h("span", {}, a), h("span", { class: b === "진행 중" ? "run" : "muted" }, b)))),
    h("div", { class: "row" }, btn("그만두기", () => job?.ctl.abort()))),

  empty: () => h("div", { class: "stack form" }, head("아직 로드맵이 없다", jobErr || "답변은 저장되어 있다. 이제 로드맵을 만들면 된다."),
    h("div", { class: "row" }, btn("로드맵 만들기", build, true), btn("답변 고치기", () => go("profile")))),

  home() {
    const up = map.deadlines.filter(d => daysTo(d.date) >= 0), t = map.days.find(d => d.date === today());
    const next = map.days.filter(d => d.date > today());
    return h("div", { class: hideDone ? "stack hide-done" : "stack" },
      banner(clipFor(map.major)[0], h("h1", {}, map.title || `${map.company} 로드맵`), h("p", {}, map.summary),
        up.length > 0 && h("div", { class: "due" }, h("p", { class: "dday" }, dLabel(up[0].date)), h("p", {}, "다음 마감: ", up[0].what, " ", badge(up[0].est)))),
      h("div", { class: "row bar" }, tally(),
        h("label", { class: "switch" }, h("input", { type: "checkbox", role: "switch", checked: hideDone, onchange: e => { hideDone = e.target.checked; e.target.closest(".stack").classList.toggle("hide-done", hideDone); } }), "끝낸 일 숨기기")),
      h("section", { class: "now" },
        h("div", { class: "card" }, h("h2", {}, "오늘 할 일 ", h("span", { class: "date" }, dayName(today()))), t && t.tasks.length ? tasks(t) : none("오늘은 정해진 할 일이 없다.")),
        h("div", { class: "card" }, h("h2", {}, "다가오는 일정"), up.length ? lanes(up.slice(0, 7)) : none("날짜가 확인된 일정이 없다. 체크리스트에서 공고부터 확인한다."),
          up.some(d => d.est) && h("p", { class: "help" }, "추정은 지난 일정으로 짐작한 날짜다. 공고에서 확인한다."))),
      map.stages.length > 0 && h("section", {}, h("h2", { style: "margin-bottom:var(--space-sm)" }, "입사까지 가는 단계"), route(map.stages)),
      h("section", { class: "card" }, h("h2", {}, "앞으로 할 일"),
        next.length ? h("ul", { class: "days" }, next.map(d => h("li", {}, h("span", { class: "date" }, dayName(d.date)), d.tasks.length ? tasks(d) : none("쉰다")))) : none("하루 계획이 끝났다."),
        next.length < 3 && h("div", { class: "row", style: "margin-top:var(--space-md)" }, h("button", { type: "button", class: "btn main", disabled: !!job, onclick: nextDays }, job ? "다음 1주를 만드는 중" : "다음 1주 계획 만들기"), job && btn("그만두기", () => job?.ctl.abort())),
        jobErr && h("p", { role: "alert" }, jobErr)));
  },
  plan() {
    const ys = [...new Set(map.months.map(m => m.ym.slice(0, 4)))], cur = today().slice(0, 7);
    if (!ys.includes(year)) year = ys.includes(cur.slice(0, 4)) ? cur.slice(0, 4) : ys[0];
    return h("div", { class: "stack" }, banner("plan", h("h1", {}, "월별 계획")),
      ys.length > 1 && h("div", { class: "tabs", style: "margin-left:0", role: "group", "aria-label": "연도" }, ys.map(y => h("button", { type: "button", class: "btn", "aria-pressed": String(y === year), style: y === year ? "background:var(--color-accent-soft)" : null, onclick: () => { year = y; render(); } }, y + "년"))),
      map.months.filter(m => m.ym.startsWith(year)).map((m, i, all) => h("details", { class: m.ym === cur ? "card month on" : "card month", open: m.ym === cur || m === all.find(x => x.ym > cur) },
        h("summary", {}, h("span", { class: "date" }, +m.ym.slice(5) + "월", m.ym === cur && " 지금"), h("h2", {}, m.title)), h("ul", {}, m.items.map(x => h("li", {}, x))))));
  },
  rest: () => h("div", { class: "stack form" }, head("아직 만들지 않은 부분이다", "공부법, 자격증, 지원처, 자소서를 한 번에 만든다. 일정은 그대로 둔다."),
    h("div", { class: "row" }, h("button", { type: "button", class: "btn main", disabled: !!job, onclick: restOfGuide }, job ? "만드는 중" : "이어서 만들기"), job && btn("그만두기", () => job?.ctl.abort())),
    jobErr && h("p", { role: "alert" }, jobErr)),
  study: () => h("div", { class: "stack" }, banner("study", h("h1", {}, "공부법")),
    map.exam.length > 0 && h("section", { class: "card" }, h("h2", {}, "평가 과목"), h("dl", {}, map.exam.flatMap(e => [h("dt", {}, e.name), h("dd", {}, e.note)]))),
    map.study.length ? h("div", { class: "two" }, map.study.map(s => h("section", { class: "card" }, h("h2", {}, s.title), h("ul", {}, s.items.map(x => h("li", {}, x)))))) : none("정리된 공부법이 없다.")),
  cert: () => h("div", { class: "stack" }, banner("library", h("h1", {}, "자격증"), h("p", {}, "필요한 순서대로 적었다.")),
    map.certs.length ? h("div", { class: "card" }, h("table", {}, h("thead", {}, h("tr", {}, ["이름", "이유", "시기"].map(x => h("th", { scope: "col" }, x)))), h("tbody", {}, map.certs.map(c => h("tr", {}, h("td", {}, c.name), h("td", {}, c.why), h("td", {}, c.when)))))) : none("꼭 필요한 자격증을 찾지 못했다.")),
  orgs: () => h("div", { class: "stack" }, banner("orgs", h("h1", {}, "지원처"), h("p", {}, "공고는 해마다 바뀐다. 지원 전에 원문을 확인한다.")),
    h("div", { class: "two" }, map.orgs.map(o => h("section", { class: "card" }, h("h2", {}, o.name), h("p", {}, o.fit),
      h("dl", {}, [["전형", o.process], ["시기", o.season], ["확인", o.check]].filter(x => x[1]).flatMap(([a, b]) => [h("dt", {}, a), h("dd", {}, b)]))))),
    h("section", {}, h("h2", {}, "찾아본 자료"), map.sources.length ? h("ul", {}, map.sources.map(s => h("li", {}, h("a", { href: s.url, target: "_blank", rel: "noopener" }, s.title)))) : none("웹에서 확인한 자료 없이 만들었다. 시기와 전형은 공고에서 꼭 확인한다."))),
  video: () => h("div", { class: "stack" }, banner("study", h("h1", {}, "영상"), h("p", {}, "전공, 하고 싶은 일, 자격증에 맞는 유튜브 영상을 모았다.")), foundVideos(), h("h2", {}, "미리 골라 둔 영상"), videos(myVideos())),
  essay: () => h("div", { class: "stack" }, banner("essay", h("h1", {}, "자소서")),
    map.essays.length ? map.essays.map(e => h("section", { class: "card" }, h("h2", {}, e.q), h("p", {}, e.use), h("ul", { style: "margin-top:var(--space-xs)" }, e.how.map(x => h("li", {}, x))))) : none("정리된 질문이 없다.")),
  check: () => h("div", { class: "stack" }, head("체크리스트", "직접 확인하고 준비할 것들이다."),
    map.checks.length ? h("ul", { class: "checks card" }, map.checks.map((c, i) => h("li", {}, check("k:" + i, c.what, c.when)))) : none("확인할 것이 없다.")),
};
const TABS = [["home", "홈"], ["plan", "월별 계획"], ["study", "공부법"], ["cert", "자격증"], ["video", "영상"], ["orgs", "지원처"], ["essay", "자소서"], ["check", "체크리스트"], ["profile", "내 정보"]];

// ---------- form actions ----------
function test(f, typing) {
  let v = (draft[f.k] || "").trim();
  const e = $("f-" + f.k), t = $("f-" + f.k + "-help"), ym = f.month && /^(\d{4})\D*(0?[1-9]|1[0-2])\D*$/.exec(v);
  if (ym && !typing) e.value = draft[f.k] = v = `${ym[1]}-${ym[2].padStart(2, "0")}`;   // 2029년 2월, 2029.2 and 202902 all count
  const bad = f.req && !v ? `${f.label}: 비어 있다. ${f.opts ? "하나를 고른다." : "적어야 로드맵을 만들 수 있다."}` : f.month && v && !ym ? "2029년 2월처럼 연도와 달을 적는다." : "";
  if (bad) e.setAttribute("aria-invalid", "true"); else e.removeAttribute("aria-invalid");
  t.textContent = bad || f.help || ""; t.classList.toggle("bad", !!bad);
  return !bad;
}
function submit(e) {
  e.preventDefault();
  const bad = STEPS[step].fields.filter(f => !test(f));
  if (bad.length) return $("f-" + bad[0].k).focus();
  if (step < STEPS.length - 1) { step++; return render(true); }
  profile = Object.fromEntries(FIELDS.map(f => [f.k, (draft[f.k] || "").trim()]));
  step = 0;
  save("profile", profile);
  build();
}
async function wipe() {
  job?.ctl.abort();
  try {
    await Promise.all(Object.values(queue));
    if (cloud) { await sample.run("leave", {}); await cloud.signOut(); uid = null; }
    else if (!localOnly) await Promise.all(["profile", "roadmap", "checks"].map(k => ref(k).delete()));
    for (const k of ["profile", "roadmap", "checks", "facts"]) try { localStorage.removeItem(lkey(k)); } catch {}
  } catch { return say("지우지 못했다. 인터넷 연결을 확인하고 다시 시도한다."); }
  profile = map = null; done = {}; draft = {}; step = 0; signed = false; say("");
  go("home");
}

// ---------- signing in with the ID and password the owner handed out (own site only) ----------
const login = { id: "", agree: false, busy: false, msg: "" };
async function cloudSignIn(e) {
  e.preventDefault();
  const password = $("password").value;
  login.id = $("login-id").value.trim();
  login.msg = !login.id || !password ? "아이디와 비밀번호를 모두 적는다." : !login.agree ? "개인정보 수집과 이용에 동의해야 시작할 수 있다." : "";
  if (login.msg) { render(); $("password").value = password; return $(!login.id ? "login-id" : !password ? "password" : "agree").focus(); }
  login.busy = true; render();
  try { await cloud.signIn(login.id, password); await connect(); } catch (x) { login.msg = x?.text || "연결하지 못했다. 잠시 뒤에 다시 시도한다."; }
  login.busy = false; render();
}
function cloudLogin() {
  if (cloud.problem && booted) return h("p", { role: "alert" }, cloud.problem);
  const field = (id, label, attrs) => h("div", { class: "field" }, h("label", { for: id }, label), h("input", { id, name: id, maxlength: 200, ...attrs }));
  return h("form", { class: "stack login", novalidate: true, onsubmit: cloudSignIn },
    field("login-id", "아이디", { value: login.id, autocomplete: "username", autocapitalize: "none", spellcheck: "false" }),
    field("password", "비밀번호", { type: "password", autocomplete: "current-password" }),
    h("label", { class: "check" }, h("input", { id: "agree", type: "checkbox", checked: login.agree, onchange: e => { login.agree = e.target.checked; } }),
      h("span", {}, "만 14세 이상이고 ", h("a", { href: "privacy.html", target: "_blank", rel: "noopener" }, "개인정보 수집과 이용, 국외 이전"), "에 동의한다.")),
    h("div", { class: "row" }, h("button", { type: "submit", class: "btn main", disabled: login.busy || !booted }, "로그인")),
    login.msg && h("p", { role: "alert" }, login.msg),
    h("p", { class: "help" }, "아이디와 비밀번호는 사이트 운영자에게 받는다."));
}

// ---------- signing in and moving around ----------
let signed = false;
async function signIn() {
  booted = false; render();
  await ready;
  booted = true;
  signErr = !uid || !db;
  signed = !signErr;
  if (signed && !profile) step = 0;
  render(true);
}
function openMenu(on) { $("tabs").classList.toggle("open", on); $("menu").setAttribute("aria-expanded", on); }
$("menu").onclick = () => openMenu(!$("tabs").classList.contains("open"));
$("tabs").onclick = e => { if (e.target.closest("[aria-current]")) openMenu(false); };   // the current screen: no hashchange follows
addEventListener("keydown", e => { if (e.key === "Escape" && $("tabs").classList.contains("open")) { openMenu(false); $("menu").focus(); } });
const view = () => { const v = location.hash.slice(1); return TABS.some(t => t[0] === v) ? v : "home"; };
function go(v) { if (view() === v) render(true); else location.hash = v; }
function render(moved) {
  const inside = signed || !!profile;
  let v = !booted && inside ? "loading" : loadErr && uid ? "failed" : !inside ? "start" : !profile ? "profile" : view();
  if (v !== "profile" && v !== "start" && v !== "loading" && v !== "failed") {
    if (job && !job.more) v = "working"; else if (!map) v = "empty";
  }
  app.className = v === "start" ? "" : "wrap";   // the opening photograph runs edge to edge
  const tabs = $("tabs");
  tabs.hidden = !map || v === "failed" || v === "loading" || v === "start";
  $("menu").hidden = tabs.hidden;
  if (moved) openMenu(false);
  tabs.replaceChildren(...TABS.map(([k, t]) => h("a", { href: "#" + k, "aria-current": k === v ? "page" : null }, t)));
  app.replaceChildren(V[!map?.orgs && ["study", "cert", "orgs", "essay"].includes(v) ? "rest" : v]());
  if (moved) { scrollTo(0, 0); app.focus({ preventScroll: true }); }
}
addEventListener("hashchange", () => { step = 0; render(true); });

// ---------- start ----------
async function connect() {
  const use = n => window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
  use("sample").then(s => { sample = s; });
  const [u, d] = await Promise.all([use("user"), use("db")]);
  db = d; uid = u && d ? await u.id().catch(() => null) : null;
  if (uid && db) await loadAll();
  if (cloud) { signed = !!uid; cloud.footer(signed); }
}
async function boot(kept) {
  if (kept?.draft) { draft = kept.draft; step = kept.step || 0; signed = !!kept.signed; }
  render();
  ready = connect();
  await ready;
  booted = true;
  render();
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ draft, step, signed }));
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
}
