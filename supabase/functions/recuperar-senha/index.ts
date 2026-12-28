// Supabase Edge Function: recuperar a senha pelo CPF + palavra-chave (sem depender do e-mail).
// Ações (POST JSON):
//   { acao: 'definir', chave, senha_atual }   -> cadastra/troca a palavra-chave (precisa estar logado; confere a senha atual)
//   { acao: 'status' }                         -> { definida: true|false } (precisa estar logado)
//   { acao: 'verificar', cpf, chave }          -> confere CPF + palavra-chave; devolve um ticket de 10 minutos
//   { acao: 'redefinir', ticket, senha }       -> grava a nova senha
// A palavra-chave é guardada só como hash (PBKDF2). 5 erros seguidos bloqueiam a recuperação daquele CPF por 30 minutos.
// IMPORTANTE: ao criar a função, DESLIGUE "Verify JWT" (a própria função confere quem está chamando).
const URL_ = Deno.env.get('SUPABASE_URL')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY') || '';
const MAX_ERROS = 5, BLOQUEIO_MIN = 30, TICKET_MIN = 10;

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'Content-Type': 'application/json', ...cors } });
const rest = (path: string, init: RequestInit = {}) => fetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, 'Content-Type': 'application/json', ...(init.headers || {}) } });
const enc = new TextEncoder();
const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b as ArrayBuffer)].map((x) => x.toString(16).padStart(2, '0')).join('');
const unhex = (s: string) => new Uint8Array(s.match(/.{2}/g)!.map((x) => parseInt(x, 16)));
const b64u = (s: string) => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s: string) => atob(s.replace(/-/g, '+').replace(/_/g, '/'));

// Normaliza: sem acento, minúsculas (assim "Gato" e "gato" valem a mesma chave)
const norm = (s: string) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const chaveOk = (s: string) => /^[a-z0-9]{4,6}$/.test(norm(s));

async function pbkdf2(chave: string, salt: Uint8Array) {
  const k = await crypto.subtle.importKey('raw', enc.encode(norm(chave)), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 120000 }, k, 256));
}
async function criaHash(chave: string) { const salt = crypto.getRandomValues(new Uint8Array(16)); return `${hex(salt)}:${await pbkdf2(chave, salt)}`; }
async function confereHash(chave: string, h: string) { const [s, d] = h.split(':'); const x = await pbkdf2(chave, unhex(s)); let r = 0; for (let i = 0; i < x.length; i++) r |= x.charCodeAt(i) ^ d.charCodeAt(i); return r === 0 && x.length === d.length; }

async function hmac(msg: string) {
  const k = await crypto.subtle.importKey('raw', enc.encode(SERVICE), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(msg)));
}
async function criaTicket(uid: string) { const p = b64u(JSON.stringify({ u: uid, e: Date.now() + TICKET_MIN * 60000 })); return `${p}.${await hmac(p)}`; }
async function lerTicket(t: string): Promise<string | null> {
  const [p, sig] = String(t || '').split('.'); if (!p || !sig || (await hmac(p)) !== sig) return null;
  try { const o = JSON.parse(unb64u(p)); return o.e > Date.now() ? o.u : null; } catch { return null; }
}
async function quemE(req: Request) {
  const auth = req.headers.get('authorization') || ''; if (!/^Bearer .+/.test(auth)) return null;
  const r = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: ANON || SERVICE, Authorization: auth } });
  if (!r.ok) return null; const u = await r.json(); return u?.id ? { id: u.id as string, email: u.email as string } : null;
}
const ERRO_GENERICO = 'CPF ou palavra-chave incorretos. Se você ainda não cadastrou a palavra-chave, fale com o administrador.';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  let b: any = {}; try { b = await req.json(); } catch { return json({ message: 'Pedido inválido.' }, 400); }
  try {
    if (b.acao === 'status') {
      const u = await quemE(req); if (!u) return json({ message: 'Entre na sua conta.' }, 401);
      const r = (await (await rest(`recuperacao_chave?user_id=eq.${u.id}&select=user_id`)).json()) as any[];
      return json({ definida: r.length > 0 });
    }
    if (b.acao === 'definir') {
      const u = await quemE(req); if (!u) return json({ message: 'Entre na sua conta.' }, 401);
      if (!chaveOk(b.chave)) return json({ message: 'A palavra-chave deve ter de 4 a 6 letras ou números, sem espaços nem símbolos.' }, 400);
      const v = await fetch(`${URL_}/auth/v1/token?grant_type=password`, { method: 'POST', headers: { apikey: ANON || SERVICE, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: u.email, password: String(b.senha_atual || '') }) });
      if (!v.ok) return json({ message: 'Senha atual incorreta.' }, 403);
      const h = await criaHash(b.chave);
      await rest('recuperacao_chave?on_conflict=user_id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ user_id: u.id, chave_hash: h, tentativas: 0, bloqueado_ate: null, atualizado_em: new Date().toISOString() }) });
      return json({ ok: true });
    }
    if (b.acao === 'verificar') {
      const cpf = String(b.cpf || '').replace(/\D/g, '');
      if (cpf.length !== 11 || !chaveOk(b.chave)) return json({ message: ERRO_GENERICO }, 400);
      const ps = (await (await rest(`profiles?cpf=eq.${cpf}&select=id&limit=2`)).json()) as any[];
      if (ps.length !== 1) { await new Promise((r) => setTimeout(r, 400)); return json({ message: ERRO_GENERICO }, 400); }
      const uid = ps[0].id;
      const rec = ((await (await rest(`recuperacao_chave?user_id=eq.${uid}&select=*`)).json()) as any[])[0];
      if (!rec) { await new Promise((r) => setTimeout(r, 400)); return json({ message: ERRO_GENERICO }, 400); }
      if (rec.bloqueado_ate && new Date(rec.bloqueado_ate).getTime() > Date.now()) {
        const min = Math.ceil((new Date(rec.bloqueado_ate).getTime() - Date.now()) / 60000);
        return json({ message: `Muitas tentativas erradas. Tente de novo em ${min} minuto(s).` }, 429);
      }
      if (!(await confereHash(b.chave, rec.chave_hash))) {
        const n = (rec.tentativas || 0) + 1;
        await rest(`recuperacao_chave?user_id=eq.${uid}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(n >= MAX_ERROS ? { tentativas: 0, bloqueado_ate: new Date(Date.now() + BLOQUEIO_MIN * 60000).toISOString() } : { tentativas: n }) });
        return json({ message: n >= MAX_ERROS ? `Muitas tentativas erradas. Tente de novo em ${BLOQUEIO_MIN} minutos.` : ERRO_GENERICO }, 400);
      }
      await rest(`recuperacao_chave?user_id=eq.${uid}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ tentativas: 0, bloqueado_ate: null }) });
      return json({ ok: true, ticket: await criaTicket(uid) });
    }
    if (b.acao === 'redefinir') {
      const uid = await lerTicket(b.ticket); if (!uid) return json({ message: 'O prazo acabou. Comece a recuperação de novo.' }, 400);
      const senha = String(b.senha || ''); if (senha.length < 6) return json({ message: 'A senha precisa ter pelo menos 6 caracteres.' }, 400);
      const r = await fetch(`${URL_}/auth/v1/admin/users/${uid}`, { method: 'PUT', headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ password: senha }) });
      if (!r.ok) return json({ message: 'Não foi possível trocar a senha agora. Tente de novo.' }, 500);
      return json({ ok: true });
    }
    return json({ message: 'Ação desconhecida.' }, 400);
  } catch (e) { return json({ message: 'Não foi possível concluir agora. Tente de novo.' }, 500); }
});
