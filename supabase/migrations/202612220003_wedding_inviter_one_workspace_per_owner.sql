-- Applied to the connected Supabase project as wedding_inviter_one_workspace_per_owner.
create unique index if not exists weddings_one_workspace_per_owner on public.weddings(owner_id);
