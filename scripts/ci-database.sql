-- Minimal hosted-platform objects needed by the directory migrations in isolated tests.
create role anon nologin;
create role authenticated nologin;
create schema storage;
create table storage.buckets(id text primary key, name text, public boolean, allowed_mime_types text[]);
create table storage.objects(bucket_id text, name text);
alter table storage.objects enable row level security;
create function public.rls_auto_enable() returns event_trigger language plpgsql as $$ begin return; end; $$;
