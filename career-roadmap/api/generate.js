// Writes one step of a signed-in person's roadmap. The prompt is made here, never taken from the browser.
import { createHash, createHmac } from "node:crypto";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@supabase/supabase-js";
import "../shared.js";

const { PROMPTS, FIELDS, S, L, O, isDay, addDays, cleanProfile, cleanFacts, cleanPlan, cleanGuide, cleanDays, cleanVideos } = globalThis.Roadmap;
const CLEAN = { facts: x => ({ facts: cleanFacts(x) }), plan: cleanPlan, guide: cleanGuide, days: x => ({ days: cleanDays(O(x).days) }), videos: cleanVideos };
const FULL = { facts: x => x.facts.length, plan: x => x.months.length && x.days.length, guide: x => x.orgs.length, days: x => x.days.length, videos: x => x.videos.length || x.words.length };
const SEARCHES = ["facts", "videos"];
const fail = (status, code) => Response.json({ code }, { status });
const koreaToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());

// Every page address the web search handed back, wherever in the answer its block sits.
const found = x => Array.isArray(x) ? x.flatMap(found) : x && typeof x === "object" ? [...(x.type === "web_search_result" ? [{ url: x.url }] : []), ...Object.values(x).flatMap(found)] : [];

async function askClaude(prompt, search, signal) {
  const claude = new Anthropic({ maxRetries: 1 });
  const messages = [{ role: "user", content: prompt }];
  const sources = [];
  let container;
  for (let turn = 0; turn < 4; turn++) {
    const m = await claude.beta.messages.stream({
      model: process.env.CLAUDE_MODEL || "claude-opus-5-6",
      max_tokens: 32000,
      output_config: { effort: search ? "low" : "medium" },
      betas: ["server-side-fallback-2026-07-01"], fallbacks: "default",
      ...(search && { tools: [{ type: "web_search_20260318", name: "web_search", max_uses: 4 }] }),
      ...(container && { container }),
      messages,
    }, { signal }).finalMessage();
    console.log(JSON.stringify({ model: m.model, stop: m.stop_reason, usage: m.usage }));   // cost check, no personal data
    sources.push(...found(m.content));
    if (m.stop_reason === "pause_turn") { messages.push({ role: "assistant", content: m.content }); container = m.container?.id ?? container; continue; }
    if (m.stop_reason === "refusal") throw { code: "refused" };
    if (m.stop_reason !== "end_turn") throw { code: "invalid_json" };
    const text = m.content.filter(b => b.type === "text").map(b => b.text).join("");
    try { return [JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)), sources]; } catch { throw { code: "invalid_json" }; }
  }
  throw { code: "invalid_json" };
}

export async function POST(request) {
  const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const token = (request.headers.get("authorization") || "").replace(/^Bearer /, "");
  const { data: { user } = {}, error: noUser } = token ? await db.auth.getUser(token) : { error: true };
  if (noUser || !user?.email) return fail(401, "session_expired");
  const who = createHmac("sha256", process.env.SUPABASE_SECRET_KEY).update(user.email.toLowerCase()).digest("hex");

  const raw = await request.text();
  if (raw.length > 100000) return fail(413, "bad_request");
  let body;
  try { body = O(JSON.parse(raw)); } catch { return fail(400, "bad_request"); }
  const { kind } = body;

  if (kind === "leave") {
    // The ID and today's count stay, because the owner hands out the IDs; everything written for the person goes now.
    const wiped = await db.from("runs").update({ input: null, result: null }).eq("who", who);
    if (wiped.error) return fail(500, "unavailable");
    const gone = await db.from("docs").delete().eq("user_id", user.id);
    return gone.error ? fail(500, "unavailable") : Response.json({});
  }
  if (!Object.hasOwn(CLEAN, kind)) return fail(400, "bad_request");

  const now = koreaToday(), p = cleanProfile(body.p), args = { p, now };
  if (FIELDS.some(f => f.req && !p[f.k])) return fail(400, "bad_request");
  if (kind === "days") {
    const map = cleanPlan(body.map), from = S(body.from);
    if (!isDay(from) || from < addDays(now, -1) || from > addDays(now, 60)) return fail(400, "bad_request");
    Object.assign(args, { map, from, left: L(body.left, 12) });
  }
  if (kind === "videos") args.certs = L(body.certs, 4, 60);
  const hash = x => createHash("sha256").update(JSON.stringify(x)).digest("hex");
  if (kind === "plan" || kind === "guide") {
    // Search results come from the server's own copy, not from the browser.
    const { data } = await db.from("runs").select("result").eq("who", who).eq("kind", "facts").eq("input", hash(["facts", { p, now }])).maybeSingle();
    args.facts = data?.result?.facts || [];
  }
  const input = hash([kind, args]);
  const { data: turn, error } = await db.rpc("take_run", { p_who: who, p_kind: kind, p_input: input, p_total: Number(process.env.DAILY_TOTAL) || 20 });
  if (error) { console.error("take_run", error.message); return fail(500, "unavailable"); }
  if (turn.state === "cached") return Response.json(turn.result);
  if (turn.state !== "go") return fail(429, turn.state);

  try {
    const result = CLEAN[kind](...await askClaude(PROMPTS[kind](args), SEARCHES.includes(kind), AbortSignal.timeout(285000)));
    if (!FULL[kind](result) && kind !== "facts") throw { code: "empty" };
    const kept = await db.from("runs").update({ done: true, result }).eq("who", who).eq("kind", kind).eq("input", input);
    if (kept.error) console.error("keep", kept.error.message);
    return Response.json(result);
  } catch (e) {
    if (e?.code && !(e instanceof Error)) return fail(502, e.code);
    console.error("claude", e?.status, e?.name, e?.message);
    return e instanceof Anthropic.RateLimitError ? fail(503, "busy") : fail(502, "unavailable");
  }
}
