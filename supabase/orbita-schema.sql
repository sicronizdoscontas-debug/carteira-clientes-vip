-- Órbita / Supabase — PREPARADO, não conectado. O aluno cria o projeto, roda este SQL no SQL Editor,
-- ativa Auth (e-mail/senha ou Google) e cola URL + chave anon na página. Nunca use service_role no navegador.
create extension if not exists pgcrypto;
create table if not exists public.orbita_clientes (
  id uuid primary key default gen_random_uuid(),
  dono uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome text not null, telefone text, plano text, plano_tipo text check (plano_tipo in ('horario','diario','semanal','quinzenal','mensal','trimestral','semestral','anual','personalizado')),
  total numeric(12,2) not null default 0, pago numeric(12,2) not null default 0,
  inicio timestamptz, expiracao timestamptz, suspenso boolean not null default false,
  obs text, historico jsonb not null default '[]'::jsonb,
  criado_em timestamptz not null default now(), atualizado_em timestamptz not null default now()
);
create table if not exists public.orbita_despesas (
  id uuid primary key default gen_random_uuid(),
  dono uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome text not null, valor numeric(12,2) not null, quando timestamptz not null default now()
);
create table if not exists public.orbita_equipe (
  id uuid primary key default gen_random_uuid(),
  dono uuid not null default auth.uid() references auth.users(id) on delete cascade,
  apelido text not null check (apelido in ('Amigo','Lindo','Vizinho','Louco','Primo')),
  funcao text, online boolean not null default false, visto_em timestamptz
);
alter table public.orbita_clientes enable row level security;
alter table public.orbita_despesas enable row level security;
alter table public.orbita_equipe enable row level security;
-- Cada dono só vê/mexe no que é seu. Sem policy para anon = anon não acessa.
drop policy if exists orbita_clientes_dono on public.orbita_clientes;
create policy orbita_clientes_dono on public.orbita_clientes for all to authenticated using (dono = auth.uid()) with check (dono = auth.uid());
drop policy if exists orbita_despesas_dono on public.orbita_despesas;
create policy orbita_despesas_dono on public.orbita_despesas for all to authenticated using (dono = auth.uid()) with check (dono = auth.uid());
drop policy if exists orbita_equipe_dono on public.orbita_equipe;
create policy orbita_equipe_dono on public.orbita_equipe for all to authenticated using (dono = auth.uid()) with check (dono = auth.uid());
revoke all on public.orbita_clientes, public.orbita_despesas, public.orbita_equipe from anon;
grant select, insert, update, delete on public.orbita_clientes, public.orbita_despesas, public.orbita_equipe to authenticated;
-- Presença/desconexão da equipe: usar Supabase Realtime Presence depois de conectar (não fingir antes).
-- 2FA/backup automático: só existem se o aluno ativar no Supabase (MFA + backups do plano); a página não promete isso.
