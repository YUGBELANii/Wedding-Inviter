-- Applied to the connected Supabase project as wedding_inviter_public_frontend_and_rsvp.
create table if not exists public.wedding_events (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 100),
  starts_at timestamptz,
  venue_name text,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.wedding_events enable row level security;
drop policy if exists "Owners manage wedding events" on public.wedding_events;
create policy "Owners manage wedding events" on public.wedding_events
for all to authenticated
using (exists (select 1 from public.weddings w where w.id = wedding_id and w.owner_id = (select auth.uid())))
with check (exists (select 1 from public.weddings w where w.id = wedding_id and w.owner_id = (select auth.uid())));
grant select, insert, update, delete on public.wedding_events to authenticated;
alter table public.invitations add column if not exists rsvp_guest_count integer, add column if not exists rsvp_note text;
alter table public.invitations drop constraint if exists invitations_rsvp_guest_count_check;
alter table public.invitations add constraint invitations_rsvp_guest_count_check check (rsvp_guest_count is null or (rsvp_guest_count >= 0 and rsvp_guest_count <= guest_count));
alter table public.invitations drop constraint if exists invitations_guest_count_covers_named_invitees;
alter table public.invitations add constraint invitations_guest_count_covers_named_invitees check (guest_count >= cardinality(invitee_names));
create or replace function public.prevent_duplicate_invitee_names()
returns trigger language plpgsql set search_path = '' as $$
declare duplicate_name text;
begin
  perform pg_advisory_xact_lock(hashtext(new.wedding_id::text));
  select normalized_name into duplicate_name from (
    select lower(regexp_replace(trim(name), '[[:space:]]+', ' ', 'g')) normalized_name
    from unnest(coalesce(new.invitee_names, array[]::text[])) name
    where trim(name) <> '' group by lower(regexp_replace(trim(name), '[[:space:]]+', ' ', 'g')) having count(*) > 1
  ) d limit 1;
  if duplicate_name is not null then raise exception 'Duplicate person in this invitation: %', duplicate_name using errcode = '23505'; end if;
  select lower(regexp_replace(trim(new_name), '[[:space:]]+', ' ', 'g')) into duplicate_name
  from unnest(coalesce(new.invitee_names, array[]::text[])) new_name
  where trim(new_name) <> '' and exists (
    select 1 from public.invitations existing cross join lateral unnest(existing.invitee_names) old_name
    where existing.wedding_id = new.wedding_id and existing.id is distinct from new.id
    and lower(regexp_replace(trim(old_name), '[[:space:]]+', ' ', 'g')) = lower(regexp_replace(trim(new_name), '[[:space:]]+', ' ', 'g'))
  ) limit 1;
  if duplicate_name is not null then raise exception 'This person already has an invitation for this wedding: %', duplicate_name using errcode = '23505'; end if;
  return new;
end; $$;
drop trigger if exists invitations_prevent_duplicate_names on public.invitations;
create trigger invitations_prevent_duplicate_names before insert or update of wedding_id, invitee_names on public.invitations for each row execute function public.prevent_duplicate_invitee_names();
drop function if exists public.get_public_invitation(text);
create function public.get_public_invitation(invitation_token text)
returns table (recipient_label text, invitee_names text[], group_type text, guest_count integer, rsvp_status text, rsvp_guest_count integer, rsvp_note text, partner_one text, partner_two text, wedding_date date, venue_name text, venue_address text, welcome_note text, events jsonb)
language sql stable security definer set search_path = '' as $$
  select i.recipient_label,i.invitee_names,i.group_type,i.guest_count,i.rsvp_status,i.rsvp_guest_count,i.rsvp_note,w.partner_one,w.partner_two,w.wedding_date,w.venue_name,w.venue_address,w.welcome_note,
  coalesce((select jsonb_agg(jsonb_build_object('title',e.title,'starts_at',e.starts_at,'venue_name',e.venue_name,'description',e.description) order by e.sort_order,e.starts_at) from public.wedding_events e where e.wedding_id=w.id),'[]'::jsonb)
  from public.invitations i join public.weddings w on w.id=i.wedding_id where i.token=invitation_token limit 1;
$$;
revoke all on function public.get_public_invitation(text) from public;
grant execute on function public.get_public_invitation(text) to anon, authenticated;
create or replace function public.submit_public_rsvp(invitation_token text,response_status text,attending_count integer default null,guest_note text default null)
returns table (rsvp_status text,rsvp_guest_count integer,rsvp_note text)
language plpgsql security definer set search_path = '' as $$
begin
  if response_status not in ('accepted','declined') then raise exception 'Invalid RSVP response.' using errcode='22023'; end if;
  if guest_note is not null and length(guest_note)>500 then raise exception 'Note must be 500 characters or fewer.' using errcode='22023'; end if;
  return query update public.invitations i set rsvp_status=response_status,rsvp_guest_count=case when response_status='accepted' then coalesce(attending_count,i.guest_count) else 0 end,rsvp_note=nullif(trim(guest_note),'')
  where i.token=invitation_token and (response_status='declined' or coalesce(attending_count,i.guest_count) between 1 and i.guest_count)
  returning i.rsvp_status,i.rsvp_guest_count,i.rsvp_note;
  if not found then raise exception 'Invitation not found or guest count is invalid.' using errcode='22023'; end if;
end; $$;
revoke all on function public.submit_public_rsvp(text,text,integer,text) from public;
grant execute on function public.submit_public_rsvp(text,text,integer,text) to anon, authenticated;