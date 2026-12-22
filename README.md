# Wedding Inviter

A first prototype for personalised wedding invitations and guest management.

## Stack
- Next.js App Router + TypeScript
- Supabase Auth, Postgres and Row Level Security
- Private random invitation tokens

## Included
- Admin sign-up and sign-in
- One wedding workspace per admin account (prototype constraint)
- Guest Book entries for single guests, couples and families
- One shared private link per invitation group
- Public invitation preview via token
- Copy invitation link for manual WhatsApp sharing

## Setup
1. Copy `.env.example` to `.env.local`.
2. Add your Supabase URL and publishable key.
3. Run `npm install` and `npm run dev`.
4. Create an admin account, then create wedding details and add invitees.

## Database
The `initial_wedding_inviter_schema` migration is applied to the connected Supabase project. RLS restricts wedding and invitation management to the signed-in owner. Public pages use a narrow RPC that returns only invitation display fields for a matching token.

## Not included yet
WhatsApp Cloud API sending, RSVP submission, CSV import, event schedule/gallery, multiple weddings per account UI.
