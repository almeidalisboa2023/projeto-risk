-- PROJETO R.I.S.K. — Atualização 26: SIMULADOS EM PASTAS
-- Cole no Supabase: SQL Editor > New query > Run. Pode rodar de novo sem problema.
--
-- O que muda:
--  • O administrador cria pastas (uma por curso) com imagem de capa e envia quantos simulados em PDF quiser.
--  • Cada pasta pertence a um curso: o aluno aprovado vê só as pastas do curso dele, e pode abrir ou baixar.
--  • Os PDFs e as capas ficam num espaço privado (bucket "simulados").

create table if not exists public.sim_pastas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  curso text,                       -- curso (id) a que a pasta pertence; vazio = todos os cursos
  capa text,                        -- caminho da imagem de capa no bucket "simulados"
  ordem bigint default 0,
  created_at timestamptz default now()
);
create table if not exists public.sim_arquivos (
  id uuid primary key default gen_random_uuid(),
  pasta_id uuid not null references public.sim_pastas(id) on delete cascade,
  nome text not null,
  arquivo text not null,            -- caminho do PDF no bucket "simulados"
  tamanho bigint,
  ordem bigint default 0,
  created_at timestamptz default now()
);
alter table public.sim_pastas add column if not exists curso text;
alter table public.sim_pastas enable row level security;
alter table public.sim_arquivos enable row level security;

drop policy if exists "sim_pastas le" on public.sim_pastas;
create policy "sim_pastas le" on public.sim_pastas for select using (public.is_admin() or (public.meu_status() = 'aprovado' and (curso is null or curso = public.meu_curso())));
drop policy if exists "sim_pastas admin" on public.sim_pastas;
create policy "sim_pastas admin" on public.sim_pastas for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "sim_arquivos le" on public.sim_arquivos;
create policy "sim_arquivos le" on public.sim_arquivos for select using (public.is_admin() or exists (select 1 from public.sim_pastas p where p.id = pasta_id));
drop policy if exists "sim_arquivos admin" on public.sim_arquivos;
create policy "sim_arquivos admin" on public.sim_arquivos for all using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public) values ('simulados', 'simulados', false)
  on conflict (id) do update set public = false;
drop policy if exists "simulados up admin" on storage.objects;
create policy "simulados up admin" on storage.objects for insert with check (bucket_id = 'simulados' and public.is_admin());
drop policy if exists "simulados upd admin" on storage.objects;
create policy "simulados upd admin" on storage.objects for update using (bucket_id = 'simulados' and public.is_admin());
drop policy if exists "simulados del admin" on storage.objects;
create policy "simulados del admin" on storage.objects for delete using (bucket_id = 'simulados' and public.is_admin());
drop policy if exists "simulados le" on storage.objects;
create policy "simulados le" on storage.objects for select
  using (bucket_id = 'simulados' and (public.is_admin() or public.meu_status() = 'aprovado'));
