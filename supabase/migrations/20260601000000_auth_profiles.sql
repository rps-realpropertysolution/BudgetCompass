-- ============================================================================
-- Budget Compass — base de autenticação (profiles + papéis)
-- Estrutura mínima para o login. Rodar quando o Supabase for conectado.
-- (No futuro, adicionar aqui as tabelas de estudos de budget para sair do
--  localStorage e ter histórico/compartilhamento — ver README, melhoria #1.)
-- ============================================================================

do $$ begin
  create type public.app_role as enum ('diretoria', 'gestor', 'sindico');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  nome text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, nome)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'nome', split_part(new.email, '@', 1)));
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

drop policy if exists "user le proprio profile" on public.profiles;
create policy "user le proprio profile" on public.profiles
  for select to authenticated using (id = auth.uid());
drop policy if exists "user atualiza proprio profile" on public.profiles;
create policy "user atualiza proprio profile" on public.profiles
  for update to authenticated using (id = auth.uid());
drop policy if exists "user le proprios roles" on public.user_roles;
create policy "user le proprios roles" on public.user_roles
  for select to authenticated using (user_id = auth.uid());
