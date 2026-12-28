-- Atualização 29: assunto no registro de questões (escolhido entre todos os assuntos da matéria)
alter table public.question_logs add column if not exists assunto text;

-- Recuperar a senha por CPF + palavra-chave
-- A palavra-chave fica só como hash, numa tabela que o app não lê (quem lê e grava é a função "recuperar-senha").
create table if not exists public.recuperacao_chave (
  user_id uuid primary key references auth.users(id) on delete cascade,
  chave_hash text not null,
  tentativas int not null default 0,
  bloqueado_ate timestamptz,
  atualizado_em timestamptz not null default now()
);
alter table public.recuperacao_chave enable row level security;
-- sem políticas de propósito: nenhum aluno consegue ler nem alterar esta tabela direto pelo app

