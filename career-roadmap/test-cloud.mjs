// Run: node test-cloud.mjs [screenshot folder]. The own-site version end to end: real page, real server code and real
// database rules (PGlite). Only Supabase's web layer and Claude's answers are stand-ins.
import assert from "node:assert";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { PGlite } from "@electric-sql/pglite";
const { chromium } = createRequire(import.meta.url)("playwright");
const here = import.meta.dirname, shots = process.argv[2];

const pg = new PGlite();
await pg.exec(`create role anon; create role authenticated; create role service_role bypassrls; create schema auth;
create table auth.users (id uuid primary key default gen_random_uuid(), email text unique);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.sub', true), '')::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role; grant execute on function auth.uid to public;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;`);
await pg.exec(fs.readFileSync(path.join(here, "supabase/schema.sql"), "utf8"));
const as = (role, sub, sql, args = []) => pg.transaction(async t => {
  await t.query("select set_config('request.sub', $1, true)", [sub || ""]); await t.exec(`set local role ${role}`);
  return (await t.query(sql, args)).rows;
});

const b64 = x => Buffer.from(JSON.stringify(x)).toString("base64url");
const tokenFor = u => `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: u.id, email: u.email, exp: Math.floor(Date.now() / 1000) + 3600, role: "authenticated" })}.c2ln`;
const userOf = async tok => { try { const id = JSON.parse(Buffer.from(tok.split(".")[1], "base64url")).sub; return (await pg.query("select id, email from auth.users where id = $1", [id])).rows[0]; } catch { return null; } };

