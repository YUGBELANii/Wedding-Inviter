# The Wedding Edit — Wedding Inviter

A full-stack prototype for personalised wedding invitations and guest management.

## Product experience
- Public landing page at `/` with a visitor-facing product introduction.
- Admin workspace at `/admin` with Supabase email/password authentication.
- Wedding details: couple names, date, venue, address and welcome note.
- Guest Book: single, couple and family invitations, primary WhatsApp number, invitee names and guest count.
- Random private invitation links at `/i/[token]`.
- Invitation preview with wedding details and event schedule.
- Public RSVP submission (accept/decline, attending count and optional note).
- Wedding photo gallery displayed on guest invitations (admin adds public HTTPS image URLs).
- Invitation open counts and last-opened timestamps.
- Manual delivery status tracking (draft/shared) for WhatsApp handoff.\n- Wedding photo gallery displayed on guest invitations (admin adds public HTTPS image URLs).\n- Invitation open counts and last-opened timestamps.\n- Manual delivery status tracking (draft/shared) for WhatsApp handoff.
- CSV import in the admin workspace.
- Copy link and manual WhatsApp share actions.
- Duplicate invitee-name prevention per wedding at database level.

## Stack
- Next.js App Router + TypeScript
- Supabase Auth + Postgres + RLS + RPC
- Vercel deployment

## CSV format
Use a header row with these columns:
`type,recipient_label,names,phone,guest_count`

Example:
```csv
type,recipient_label,names,phone,guest_count
single,Rahul Sharma,Rahul Sharma,+919876543210,1
couple,Anaya and Karan,Anaya|Karan,+919876543211,2
family,The Patil Family,Mr Patil|Mrs Patil|Aarav,+919876543212,4
```
Use a vertical bar between invitee names. The importer skips the header row.

## Environment
Set:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the Supabase publishable key is also accepted)

Copy `.env.example` to `.env.local`, install dependencies and run `npm run dev`.

## Backend
The database migration `wedding_inviter_public_frontend_and_rsvp` adds the event schedule, RSVP response fields, a duplicate invitee-name trigger, a public invitation lookup RPC and a token-scoped RSVP RPC. Wedding and event management remain protected by owner-based RLS. Public invitation RPCs expose only invitation display fields and are callable by token.

## Prototype limitations
- WhatsApp sharing opens a prefilled message; it does not send messages automatically. Automated sending and delivery receipts require WhatsApp Business Cloud API setup, opt-in and approved templates.
- CSV import expects the documented column order and simple comma-separated fields; names within the names field are separated by |.\n- Gallery images are URL-based in this prototype; direct file uploads and storage lifecycle management are not included.\n- Open counts are page-load counts, not unique visitors. Refreshing or reopening a link increments the count.\n- Delivery status is manually marked by the admin and does not prove WhatsApp delivery or read receipt.
- The duplicate-name guard compares normalised names within one wedding. It does not yet use a separate canonical guest identity/contact table, so names that differ in spelling can still be entered as separate people.
- RSVP is token-based. Anyone holding the private link can submit or update that invitation’s response.
- This is a functional prototype, not a production launch: add rate limiting, monitoring, stronger contact validation and a security review before public rollout.
