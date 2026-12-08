create table if not exists public.records (id text primary key, kind text not null, owner text not null, body text not null);
create index if not exists records_kind_owner on public.records(kind,owner);
alter table public.records enable row level security;
revoke all on public.records from public, anon, authenticated;
grant select,insert,update,delete on public.records to service_role;