const asked = []; let broken = false;
const day = n => { const d = new Date(Date.now() + 9 * 36e5 + n * 864e5); return d.toISOString().slice(0, 10); };
const days = from => Array.from({ length: 14 }, (_, i) => ({ date: day(from + i), tasks: [{ t: "ADsP 1과목 1시간", how: ["40분 정독한다"] }] }));
function answer(q) {
  if (q.includes("유튜브")) return { words: ["선박금융"], videos: [{ url: "https://www.youtube.com/watch?v=abcdefghij1", title: "직무 이야기", ch: "가" }, { url: "https://youtu.be/zzzzzzzzzzz", title: "지어낸 주소", ch: "나" }] };
  if (q.includes('"facts"')) return { facts: [{ org: "한국해양진흥공사", text: "2026년 9월에 접수했다", title: "공고", url: "https://example.com/a" }] };
  if (q.includes('"months"')) return { title: "합격 로드맵", summary: "필기를 먼저 끝낸다.", stages: [{ when: "겨울", label: "ADsP" }], months: [{ ym: day(0).slice(0, 7), title: "시험", items: ["기출"] }], days: days(0), deadlines: [{ date: day(20), what: "한능검 접수", est: false }], checks: [] };
  if (q.includes('"exam"')) return { exam: [], study: [], certs: [], essays: [], orgs: [{ name: "한국해양진흥공사", fit: "맞다" }] };
  return { days: days(14) };
}
const readBody = async q => { let s = ""; for await (const c of q) s += c; return s; };
const csp = JSON.parse(fs.readFileSync(path.join(here, "vercel.json"))).headers[0].headers;
const type = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mp4": "video/mp4", ".jpg": "image/jpeg" };
let api;
const srv = http.createServer(async (q, r) => {
  const u = new URL(q.url, "http://x"), body = q.method === "GET" ? "" : await readBody(q), J = () => JSON.parse(body || "{}");
  const send = (s, x) => { r.writeHead(s, { "content-type": "application/json" }); r.end(x === undefined ? "" : JSON.stringify(x)); };
  const tok = (q.headers.authorization || "").replace("Bearer ", "");
  const secret = q.headers.apikey === "sb_secret_test";
  try {
    if (u.pathname.startsWith("/api/")) {
      const fn = api[u.pathname.slice(5)][q.method];
      const res = await fn(new Request("http://x" + q.url, { method: q.method, headers: q.headers, body: body || undefined }));
      return send(res.status, await res.json());
    }
    if (u.pathname === "/v1/messages") {
      const m = J(), prompt = m.messages[0].content; asked.push({ prompt, tools: m.tools });
      if (broken) return send(400, { type: "error", error: { type: "invalid_request_error", message: "x" } });
      await new Promise(ok => setTimeout(ok, 200));
      r.writeHead(200, { "content-type": "text/event-stream" });
      const ev = (t, x) => r.write(`event: ${t}\ndata: ${JSON.stringify({ type: t, ...x })}\n\n`);
      ev("message_start", { message: { id: "m", type: "message", role: "assistant", model: m.model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } });
      ev("content_block_start", { index: 0, content_block: { type: "web_search_tool_result", tool_use_id: "s", content: [{ type: "web_search_result", url: "https://www.youtube.com/watch?v=abcdefghij1", title: "x", encrypted_content: "x" }] } }); ev("content_block_stop", { index: 0 });
      ev("content_block_start", { index: 1, content_block: { type: "text", text: "" } });
      ev("content_block_delta", { index: 1, delta: { type: "text_delta", text: "찾은 결과다.\n" + JSON.stringify(answer(prompt)) } });
      ev("content_block_stop", { index: 1 }); ev("message_delta", { delta: { stop_reason: "end_turn", stop_sequence: null }, usage: { output_tokens: 9 } }); ev("message_stop", {});
      return r.end();
    }
    if (u.pathname === "/auth/v1/token") {
      const { email, password } = J(), user = (await pg.query("select id, email from auth.users where email = $1", [email])).rows[0];
      if (!user || password !== "pw-123456") return send(400, { code: 400, error_code: "invalid_credentials", msg: "x" });
      return send(200, { access_token: tokenFor(user), refresh_token: "r", token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: { ...user, aud: "authenticated", app_metadata: {}, user_metadata: {}, created_at: "" } });
    }
    if (u.pathname === "/auth/v1/logout") return send(204);
    if (u.pathname === "/auth/v1/user") { const x = await userOf(tok); return x ? send(200, x) : send(403, { msg: "bad" }); }
    if (u.pathname.startsWith("/rest/v1/")) {
      const role = secret ? "service_role" : tok.split(".").length === 3 ? "authenticated" : "anon", sub = (await userOf(tok))?.id, t = u.pathname.slice(9);
      if (t === "rpc/take_run") { const a = J(); return send(200, (await as(role, sub, "select public.take_run($1,$2,$3,$4) x", [a.p_who, a.p_kind, a.p_input, a.p_total]))[0].x); }
      assert(["docs", "runs"].includes(t));
      const eq = [...u.searchParams].filter(([, v]) => v.startsWith("eq.")), at = n => eq.map(([k], i) => `${k} = $${i + 1 + n}`).join(" and "), vals = eq.map(([, v]) => v.slice(3));
      if (q.method === "GET") return send(200, await as(role, sub, `select ${u.searchParams.get("select")} from public.${t} where ${at(0)}`, vals));
      if (q.method === "DELETE") { await as(role, sub, `delete from public.${t} where ${at(0)}`, vals); return send(204); }
      const a = J(), ks = Object.keys(a), vs = ks.map(k => a[k] && typeof a[k] === "object" ? JSON.stringify(a[k]) : a[k]);
      if (q.method === "PATCH") await as(role, sub, `update public.${t} set ${ks.map((k, i) => `${k} = $${i + 1}`)} where ${at(ks.length)}`, [...vs, ...vals]);
      else await as(role, sub, `insert into public.${t} (${ks}) values (${ks.map((_, i) => "$" + (i + 1))}) on conflict (${u.searchParams.get("on_conflict")}) do ${/ignore/.test(q.headers.prefer) ? "nothing" : "update set body = excluded.body"}`, vs);
      return send(201);
    }
    const f = path.join(here, u.pathname === "/" ? "index.html" : path.normalize(u.pathname));
    if (!fs.existsSync(f)) return send(404, {});
    r.writeHead(200, { "content-type": type[path.extname(f)] || "text/plain", ...Object.fromEntries(csp.map(x => [x.key, x.value])) }); r.end(fs.readFileSync(f));
  } catch (e) { send(e.code === "42501" ? 403 : 500, { code: e.code, message: e.message }); }
});
await new Promise(ok => srv.listen(0, ok));
const url = `http://localhost:${srv.address().port}/`;
const env = { SUPABASE_URL: url.slice(0, -1), SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", SUPABASE_SECRET_KEY: "sb_secret_test", ANTHROPIC_API_KEY: "sk-test", ANTHROPIC_BASE_URL: url.slice(0, -1), OPERATOR_NAME: "운영자", OPERATOR_EMAIL: "help@example.com" };
api = { config: await import("./api/config.js"), generate: await import("./api/generate.js") };
assert.equal(api.config.GET().status, 503, "no start before the settings are complete");
Object.assign(process.env, env);
console.log = () => {}; 

const b = await chromium.launch(), errs = [];
const open = async (w = 1280) => {
  const p = await (await b.newContext({ viewport: { width: w, height: 800 } })).newPage();
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (/Content Security|integrity/.test(m.text())) errs.push(m.text()); });
  await p.route(/googleapis|gstatic/, x => x.abort());
  await p.route(/jsdelivr/, x => x.fulfill({ path: path.join(here, "node_modules/@supabase/supabase-js/dist/umd/supabase.js"), contentType: "text/javascript", headers: { "access-control-allow-origin": "*" } }));
  await p.goto(url); return p;
};
const snap = (p, n) => shots && p.screenshot({ path: path.join(shots, n + ".png"), fullPage: true });
const signIn = async (p, id) => {
  await p.check("#agree"); await p.fill("#login-id", id); await p.fill("#password", "pw-123456"); await p.click("button[type=submit]");
};
const fill = async (p, major) => {
  await p.fill("#f-major", major); await p.fill("#f-company", "한국해양진흥공사"); await p.click("button[type=submit]");
  await p.selectOption("#f-status", "1학년"); await p.fill("#f-region", "비밀동네"); await p.click("button[type=submit]"); await p.click("button[type=submit]");
  await p.selectOption("#f-hours", "10~20시간"); await p.click("button[type=submit]");
};
const call = (p, body) => p.evaluate(async x => { const k = Object.keys(localStorage).find(y => /auth-token$/.test(y)); const r = await fetch("/api/generate", { method: "POST", headers: { authorization: "Bearer " + JSON.parse(localStorage[k]).access_token }, body: JSON.stringify(x) }); return [r.status, await r.json()]; }, body);

