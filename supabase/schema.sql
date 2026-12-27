-- Carteira de Cadastro - Supabase (preparado, desligado). Rodar no SQL Editor do aluno.
create extension if not exists pgcrypto;
create table public.profiles(id uuid primary key references auth.users(id) on delete cascade, role text not null default 'cliente' check(role in ('admin','cliente')), nome text, created_at timestamptz default now());
create table public.admin_config(admin_id uuid primary key references public.profiles(id), chave_pix text, instrucoes text, canal_aviso text default 'whatsapp');
create table public.invites(token uuid primary key default gen_random_uuid(), admin_id uuid not null references public.profiles(id), expires_at timestamptz not null, usado_em timestamptz, created_at timestamptz default now());
create table public.clientes(id uuid primary key default gen_random_uuid(), admin_id uuid not null references public.profiles(id), user_id uuid references auth.users(id), nome text not null, whatsapp text, email text, plano text default 'VIP Mensal', deve_centavos int not null default 0 check(deve_centavos>=0), pago_centavos int not null default 0 check(pago_centavos>=0), inicio timestamptz default now(), expira timestamptz not null, ativo boolean default false, ativado_em timestamptz, created_at timestamptz default now());
create table public.comprovantes(id uuid primary key default gen_random_uuid(), cliente_id uuid not null references public.clientes(id), admin_id uuid not null references public.profiles(id), pagador_nome text, valor_centavos int not null check(valor_centavos>0), pago_em timestamptz not null, arquivo_path text, status text not null default 'pendente' check(status in ('pendente','aprovado','recusado')), created_at timestamptz default now());
alter table public.profiles enable row level security;
alter table public.admin_config enable row level security;
alter table public.invites enable row level security;
alter table public.clientes enable row level security;
alter table public.comprovantes enable row level security;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.profiles where id=auth.uid() and role='admin') $$;
-- profiles: cada um le o seu; insert so como cliente (admin nunca sozinho)
create policy profiles_select on public.profiles for select using(id=auth.uid());
create policy profiles_insert on public.profiles for insert with check(id=auth.uid() and role='cliente');
create policy profiles_update on public.profiles for update using(id=auth.uid()) with check(id=auth.uid() and role=(select role from public.profiles where id=auth.uid()));
-- admin_config: admin dono gerencia; cliente vinculado le instrucoes/pix do seu admin
create policy config_admin on public.admin_config for all using(admin_id=auth.uid() and public.is_admin()) with check(admin_id=auth.uid() and public.is_admin());
create policy config_cliente_le on public.admin_config for select using(exists(select 1 from public.clientes c where c.admin_id=admin_config.admin_id and c.user_id=auth.uid()));
-- invites: so admin dono
create policy invites_admin on public.invites for all using(admin_id=auth.uid() and public.is_admin()) with check(admin_id=auth.uid() and public.is_admin());
-- clientes: admin ve os dele; cliente ve o seu
create policy clientes_admin on public.clientes for all using(admin_id=auth.uid() and public.is_admin()) with check(admin_id=auth.uid() and public.is_admin());
create policy clientes_proprio on public.clientes for select using(user_id=auth.uid());
-- comprovantes: cliente cria pendente do seu cadastro; admin le/decide os dele
create policy comp_cliente_insert on public.comprovantes for insert with check(status='pendente' and exists(select 1 from public.clientes c where c.id=cliente_id and c.user_id=auth.uid() and c.admin_id=comprovantes.admin_id));
create policy comp_cliente_select on public.comprovantes for select using(exists(select 1 from public.clientes c where c.id=cliente_id and c.user_id=auth.uid()));
create policy comp_admin on public.comprovantes for all using(admin_id=auth.uid() and public.is_admin()) with check(admin_id=auth.uid() and public.is_admin());
/* anon: nenhuma policy + REVOKE explicito. Testar select sem login: deve falhar/vazio. */ revoke all on public.profiles, public.admin_config, public.invites, public.clientes, public.comprovantes from anon; grant select, insert, update, delete on public.profiles, public.admin_config, public.invites, public.clientes, public.comprovantes to authenticated; -- RLS filtra por auth.uid()
