-- Private owner-managed wedding media with public read access for invitation pages.
alter table public.weddings
  add column if not exists background_audio_url text,
  add column if not exists background_audio_path text;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('wedding-assets','wedding-assets',true,15728640,
  array['image/jpeg','image/png','image/webp','image/gif','image/avif','audio/mpeg','audio/mp4','audio/aac','audio/ogg','audio/wav','audio/x-wav'])
on conflict (id) do update set public=true,file_size_limit=15728640,
  allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "Wedding assets are publicly readable" on storage.objects;
create policy "Wedding assets are publicly readable"
on storage.objects for select to public
using (bucket_id='wedding-assets');

drop policy if exists "Wedding owners upload their assets" on storage.objects;
create policy "Wedding owners upload their assets"
on storage.objects for insert to authenticated
with check (
  bucket_id='wedding-assets'
  and exists (
    select 1 from public.weddings w
    where w.id::text=(storage.foldername(name))[1]
      and w.owner_id=(select auth.uid())
  )
);

drop policy if exists "Wedding owners delete their assets" on storage.objects;
create policy "Wedding owners delete their assets"
on storage.objects for delete to authenticated
using (
  bucket_id='wedding-assets'
  and exists (
    select 1 from public.weddings w
    where w.id::text=(storage.foldername(name))[1]
      and w.owner_id=(select auth.uid())
  )
);

drop function if exists public.get_public_invitation(text);
create function public.get_public_invitation(invitation_token text)
returns table (
  recipient_label text, invitee_names text[], group_type text, guest_count integer,
  rsvp_status text, rsvp_guest_count integer, rsvp_note text,
  partner_one text, partner_two text, wedding_date date, venue_name text,
  venue_address text, welcome_note text, wedding_timezone text,
  background_audio_url text, events jsonb, gallery jsonb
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
    w.venue_address, w.welcome_note, w.timezone, w.background_audio_url,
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
