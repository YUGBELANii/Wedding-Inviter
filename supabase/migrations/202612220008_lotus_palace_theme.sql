-- Add The Lotus Palace as a selectable per-wedding theme.
alter table public.weddings drop constraint if exists weddings_theme_key_check;
alter table public.weddings add constraint weddings_theme_key_check
  check (theme_key in ('royal-burgundy','grand-indian','lotus-palace'));