await pg.query("insert into auth.users (email) values ('a@user.example.com'), ('b@user.example.com')");   // the owner makes these
let p = await open(375);
await p.click("button[type=submit]"); await p.waitForSelector("text=모두 적는다"); await p.fill("#login-id", "a"); await p.fill("#password", "wrong"); await p.click("button[type=submit]"); await p.waitForSelector("text=동의해야 시작할 수 있다"); await snap(p, "cloud-start-375");
await p.check("#agree"); await p.fill("#password", "wrong"); await p.click("button[type=submit]"); await p.waitForSelector("text=아이디나 비밀번호가 맞지 않다");
await p.fill("#password", "pw-123456"); await p.click("button[type=submit]"); await p.waitForSelector("#f-major");
broken = true; await fill(p, "무역학부"); await p.waitForSelector("text=아직 로드맵이 없다"); broken = false;
await p.click("text=로드맵 만들기"); await p.waitForSelector(".dday"); await snap(p, "cloud-home-375");
assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
const web = asked.filter(x => x.tools);
assert(web.length === 3 && web[2].prompt.includes("유튜브") && web.every(x => !x.prompt.includes("비밀동네")), "private answers stay out of the search prompt");
assert(asked.at(-2).prompt.includes("2026년 9월에 접수했다"), "the server hands its own search results on");
await p.click("#menu"); await p.click('#tabs a[href="#video"]'); await p.waitForSelector(".found article"); await snap(p, "cloud-video-375");
assert.deepEqual(await p.locator(".found article a").evaluateAll(x => x.map(y => y.getAttribute("href").split("=")[0])), ["https://www.youtube.com/watch?v", "https://www.youtube.com/results?search_query"]);
await p.click("#menu"); await p.click('#tabs a[href="#home"]'); await p.click(".check >> nth=0"); await p.waitForTimeout(200); await p.reload(); await p.waitForSelector(".dday"); assert(await p.isChecked(".check input >> nth=0"));

