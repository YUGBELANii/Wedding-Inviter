-- Applied to the connected Supabase project as wedding_inviter_gallery_and_invitation_analytics.
create table if not exists public.wedding_gallery (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  image_url text not null check (image_url ~ '^https://'),
  caption text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.wedding_gallery enable row level security;
drop policy if exists "Owners manage wedding gallery" on public.wedding_gallery;
create policy "Owners manage wedding gallery" on public.wedding_gallery
for all to authenticated
using (exists (select 1 from public.weddings w where w.id = wedding_id and w.owner_id = (select auth.uid())))
with check (exists (select 1 from public.weddings w where w.id = wedding_id and w.owner_id = (select auth.uid())));
grant select, insert, update, delete on public.wedding_gallery to authenticated;
alter table public.invitations
  add column if not exists open_count integer not null default 0,
  add column if not exists last_opened_at timestamptz,
  add column if not exists delivery_status text not null default 'draft',
  add column if not exists shared_at timestamptz;
alter table public.invitations drop constraint if exists invitations_open_count_check;
alter table public.invitations add constraint invitations_open_count_check check (open_count >= 0);
alter table public.invitations drop constraint if exists invitations_delivery_status_check;
alter table public.invitations add constraint invitations_delivery_status_check check (delivery_status in ('draft','shared'));
drop function if exists public.get_public_invitation(text);
create function public.get_public_invitation(invitation_token text)
returns table (
  recipient_label text, invitee_names text[], group_type text, guest_count integer,
  rsvp_status text, rsvp_guest_count integer, rsvp_note text,
  partner_one text, partner_two text, wedding_date date, venue_name text,
  venue_address text, welcome_note text, events jsonb, gallery jsonb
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
    w.venue_address, w.welcome_note,
    coalesce((select jsonb_agg(jsonb_build_object(
      'title',e.title,'starts_at',e.starts_at,'venue_name',e.venue_name,'description',e.description
    ) order by e.sort_order,e.starts_at) from public.wedding_events e where e.wedding_id=w.id),'[]'::jsonb),
    coalesce((select jsonb_agg(jsonb_build_object(
      'image_url',g.image_url,'caption',g.caption
    ) order by g.sort_order,g.created_at) from public.wedding_gallery g where g.wedding_id=w.id),'[]'::jsonb)
  from public.invitations i join public.weddings w on w.id=i.wedding_id
  where i.token=invitation_token limit 1;
end;
$$;
revoke all on function public.get_public_invitation(text) from public;
grant execute on function public.get_public_invitation(text) to anon, authenticated;
