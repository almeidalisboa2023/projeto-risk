-- PROJETO R.I.S.K. — Atualização 27: CRIAR E APAGAR CURSOS
-- Cole no Supabase: SQL Editor > New query > Run. Pode rodar de novo sem problema.
--
-- O que muda:
--  • O administrador pode criar cursos novos (tabela cursos_extra) e apagar/restaurar cursos existentes.

create table if not exists public.cursos_extra (
  id text primary key,
  nome text not null,
  curto text,
  banca text,
  tema text,
  edital text,
  created_at timestamptz default now()
);
alter table public.cursos_extra enable row level security;
drop policy if exists "cursos_extra le" on public.cursos_extra;
create policy "cursos_extra le" on public.cursos_extra for select using (auth.uid() is not null);
drop policy if exists "cursos_extra admin" on public.cursos_extra;
create policy "cursos_extra admin" on public.cursos_extra for all using (public.is_admin()) with check (public.is_admin());

alter table public.cursos_ajustes add column if not exists removido boolean default false;
