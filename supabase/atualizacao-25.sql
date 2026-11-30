-- PROJETO R.I.S.K. — Atualização 25: TEMPO NO REGISTRO DE QUESTÕES
-- Cole no Supabase: SQL Editor > New query > Run. Pode rodar de novo sem problema.
--
-- O que muda:
--  • Cada registro de questões passa a poder guardar o tempo gasto (em minutos), que o aluno informa
--    ao registrar e pode editar depois no histórico.

alter table public.question_logs add column if not exists minutos int;
alter table public.question_logs drop constraint if exists question_logs_minutos_ok;
alter table public.question_logs add constraint question_logs_minutos_ok check (minutos is null or (minutos >= 0 and minutos <= 1440));
