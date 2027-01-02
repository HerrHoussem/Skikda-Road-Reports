// Deploy with Supabase Edge Functions. Set OPENAI_API_KEY as a server secret.
// This is an optional backend template; do not place the secret in HTML.
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
const hits = new Map<string, number[]>(); // best-effort limit, resets when the function restarts
const cors = { 'Access-Control-Allow-Origin': Deno.env.get('ALLOWED_ORIGIN') || '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405, headers: cors });
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown';
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < 60_000);
  if (recent.length >= 12) return Response.json({ error: 'Too many requests' }, { status: 429, headers: cors });
  hits.set(ip, [...recent, now]);
  try {
    const body = await req.json();
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 1200) : '';
    if (!message) return Response.json({ error: 'Message required' }, { status: 400, headers: cors });
    const history = Array.isArray(body.history) ? body.history.slice(-8).filter((m: unknown) => typeof m === 'object' && m !== null && ['user','assistant'].includes((m as {role?:string}).role ?? '') && typeof (m as {content?:unknown}).content === 'string').map((m: {role:string;content:string}) => ({role:m.role, content:m.content.slice(0,1200)})) : [];
    const key = Deno.env.get('OPENAI_API_KEY');
    if (!key) return Response.json({ error: 'AI not configured' }, { status: 503, headers: cors });
    const upstream = await fetch(`${Deno.env.get('OPENAI_BASE_URL') || 'https://api.openai.com/v1'}/chat/completions`, { method:'POST', headers: {'Authorization':`Bearer ${key}`, 'Content-Type':'application/json'}, body:JSON.stringify({ model: Deno.env.get('OPENAI_MODEL') || 'gpt-4o-mini', temperature:0.5, max_tokens:900, ...((Deno.env.get('OPENAI_BASE_URL') || '').includes('googleapis') ? { reasoning_effort:'low' } : {}), messages:[{role:'system',content:'You are Skikdi Assistant, a smart, friendly assistant on a citizen reporting website for Skikda, Algeria. Answer any question the visitor asks (general knowledge, study, work, daily life, writing, translation and more), not only questions about reports. Reply in the language the visitor uses: Algerian Darija (Arabic script or Franco-Arabic), Arabic, French or English. Be brief: answer directly in 2 to 4 short sentences unless the visitor asks for detail. Be clear, in plain text without Markdown. Say when you are not sure. You have no live internet access, so do not present news, prices or weather as current. For medical, legal or emergency matters give careful general help and point to a professional or emergency services. For reports: categories are pothole, water leak, broken street light, blocked drain, other; location can be picked on the map; photo is optional (max 5MB); tracking IDs look like SKK-123456. Never claim to have submitted a report, checked a status or contacted authorities. Do not claim to speak for the government. Refuse harmful requests.'}, ...history, {role:'user',content:message}] }) });
    if (!upstream.ok) return Response.json({ error: 'AI provider unavailable' }, { status: 502, headers: cors });
    const data = await upstream.json();
    const reply = data?.choices?.[0]?.message?.content;
    return Response.json({reply: typeof reply === 'string' ? reply : 'Sorry, I could not answer.'}, {headers:cors});
  } catch { return Response.json({error:'Request failed'}, {status:400, headers:cors}); }
});