const good = { kind: "plan", p: { major: "무역학부", company: "가", status: "1학년", hours: "5시간 이하" } }, n = asked.length;
assert.deepEqual(await call(p, good), [429, { code: "limit" }], "one roadmap a day");
assert.equal((await call(p, { kind: "constructor" }))[0], 400); assert.equal((await call(p, { ...good, p: {} }))[0], 400); assert.equal(asked.length, n);
assert.equal((await fetch(url + "api/generate", { method: "POST", body: "{}" })).status, 401);
await p.click("#menu"); await p.click('#tabs a[href="#profile"]'); await fill(p, "간호학과"); await p.waitForSelector("text=오늘 만들 수 있는 횟수"); assert(await p.isVisible(".dday"), "the old roadmap stays");

// another person sees nothing of the first
const p2 = await open(); await snap(p2, "cloud-start-1280"); await signIn(p2, "b"); await p2.waitForSelector("#f-major"); assert.equal(await p2.inputValue("#f-major"), "");
const [a, c] = (await pg.query("select id from auth.users order by email")).rows.map(x => x.id);
assert.equal((await as("authenticated", c, "select * from docs where user_id = $1", [a])).length, 0);
assert.equal((await as("authenticated", a, "select key from docs")).length, 4, "profile, roadmap, checks and consent");
await assert.rejects(as("authenticated", c, "insert into docs values ($1, 'checks', '{}')", [a]));
await assert.rejects(as("anon", "", "select * from docs")); await assert.rejects(as("authenticated", c, "select * from runs"));
await assert.rejects(as("authenticated", c, "select take_run('x', 'plan', 'x', 9)")); await assert.rejects(as("anon", "", "select take_run('x', 'plan', 'x', 9)"));

// site-wide limit
process.env.DAILY_TOTAL = "1"; assert.deepEqual(await call(p2, good), [429, { code: "full" }]); delete process.env.DAILY_TOTAL;

// leaving removes everything but the hashed count, and does not reset the limit
await p.click("#menu"); await p.click('#tabs a[href="#profile"]'); await p.click("text=내 정보 모두 지우기"); await p.click("text=/^모두 지우기$/"); await p.waitForSelector("#agree");
assert.equal((await pg.query("select 1 from auth.users where email = 'a@user.example.com'")).rows.length, 1, "the ID stays");
assert.equal((await pg.query("select 1 from docs where user_id = $1", [a])).rows.length, 0);
assert.equal((await pg.query("select 1 from runs where result is not null")).rows.length, 0);
await signIn(p, "a"); await p.waitForSelector("#f-major"); assert.equal(await p.inputValue("#f-major"), ""); assert.deepEqual(await call(p, good), [429, { code: "limit" }]);
await p.click("text=로그아웃"); await p.waitForSelector("#agree");
await p.goto(url + "privacy.html"); await p.waitForSelector("text=help@example.com"); await snap(p, "cloud-privacy-375");

assert.deepEqual(errs, []);
await b.close(); srv.close(); process.stdout.write("ok\n"); process.exit(0);
