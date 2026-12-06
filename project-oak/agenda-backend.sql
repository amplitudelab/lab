-- Banco da agenda do Oak (Supabase / Postgres). Rodar uma vez, num projeto só desta agenda.
-- Leitura é pública (a agenda aparece no site). Gravação só pela função agenda_salvar, que confere a chave
-- do painel. A chave nunca fica aqui: o banco guarda só o hash (SHA-256). Para trocar a chave:
--   update public.agenda_chave set hash = encode(extensions.digest('NOVA-CHAVE', 'sha256'), 'hex');

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.agenda (
  id      uuid primary key default gen_random_uuid(),
  data    date not null,
  evento  text not null check (char_length(evento) between 1 and 80),
  cidade  text check (char_length(cidade) <= 60),
  uf      text check (uf ~ '^[A-Z]{2}$'),
  local   text check (char_length(local) <= 80),
  link    text check (link ~ '^https://' and char_length(link) <= 300),
  criado  timestamptz not null default now()
);

create table if not exists public.agenda_chave (hash text not null);

alter table public.agenda enable row level security;
alter table public.agenda_chave enable row level security;

-- Qualquer pessoa lê a agenda; ninguém grava direto (sem política de escrita) e a tabela da chave é fechada.
drop policy if exists agenda_leitura on public.agenda;
create policy agenda_leitura on public.agenda for select to anon, authenticated using (true);
revoke all on public.agenda from anon, authenticated;
grant select on public.agenda to anon, authenticated;
revoke all on public.agenda_chave from anon, authenticated;

create or replace function public.agenda_checar(p_chave text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if p_chave is null or char_length(p_chave) < 20 then perform pg_sleep(1); return false; end if;
  if exists (select 1 from public.agenda_chave where hash = encode(digest(p_chave, 'sha256'), 'hex')) then return true; end if;
  perform pg_sleep(1);   -- freia tentativa de adivinhar
  return false;
end $$;

create or replace function public.agenda_salvar(p_chave text, p_itens jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare n int;
begin
  if not public.agenda_checar(p_chave) then raise exception 'chave invalida'; end if;
  if jsonb_typeof(p_itens) <> 'array' or jsonb_array_length(p_itens) > 200 then raise exception 'lista invalida'; end if;
  delete from public.agenda where true;
  insert into public.agenda (data, evento, cidade, uf, local, link)
  select (x->>'data')::date, x->>'evento', nullif(x->>'cidade', ''), nullif(upper(x->>'uf'), ''), nullif(x->>'local', ''), nullif(x->>'link', '')
  from jsonb_array_elements(p_itens) x;
  get diagnostics n = row_count;
  return jsonb_build_object('ok', true, 'n', n);
end $$;

revoke all on function public.agenda_checar(text) from public;
revoke all on function public.agenda_salvar(text, jsonb) from public;
grant execute on function public.agenda_checar(text) to anon, authenticated;
grant execute on function public.agenda_salvar(text, jsonb) to anon, authenticated;

-- Depois de rodar, grave o hash da chave (gerada à parte, 32+ caracteres):
--   insert into public.agenda_chave (hash) values (encode(extensions.digest('A-CHAVE-AQUI', 'sha256'), 'hex'));
