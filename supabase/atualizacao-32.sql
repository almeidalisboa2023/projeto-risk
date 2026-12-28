-- PROJETO R.I.S.K. — Atualização 32: aviso "conta não encontrada" no login
-- Cole no Supabase: SQL Editor > New query > Run. Pode rodar de novo sem problema.
-- Cria uma função que só responde SIM ou NÃO: existe conta com este e-mail? (não revela mais nada)
create or replace function public.conta_existe(p_email text)
returns boolean language sql security definer set search_path = public, auth as $$
  select exists (select 1 from auth.users where lower(email) = lower(trim(p_email)));
$$;
revoke all on function public.conta_existe(text) from public;
grant execute on function public.conta_existe(text) to anon, authenticated;

-- Situação do e-mail no login: 'conta' (já tem cadastro), 'compra' (comprou na Hotmart mas ainda não criou a conta) ou 'nenhum'.
-- Só responde uma palavra; não revela nome, produto nem outros dados.
create or replace function public.situacao_email(p_email text)
returns text language sql security definer set search_path = public, auth as $$
  select case
    when exists (select 1 from auth.users where lower(email) = lower(trim(p_email))) then 'conta'
    when exists (select 1 from public.compras where lower(email) = lower(trim(p_email)) and status = 'aprovada') then 'compra'
    else 'nenhum' end;
$$;
revoke all on function public.situacao_email(text) from public;
grant execute on function public.situacao_email(text) to anon, authenticated;
