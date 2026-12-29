create extension if not exists pgcrypto;

create table if not exists public.approved_people (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  name_normalized text not null,
  role text not null check (role in ('owner', 'manager', 'staff')),
  pin_hash text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint approved_people_name_role_unique unique (name_normalized, role)
);

create table if not exists public.login_attempts (
  name_normalized text not null,
  role text not null check (role in ('owner', 'manager', 'staff')),
  failed_count integer not null default 0 check (failed_count >= 0),
  locked_until timestamptz,
  updated_at timestamptz not null default now(),
  constraint login_attempts_identity_primary primary key (name_normalized, role)
);

alter table public.approved_people enable row level security;
alter table public.login_attempts enable row level security;

revoke all on table public.approved_people from anon, authenticated;
revoke all on table public.login_attempts from anon, authenticated;
revoke all on table public.approved_people from public;
revoke all on table public.login_attempts from public;

create or replace function public.verify_approved_person(
  p_name text,
  p_role text,
  p_pin text
)
returns table (
  ok boolean,
  person_id uuid,
  display_name text,
  role text
)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_name text;
  v_attempt record;
  v_person record;
  v_now timestamptz := now();
begin
  v_name := regexp_replace(lower(btrim(coalesce(p_name, ''))), '\s+', ' ', 'g');

  if p_role is null
     or p_role not in ('owner', 'manager', 'staff')
     or p_pin is null
     or p_pin !~ '^\d{6}$' then
    return query select false, null::uuid, null::text, null::text;
    return;
  end;

  insert into public.login_attempts (name_normalized, role, failed_count, locked_until, updated_at)
  values (v_name, p_role, 0, null, v_now)
  on conflict (name_normalized, role) do nothing;

  select failed_count, locked_until
  into v_attempt
  from public.login_attempts
  where name_normalized = v_name and role = p_role
  for update;

  if v_attempt.locked_until is not null and v_attempt.locked_until > v_now then
    return query select false, null::uuid, null::text, null::text;
    return;
  end if;

  if v_attempt.locked_until is not null and v_attempt.locked_until <= v_now then
    update public.login_attempts
    set failed_count = 0, locked_until = null, updated_at = v_now
    where name_normalized = v_name and role = p_role;
    v_attempt.failed_count := 0;
  end if;

  select id, display_name, role, pin_hash, active
  into v_person
  from public.approved_people
  where name_normalized = v_name
    and role = p_role
    and active = true;

  if v_person.id is not null
     and crypt(p_pin, v_person.pin_hash) = v_person.pin_hash then
    delete from public.login_attempts
    where name_normalized = v_name and role = p_role;
    return query select true, v_person.id, v_person.display_name, v_person.role;
    return;
  end;

  if v_attempt.failed_count + 1 >= 5 then
    update public.login_attempts
    set failed_count = 5,
        locked_until = v_now + interval '15 minutes',
        updated_at = v_now
    where name_normalized = v_name and role = p_role;
  else
    update public.login_attempts
    set failed_count = v_attempt.failed_count + 1,
        updated_at = v_now
    where name_normalized = v_name and role = p_role;
  end if;

  return query select false, null::uuid, null::text, null::text;
end;
$$;

revoke execute on function public.verify_approved_person(text, text, text) from public, anon, authenticated;
grant execute on function public.verify_approved_person(text, text, text) to service_role;

-- Template only. Replace placeholders before running.
-- insert into public.approved_people
--   (display_name, name_normalized, role, pin_hash)
-- values
--   ('DISPLAY_NAME', 'normalized display name', 'owner',
--    crypt('REPLACE_WITH_6_DIGIT_PIN', gen_salt('bf', 12)));
