// What the browser needs to start. Every value here is public.
const NEED = ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SECRET_KEY", "ANTHROPIC_API_KEY", "OPERATOR_NAME", "OPERATOR_EMAIL"];
export function GET() {
  const missing = NEED.filter(k => !process.env[k]);
  if (missing.length) {
    console.error("Missing environment variables:", missing.join(", "));
    return Response.json({ error: "setup" }, { status: 503 });
  }
  const e = process.env;
  return Response.json({ url: e.SUPABASE_URL, key: e.SUPABASE_PUBLISHABLE_KEY, name: e.OPERATOR_NAME, email: e.OPERATOR_EMAIL });
}
