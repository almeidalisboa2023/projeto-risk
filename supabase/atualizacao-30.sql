-- PROJETO R.I.S.K. — Atualização 30: NOVO CURSO e DIVISÃO POR CARGOS nos Simulados
-- Cole no Supabase: SQL Editor > New query > Run. Pode rodar de novo sem problema.
-- (Rode antes a atualização 26, dos Simulados em pastas.)
--
--  • sim_cursos: cursos criados pelo administrador na tela "Nova pasta" (entram na lista junto com os que já existem).
--  • sim_cargos: divisões por cargo dentro de uma pasta (quando o curso tem material para mais de um cargo).
--  • sim_arquivos.cargo_id: em qual cargo o simulado está (vazio = geral, vale para todos os cargos).

create table if not exists public.sim_cursos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  ordem bigint default 0,
  created_at timestamptz default now()
);
create table if not exists public.sim_cargos (
  id uuid primary key default gen_random_uuid(),
  pasta_id uuid not null references public.sim_pastas(id) on delete cascade,
  nome text not null,
  ordem bigint default 0,
  created_at timestamptz default now()
);
alter table public.sim_arquivos add column if not exists cargo_id uuid references public.sim_cargos(id) on delete set null;

alter table public.sim_cursos enable row level security;
alter table public.sim_cargos enable row level security;
drop policy if exists "sim_cursos le" on public.sim_cursos;
create policy "sim_cursos le" on public.sim_cursos for select using (public.is_admin() or public.meu_status() = 'aprovado');
drop policy if exists "sim_cursos admin" on public.sim_cursos;
create policy "sim_cursos admin" on public.sim_cursos for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "sim_cargos le" on public.sim_cargos;
create policy "sim_cargos le" on public.sim_cargos for select using (public.is_admin() or public.meu_status() = 'aprovado');
drop policy if exists "sim_cargos admin" on public.sim_cargos;
create policy "sim_cargos admin" on public.sim_cargos for all using (public.is_admin()) with check (public.is_admin());
