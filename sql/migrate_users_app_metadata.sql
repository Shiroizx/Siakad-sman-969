-- 1. Migrate existing users role from raw_user_meta_data to raw_app_meta_data
UPDATE auth.users
SET raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', raw_user_meta_data->>'role')
WHERE raw_user_meta_data->>'role' IS NOT NULL;

-- 2. Update jwt_is_siswa() function to check app_metadata instead of user_metadata
create or replace function public.jwt_is_siswa()
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select
    coalesce((auth.jwt()->'app_metadata'->>'role'), '') = 'siswa'
    or coalesce((auth.jwt()->>'email'), '') ilike '%@siswa.sman969.sch.id';
$$;
