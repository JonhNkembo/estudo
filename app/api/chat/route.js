import { supabaseServer } from '@/lib/supabase/server';
export const maxDuration = 60;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function POST(req) {
  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return new Response('Não autenticado', { status: 401 });
  const { chatId, text } = await req.json();
  const base = process.env.BOTPRESS_CHAT_URL;
  const enc = new TextEncoder();

  const stream = new ReadableStream({
    async start(ctrl) {
      const send = (t) => ctrl.enqueue(enc.encode(JSON.stringify({ text: t }) + '\n'));
      const call = async (path, key, method = 'GET', body) => {
        const r = await fetch(base + path, { method, headers: { 'content-type': 'application/json', ...(key && { 'x-user-key': key }) }, body: body && JSON.stringify(body) });
        if (!r.ok) throw new Error(`Botpress ${r.status}: ${(await r.text()).slice(0, 120)}`);
        return r.json();
      };
      try {
        if (!base) { send('Falta configurar BOTPRESS_CHAT_URL no .env.local (Webhook URL da integração Chat do Botpress).'); return ctrl.close(); }
        let [{ data: p }, { data: chat }] = await Promise.all([
          sb.from('profiles').select('*').eq('id', user.id).maybeSingle(),
          sb.from('chats').select('bp_conversation_id').eq('id', chatId).single(),
        ]);
        if (!p?.bp_user_key) {
          const u = await call('/users', null, 'POST', { name: p?.full_name || user.email });
          p = { ...p, bp_user_id: u.user.id, bp_user_key: u.key };
          await sb.from('profiles').upsert({ id: user.id, bp_user_id: p.bp_user_id, bp_user_key: p.bp_user_key });
        }
        const key = p.bp_user_key;
        let cid = chat?.bp_conversation_id;
        if (!cid) {
          cid = (await call('/conversations', key, 'POST', {})).conversation.id;
          await sb.from('chats').update({ bp_conversation_id: cid }).eq('id', chatId);
        }
        const sent = (await call('/messages', key, 'POST', { conversationId: cid, payload: { type: 'text', text } })).message;
        const sentAt = new Date(sent.createdAt);

        const vistas = new Set();
        let recebeu = false, ultima = Date.now();
        for (const t0 = Date.now(); Date.now() - t0 < 45000;) {
          await sleep(350);
          const r = await call(`/conversations/${cid}/messages`, key);
          const novas = r.messages
            .filter((m) => m.userId !== p.bp_user_id && new Date(m.createdAt) > sentAt && m.payload?.type === 'text' && !vistas.has(m.id))
            .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
          for (const m of novas) { vistas.add(m.id); send(m.payload.text); recebeu = true; ultima = Date.now(); }
          if (recebeu && Date.now() - ultima > 1800) break;
        }
        if (!recebeu) send('O agente não respondeu a tempo. Tente de novo.');
      } catch (e) {
        send('Não consegui falar com o agente. ' + (e.message || ''));
      }
      ctrl.close();
    },
  });
  return new Response(stream, { headers: { 'content-type': 'application/x-ndjson', 'cache-control': 'no-store' } });
}
