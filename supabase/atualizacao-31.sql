-- PROJETO R.I.S.K. — Atualização 31: COMENTÁRIOS DE ALUNOS NAS QUESTÕES
-- Cole no Supabase: SQL Editor > New query > Run. Pode rodar de novo sem problema.
--
--  • Todo aluno aprovado (e o administrador) pode comentar em qualquer questão, responder a qualquer comentário e curtir.
--  • Cada um apaga só o próprio comentário; o administrador apaga qualquer um.

create table if not exists public.questao_comentarios (
  id uuid primary key default gen_random_uuid(),
  codigo text not null,                                   -- código da questão
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  autor text,                                             -- nome mostrado (primeiro nome + inicial do sobrenome)
  pai_id uuid references public.questao_comentarios(id) on delete cascade,  -- preenchido quando é resposta
  texto text not null check (char_length(texto) between 1 and 1500),
  created_at timestamptz default now()
);
create index if not exists questao_comentarios_codigo_idx on public.questao_comentarios (codigo, created_at);
create table if not exists public.questao_curtidas (
  comentario_id uuid not null references public.questao_comentarios(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (comentario_id, user_id)
);
alter table public.questao_comentarios enable row level security;
alter table public.questao_curtidas enable row level security;

drop policy if exists "qcom le" on public.questao_comentarios;
create policy "qcom le" on public.questao_comentarios for select using (public.is_admin() or public.meu_status() = 'aprovado');
drop policy if exists "qcom insere" on public.questao_comentarios;
create policy "qcom insere" on public.questao_comentarios for insert with check (user_id = auth.uid() and (public.is_admin() or public.meu_status() = 'aprovado'));
drop policy if exists "qcom apaga" on public.questao_comentarios;
create policy "qcom apaga" on public.questao_comentarios for delete using (user_id = auth.uid() or public.is_admin());

drop policy if exists "qcur le" on public.questao_curtidas;
create policy "qcur le" on public.questao_curtidas for select using (public.is_admin() or public.meu_status() = 'aprovado');
drop policy if exists "qcur insere" on public.questao_curtidas;
create policy "qcur insere" on public.questao_curtidas for insert with check (user_id = auth.uid() and (public.is_admin() or public.meu_status() = 'aprovado'));
drop policy if exists "qcur apaga" on public.questao_curtidas;
create policy "qcur apaga" on public.questao_curtidas for delete using (user_id = auth.uid());
