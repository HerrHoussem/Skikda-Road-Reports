// Deploy with Supabase Edge Functions. Set OPENAI_API_KEY as a server secret.
// This is an optional backend template; do not place the secret in HTML.
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405, headers: cors });
  try {
    const body = await req.json();
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 1200) : '';
    if (!message) return Response.json({ error: 'Message required' }, { status: 400, headers: cors });
    const history = Array.isArray(body.history) ? body.history.slice(-8).filter((m: unknown) => typeof m === 'object' && m !== null && ['user','assistant'].includes((m as {role?:string}).role ?? '') && typeof (m as {content?:unknown}).content === 'string').map((m: {role:string;content:string}) => ({role:m.role, content:m.content.slice(0,1200)})) : [];
    const key = Deno.env.get('OPENAI_API_KEY');
    if (!key) return Response.json({ error: 'AI not configured' }, { status: 503, headers: cors });
    const upstream = await fetch('https://api.openai.com/v1/chat/completions', { method:'POST', headers: {'Authorization':`Bearer ${key}`, 'Content-Type':'application/json'}, body:JSON.stringify({ model: Deno.env.get('OPENAI_MODEL') || 'gpt-4o-mini', temperature:0.4, max_tokens:350, messages:[{role:'system',content:'You are Skikdi Assistant, a helpful citizen reporting guide for Skikda, Algeria. Reply to the intent of each message in the visitor language: Algerian Darija (Arabic or Franco-Arabic), Arabic, or French. The suggested quick-reply buttons are shortcuts; never ask visitors to choose keywords and never repeat the greeting as an answer to a real question. Give direct, specific help for what to write in a report, issue categories, map location, optional photos, and tracking IDs such as SKK-123456. Keep replies concise, warm, and useful. Never claim to have submitted a report, checked a status, contacted authorities, or verified facts without tool access. Do not ask for sensitive personal information or claim to speak for the government.'}, ...history, {role:'user',content:message}] }) });
    if (!upstream.ok) return Response.json({ error: 'AI provider unavailable' }, { status: 502, headers: cors });
    const data = await upstream.json();
    const reply = data?.choices?.[0]?.message?.content;
    return Response.json({reply: typeof reply === 'string' ? reply : 'Sorry, I could not answer.'}, {headers:cors});
  } catch { return Response.json({error:'Request failed'}, {status:400, headers:cors}); }
});
