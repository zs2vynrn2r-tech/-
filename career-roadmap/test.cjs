// Run: node test.cjs [screenshot folder]. Drives the whole site in Chromium with a stand-in for window.claude.
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), assert = require("assert");
require("./videos.js");
const shots = process.argv[2];
const type = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mp4": "video/mp4", ".jpg": "image/jpeg" };
const srv = http.createServer((q, r) => {
  const f = path.join(__dirname, q.url === "/" ? "index.html" : path.normalize(q.url.split("?")[0]));
  fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { "content-type": type[path.extname(f)] || "text/plain" }); r.end(b); });
});
function fake(mode) {
  const store = JSON.parse(sessionStorage.db || "{}"), prompts = window.prompts = [];
  const d = n => { const x = new Date(); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, 0)}-${String(x.getDate()).padStart(2, 0)}`; };
  const doc = p => ({
    get: async () => { if (mode === "offline") throw { code: "unavailable" }; return { exists: p in store, data: () => store[p], metadata: { fromCache: false } }; },
    set: async v => { if (mode === "readonly") throw { code: "invalid_argument" }; store[p] = v; sessionStorage.db = JSON.stringify(store); },
    delete: async () => { delete store[p]; sessionStorage.db = JSON.stringify(store); } });
  const days = from => Array.from({ length: 14 }, (_, i) => ({ date: d(from + i), tasks: i % 7 === 6 ? [] : [{ t: "ADsP 1과목 1시간", how: ["40분 정독하며 키워드를 적는다", "20분 책을 덮고 말해 본다"] }, { t: "경제 기사 1개 읽기", how: [] }] }));
  const sample = async (q, o) => {
    prompts.push({ q, web: !!o.webSearch, videos: true });
    if (sessionStorage.stopAt && q.includes(sessionStorage.stopAt)) throw { code: "rate_limited" };
    return { truncated: false, sources: [{ url: "https://m.youtube.com/watch?app=desktop&v=abcdefghij1", title: "x" }],
      text: "찾았다. " + JSON.stringify({ words: ["선박금융 하는 일"], videos: [{ url: "https://www.youtube.com/watch?v=abcdefghij1", title: "선박금융 직무 이야기 <img src=x onerror=window.hacked=1>", ch: "채널", topic: "하는 일", about: "하루 일과를 말한다.", why: "직무를 알 수 있다." }, { url: "https://youtu.be/zzzzzzzzzzz", title: "주소를 지어낸 영상", ch: "채널" }] }) };
  };
  sample.limits = async () => ({ webSearch: true });
  sample.json = async (q, o) => {
    prompts.push({ q, web: !!o.webSearch });
    await new Promise(r => setTimeout(r, 300));
    if (mode === "ratelimit" || (sessionStorage.stopAt && q.includes(sessionStorage.stopAt))) throw { code: "rate_limited" };
    if (o.webSearch) return { facts: [{ org: "한국해양진흥공사", text: "하반기 공채가 9월에 열렸다", title: "채용 공고 <img src=x onerror=window.hacked=1>", url: "https://example.com/a" }, { org: "나쁜 링크", text: "x", title: "x", url: "javascript:alert(1)" }] };
    if (q.includes('"months"')) return { title: "해진공 합격 로드맵", summary: "경제 전공 필기를 먼저 끝내고, 해운 경험을 자소서에 쌓는다.",
      stages: [["2027년 겨울", "ADsP와 한능검"], ["2027년 상반기", "미시경제 1회독"], ["2028년", "인턴과 토익"], ["2029년 하반기", "공채 지원"]].map(([when, label]) => ({ when, label })),
      months: [0, 1, 2, 3, 12].map(i => { const x = new Date(); x.setDate(1); x.setMonth(x.getMonth() + i); return { ym: `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, 0)}`, title: "자격증 시험 준비", items: ["기출 5회 풀기", "수강신청 과목 정하기"] }; }),
      days: days(0), deadlines: [{ date: d(20), what: "한능검 접수", est: false }, { date: d(66), what: "ADsP 시험", est: true }, { date: "2027-13-99", what: "없는 날짜" }], checks: [{ when: "이번 주", what: "공고에서 필기 과목 확인" }] };
    if (q.includes('"exam"')) return { exam: [{ name: "경제", note: "미시, 거시, 국제경제를 객관식으로 푼다" }], study: [{ title: "기본 강의", items: ["미시부터 듣는다"] }, { title: "기출", items: ["시간을 재고 푼다"] }],
      certs: [{ name: "ADsP", why: "데이터 분석 기초를 보여 준다", when: "2027년 2월" }, { name: "한능검", why: "여러 기관의 가점이다", when: "2027년 2월" }],
      orgs: [{ name: "한국해양진흥공사", fit: "무역과 해운금융이 이어진다", process: "서류, 필기, 면접", season: "2026년에는 3월과 9월", check: "직렬별 필기 과목" }, { name: "부산은행", fit: "지역 은행이다", process: "서류, 필기, 면접", season: "공고에서 확인", check: "지역인재 전형" }], essays: [{ q: "협업을 이끈 경험은?", use: "무역 발표 대회 대상", how: ["맡은 일을 먼저 쓴다"] }] };
    return { days: days(14) };
  };
  if (mode === "nologin") window.claude = { use: async () => null };
  else window.claude = { use: async n => ({ sample, user: { id: async () => "u1" }, db: { doc } })[n] || null };
}
(async () => {
  await new Promise(r => srv.listen(0, r));
  const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch(), errs = [];
  const open = async (mode, w = 1280, hgt = 800) => {
    const c = await b.newContext({ viewport: { width: w, height: hgt } }), p = await c.newPage();
    p.on("pageerror", e => errs.push(`${mode}: ${e.message}`));
    await p.route(/googleapis|gstatic/, r => r.abort());
    await p.addInitScript(fake, mode); await p.goto(url); return p;
  };
  const pics = p => p.waitForFunction(() => [...document.querySelectorAll(".pic img")].every(i => { i.loading = "eager"; return i.complete && i.naturalWidth > 0; }), null, { timeout: 5000 });
  const snap = async (p, n) => { await pics(p); return shots && p.screenshot({ path: path.join(shots, n + ".png"), fullPage: true }); };
  const fits = async (p, n) => assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways scroll: " + n);
  const tab = async (p, t) => { if (await p.isVisible("#menu")) await p.click("#menu"); await p.click(`#tabs a[href="#${t}"]`); await p.waitForSelector("#tabs:not(.open)", { state: "attached" }); };
  const next = p => p.click("button[type=submit]");
  const fill = async p => {
    await p.click("text=Claude 계정으로 로그인");
    await next(p); assert.equal(await p.getAttribute("#f-major", "aria-invalid"), "true");
    await p.fill("#f-major", "무역학부"); await p.waitForSelector('[data-clip="port"] video');
    await p.fill("#f-company", "한국해양진흥공사"); await snap(p, "form-" + p.viewportSize().width); await fits(p, "form");
    await next(p); await p.selectOption("#f-status", "1학년"); await p.fill("#f-region", "비밀동네");
    await p.fill("#f-grad", "내년"); await next(p); assert.equal(await p.getAttribute("#f-grad", "aria-invalid"), "true");
    await p.locator("#f-grad").selectText(); await p.locator("#f-grad").pressSequentially("2029년 12월"); await p.press("#f-grad", "Tab"); assert.equal(await p.inputValue("#f-grad"), "2029-12", "no rewriting while typing");
    for (const x of ["2029.2", "202902", "2029-2", "2029년 2월"]) { await p.fill("#f-grad", x); await p.press("#f-grad", "Tab"); assert.equal(await p.inputValue("#f-grad"), "2029-02", x); }
    await snap(p, "dates-" + p.viewportSize().width); await next(p);
    await p.fill("#f-exp", "무역 발표 대회 대상"); await next(p);
  };
  for (const w of [1280, 375]) {
    const p = await open("ok", w, w === 375 ? 812 : 800);
    await p.waitForSelector("text=Claude 계정으로 로그인"); await snap(p, "start-" + w); await fits(p, "start");
    await fill(p); await p.waitForSelector(".jobs"); await snap(p, "working-" + w);
    await p.waitForSelector(".dday"); await snap(p, "home-" + w); await fits(p, "home");
    const web = (await p.evaluate(() => window.prompts)).filter(x => x.web);
    assert(web.length === 2 && web[1].q.includes("ADsP, 한능검") && !web[1].q.includes("비밀동네") && !web[1].q.includes("대회") && !web[0].q.includes("비밀동네") && !web[0].q.includes("대회"), "private answers must stay out of the web search prompt");
    await p.click(".check >> nth=0"); await p.waitForSelector("text=/하루 할 일 \\d+개 중 1개/"); assert.equal(await p.locator("#tally progress").evaluate(e => e.value), 1);
    await p.click(".switch"); assert(!await p.isVisible(".tasks .check >> nth=0")); await p.click(".switch"); assert(await p.isVisible(".tasks .check >> nth=0"));
    assert.deepEqual(await p.locator(".lanes .badge").allTextContents(), ["확정", "추정"]);
    await p.waitForTimeout(50); await p.reload(); await p.waitForSelector(".dday");
    assert(await p.isChecked(".check input >> nth=0"), "a check survives a reload");
    for (const t of ["plan", "study", "cert", "video", "orgs", "essay", "check", "profile"]) { await tab(p, t); await p.waitForSelector(`#tabs a[href="#${t}"][aria-current]`, { state: "attached" }); await snap(p, `${t}-${w}`); await fits(p, t); }
    await tab(p, "video"); await p.waitForSelector("text=물류관리사 하나면");
    assert.deepEqual(await p.locator('optgroup[label="내 로드맵"] option').allTextContents(), ["무역, 물류, 해운", "ADsP", "한국사능력검정"]);
    await p.selectOption("#topic", "sqld"); await p.waitForSelector("text=아직 요약하지 않은"); assert.equal(await p.locator(".field.pick + .films article").count(), 1);
    assert.deepEqual(await p.locator(".found article a").evaluateAll(a => a.map(x => x.getAttribute("href").split("=")[0])), ["https://www.youtube.com/watch?v", "https://www.youtube.com/results?search_query"], "only an address from the search is linked");
    await tab(p, "orgs"); await p.waitForSelector('#tabs a[href="#orgs"][aria-current]', { state: "attached" });
    assert.equal(await p.locator("main a").count(), 1); assert(!await p.evaluate(() => window.hacked), "markup in results must stay text");
    await tab(p, "profile"); await p.waitForSelector("#f-major"); assert.equal(await p.inputValue("#f-major"), "무역학부");
    await p.click("text=내 정보 모두 지우기"); await snap(p, "modal-" + w); await p.keyboard.press("Escape"); assert(!await p.isVisible("#wipe")); assert(await p.inputValue("#f-major"));
    await p.click("text=내 정보 모두 지우기"); await p.click("text=/^모두 지우기$/"); await p.waitForSelector("text=Claude 계정으로 로그인");
    assert.equal(await p.evaluate(() => sessionStorage.db), "{}");
  }
  let p = await open("nologin"); await p.click("text=Claude 계정으로 로그인"); await p.waitForSelector('a[href="https://claude.ai/login"]');
  p = await open("offline"); await p.waitForSelector("text=불러오지 못했다"); await snap(p, "offline");
  p = await open("ratelimit"); await fill(p); await p.waitForSelector("text=사용 한도"); await snap(p, "ratelimit");
  p = await open("readonly"); await fill(p); await p.waitForSelector(".dday"); assert(await p.isVisible("text=브라우저에만 저장")); await p.reload(); await p.waitForSelector(".dday");
  // a usage limit half way: what is finished stays, and the next try starts after it
  p = await open("ok"); await p.evaluate(() => { sessionStorage.stopAt = '"months"'; }); await fill(p); await p.waitForSelector("text=아직 로드맵이 없다"); await p.waitForSelector("text=사용 한도");
  await p.evaluate(() => { sessionStorage.stopAt = '"exam"'; }); await p.reload(); await p.click("text=로드맵 만들기"); await p.waitForSelector(".dday"); await p.waitForSelector("text=일정까지 만들었다"); await snap(p, "half");
  assert.equal((await p.evaluate(() => window.prompts)).filter(x => x.web).length, 0, "the search is not repeated");
  await p.reload(); await p.waitForSelector(".dday"); await tab(p, "cert"); await p.click("text=이어서 만들기"); await p.waitForSelector("text=사용 한도"); await snap(p, "rest");
  await p.evaluate(() => { sessionStorage.stopAt = ""; }); await p.click("text=이어서 만들기"); await p.waitForSelector("td >> text=ADsP");
  assert.equal((await p.evaluate(() => window.prompts)).filter(x => x.web || x.q.includes('"months"')).length, 0, "only the missing part is made");
  assert.equal(await p.evaluate(() => Object.keys(localStorage).length), 0);
  // a career outside every list, and a limit while looking for videos
  await tab(p, "video"); await p.evaluate(() => { sessionStorage.stopAt = "유튜브"; }); await p.click("text=내 진로에 맞는 영상 찾기"); await p.waitForSelector(".found [role=alert] >> text=사용 한도"); await snap(p, "video-none");
  await p.evaluate(() => { sessionStorage.stopAt = ""; for (const k of ["db"]) sessionStorage[k] = sessionStorage[k].replaceAll("무역학부", "장례지도과"); }); await p.reload(); await p.waitForSelector(".found");
  assert.equal(await p.locator('optgroup[label="내 로드맵"] option', { hasText: "인문" }).count(), 0, "an unknown major is not filed under another field");
  await p.click("text=내 진로에 맞는 영상 찾기"); await p.waitForSelector("text=선박금융 직무 이야기"); assert((await p.evaluate(() => window.prompts.at(-1).q)).includes("전공: 장례지도과"));
  for (const [k, n, , vs] of VIDEOS) for (const v of vs) {
    const [m, s] = v.len.split(":").map(Number); assert(n && /^[\w-]{11}$/.test(v.id) && v.title && v.ch, k);
    if (v.points) assert(v.who && v.points.every(([t, x], i, a) => t < m * 60 + s && x && (!i || t > a[i - 1][0])), "summary: " + v.id);
  }
  // majors to clips, and a photograph for every field
  for (const f of fs.readdirSync(path.join(__dirname, "video")).filter(f => f.endsWith(".mp4"))) assert(fs.existsSync(path.join(__dirname, "img", f.replace("mp4", "jpg"))), "photograph: " + f);
  p = await open("ok"); await p.click("text=Claude 계정으로 로그인");
  for (const [m, c] of [["조선해양공학과", "robot"], ["화학공학과", "lab"], ["전자공학과", "chip"], ["컴퓨터공학과", "code"], ["경영학과", "office"], ["간호학과", "care"], ["건축학과", "build"], ["시각디자인", "design"], ["국어국문학과", "library"], ["물리치료학과", "care"], ["체육학과", "library"]]) {
    await p.fill("#f-major", m); await p.waitForTimeout(450); assert.equal(await p.getAttribute("#clip figure", "data-clip"), c, m);
    await p.waitForFunction(() => { const v = document.querySelector("#clip video"); return v.error || v.readyState >= 1; }); assert(!await p.evaluate(() => document.querySelector("#clip video").error?.code === 2) && fs.existsSync(path.join(__dirname, "video", c + ".mp4")), "clip file: " + c);
  }
  assert.deepEqual(errs, []); await b.close(); srv.close(); console.log("ok");
})().catch(e => { console.error(e); process.exit(1); });
