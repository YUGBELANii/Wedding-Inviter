-- Wedding Functions Manager: richer event details and explicit wedding timezone.
alter table public.weddings
  add column if not exists timezone text not null default 'Asia/Kolkata';
alter table public.weddings drop constraint if exists weddings_timezone_check;
alter table public.weddings add constraint weddings_timezone_check
  check (timezone in ('Asia/Kolkata','Asia/Dubai','Asia/Singapore','Europe/London','America/New_York','America/Los_Angeles'));

alter table public.wedding_events
  add column if not exists event_type text not null default 'custom',
  add column if not exists ends_at timestamptz,
  add column if not exists is_all_day boolean not null default false;
alter table public.wedding_events drop constraint if exists wedding_events_event_type_check;
alter table public.wedding_events add constraint wedding_events_event_type_check
  check (event_type in ('engagement','haldi','mehendi','sangeet','cocktail','wedding','reception','custom'));
alter table public.wedding_events drop constraint if exists wedding_events_time_range_check;
alter table public.wedding_events add constraint wedding_events_time_range_check
  check (starts_at is null or ends_at is null or ends_at > starts_at);
create index if not exists wedding_events_schedule_idx
  on public.wedding_events (wedding_id, starts_at, sort_order);

drop function if exists public.get_public_invitation(text);
create function public.get_public_invitation(invitation_token text)
returns table (
  recipient_label text, invitee_names text[], group_type text, guest_count integer,
  rsvp_status text, rsvp_guest_count integer, rsvp_note text,
  partner_one text, partner_two text, wedding_date date, venue_name text,
  venue_address text, welcome_note text, wedding_timezone text, events jsonb, gallery jsonb
)
language plpgsql volatile security definer set search_path = ''
as $$
begin
  update public.invitations set open_count = open_count + 1, last_opened_at = now()
  where token = invitation_token;
  return query
  select i.recipient_label, i.invitee_names, i.group_type, i.guest_count,
    i.rsvp_status, i.rsvp_guest_count, i.rsvp_note,
    w.partner_one, w.partner_two, w.wedding_date, w.venue_name,
    w.venue_address, w.welcome_note, w.timezone,
    coalesce((select jsonb_agg(jsonb_build_object(
      'title',e.title,'event_type',e.event_type,'starts_at',e.starts_at,
      'ends_at',e.ends_at,'is_all_day',e.is_all_day,
      'venue_name',e.venue_name,'description',e.description
    ) order by e.starts_at nulls last,e.sort_order) from public.wedding_events e where e.wedding_id=w.id),'[]'::jsonb),
    coalesce((select jsonb_agg(jsonb_build_object(
      'image_url',g.image_url,'caption',g.caption
    ) order by g.sort_order,g.created_at) from public.wedding_gallery g where g.wedding_id=w.id),'[]'::jsonb)
  from public.invitations i join public.weddings w on w.id=i.wedding_id
  where i.token=invitation_token limit 1;
end;
$$;
revoke all on function public.get_public_invitation(text) from public;
grant execute on function public.get_public_invitation(text) to anon, authenticated;
