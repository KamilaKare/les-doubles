-- Les Doubles • exécuter dans le SQL Editor Supabase. Ne touche pas à Secret Santa.
begin;
create schema if not exists doubles_private;
revoke all on schema doubles_private from public, anon, authenticated;
grant usage on schema doubles_private to service_role;
create table if not exists doubles_private.games (
  code text primary key, revision bigint not null default 1,
  data jsonb not null, expires timestamptz not null default now()+interval '24 hours'
);
create table if not exists doubles_private.online (
  room text references doubles_private.games(code) on delete cascade,
  player text, seen timestamptz not null default now(), primary key(room,player)
);
create table if not exists doubles_private.hits (
  label text primary key, n integer not null, until_at timestamptz not null
);
alter table doubles_private.games enable row level security;
alter table doubles_private.online enable row level security;
alter table doubles_private.hits enable row level security;
revoke all on all tables in schema doubles_private from public,anon,authenticated;
grant select,insert,update,delete on all tables in schema doubles_private to service_role;

-- Écriture atomique si la version lue n'a pas changé entre-temps.
create or replace function public.ld_save(k text,v bigint,d jsonb)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
  if v=0 then
    insert into doubles_private.games(code,data) values(k,d) on conflict do nothing;
  elsif d is null then
    delete from doubles_private.games where code=k and revision=v;
  else
    update doubles_private.games set data=d, revision=revision+1
      where code=k and revision=v and expires>now();
  end if;
  return found;
end $$;

create or replace function public.ld_read(k text,who text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare g doubles_private.games;
begin
  select * into g from doubles_private.games where code=k and expires>now();
  if not found then return null; end if;
  if who<>'' and (g.data->'people') ? who then
    insert into doubles_private.online as o(room,player) values(k,who)
      on conflict(room,player) do update set seen=now() where o.seen<now()-interval '10 seconds';
  end if;
  return jsonb_build_object('g',g.data,'v',g.revision,'online',
    coalesce((select jsonb_agg(player) from doubles_private.online where room=k and seen>now()-interval '40 seconds'),'[]'::jsonb));
end $$;

create or replace function public.ld_limit(bucket text,cap integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare count_hits integer;
begin
  delete from doubles_private.hits where until_at<=now();
  delete from doubles_private.games where expires<=now();
  insert into doubles_private.hits as h values(bucket,1,now()+interval '1 minute')
    on conflict(label) do update set n=h.n+1 returning n into count_hits;
  return count_hits<=cap;
end $$;
revoke all on function public.ld_save(text,bigint,jsonb), public.ld_read(text,text),public.ld_limit(text,integer) from public,anon,authenticated;
grant execute on function public.ld_save(text,bigint,jsonb), public.ld_read(text,text),public.ld_limit(text,integer) to service_role;
notify pgrst,'reload schema';
commit;
