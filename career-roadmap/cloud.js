"use strict";
// Own site only: gives the page the same user, db and sample calls that claude.ai gives it, backed by Supabase and /api/generate.
if (!window.claude) {
  const SDK = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js";
  const SRI = "sha384-8iyj9fdzaHyaEbnrpV+/XO7DfQDpyCLUCXjvf8ZUSCdo2V6Tl2aFEkgp+PKsaN+p";
  const TEXT = {
    limit: "오늘 만들 수 있는 횟수를 다 썼다. 내일 다시 만들 수 있다.",
    full: "오늘 이 사이트에서 만들 수 있는 로드맵이 모두 찼다. 내일 다시 온다.",
    busy: "지금 이용자가 많다. 몇 분 뒤에 다시 시도한다.",
    session_expired: "로그인이 풀렸다. 페이지를 새로 열고 다시 로그인한다.",
  };
  let sb;
  const session = async () => (await sb.auth.getSession()).data.session;
  const script = () => new Promise((ok, no) => {
    const s = document.createElement("script");
    Object.assign(s, { src: SDK, integrity: SRI, crossOrigin: "anonymous", onload: ok, onerror: no });
    document.head.append(s);
  });
  const init = (async () => {
    const back = new URLSearchParams(location.search);
    const [r] = await Promise.all([fetch("/api/config"), script()]);
    if (!r.ok) throw r.status === 503 ? "사이트 설정이 아직 끝나지 않았다." : "";
    const c = await r.json();
    sb = supabase.createClient(c.url, c.key, { auth: { flowType: "pkce" } });
    await session();   // finishes a Google sign-in that is coming back to this page
    if (back.has("code") || back.has("error")) history.replaceState(null, "", location.pathname + location.hash);
  })().catch(e => { window.cloud.problem = typeof e === "string" && e || "사이트에 연결하지 못했다. 페이지를 새로 연다."; throw e; });
  init.catch(() => {});

  const uses = {
    user: { id: async () => {
      const s = await session();
      const at = s && localStorage.getItem("agreed");
      if (at) {   // keeps when the person agreed, once, beside their other rows
        const { error } = await sb.from("docs").upsert({ user_id: s.user.id, key: "consent", body: { at, version: "2026-12-23" } }, { onConflict: "user_id,key", ignoreDuplicates: true });
        if (!error) localStorage.removeItem("agreed");
      }
      return s?.user.id ?? null;
    } },
    db: { doc: path => {
      const [, , user_id, key] = path.split("/");
      return {
        async get() {
          const { data, error } = await sb.from("docs").select("body").eq("user_id", user_id).eq("key", key).maybeSingle();
          if (error) throw { code: "unavailable" };
          return { exists: !!data, data: () => data?.body };
        },
        async set(body) {
          const { error } = await sb.from("docs").upsert({ user_id, key, body }, { onConflict: "user_id,key" });
          if (error) throw { code: "unavailable" };
        },
      };
    } },
    sample: {
      limits: async () => ({ webSearch: true }),
      async run(kind, body, { signal } = {}) {
        const s = await session();
        if (!s) throw { code: "session_expired", text: TEXT.session_expired };
        let r;
        try { r = await fetch("/api/generate", { method: "POST", signal, headers: { authorization: "Bearer " + s.access_token, "content-type": "application/json" }, body: JSON.stringify({ ...body, facts: undefined, kind }) }); }
        catch (e) { throw { code: e.name === "AbortError" ? "cancelled" : "unavailable" }; }
        const x = await r.json().catch(() => ({}));
        if (r.ok) return x;
        throw { code: ["limit", "full"].includes(x.code) ? "limit" : x.code, text: TEXT[x.code] };
      },
    },
  };
  window.claude = { use: async n => { await init; return uses[n] || null; } };

  const agreed = () => localStorage.setItem("agreed", new Date().toISOString());
  window.cloud = {
    problem: "",
    async google() {
      agreed();
      const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } });
      if (error) throw { text: "구글 로그인을 열지 못했다. 이메일로 로그인한다." };
    },
    async sendCode(email) {
      const { error } = await sb.auth.signInWithOtp({ email });
      if (error) throw { text: error.status === 429 ? "코드를 너무 자주 요청했다. 1분 뒤에 다시 시도한다." : "코드를 보내지 못했다. 주소를 확인하고 다시 시도한다." };
    },
    async verify(email, token) {
      agreed();
      const { error } = await sb.auth.verifyOtp({ email, token, type: "email" });
      if (error) throw { text: "코드가 맞지 않거나 시간이 지났다. 메일을 다시 확인하거나 이메일 고치기로 새 코드를 받는다." };
    },
    signOut: () => sb.auth.signOut({ scope: "local" }),
    footer(signed) {
      const f = document.getElementById("foot"), a = document.createElement("a");
      Object.assign(a, { href: "privacy.html", textContent: "개인정보처리방침" });
      f.replaceChildren(a); f.hidden = false;
      if (!signed) return;
      const b = document.createElement("button");
      Object.assign(b, { type: "button", className: "btn", textContent: "로그아웃", onclick: async () => { await window.cloud.signOut(); location.href = location.pathname; } });
      f.append(b);
    },
  };
}
