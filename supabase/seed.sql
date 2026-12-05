-- Local development seed (runs on `supabase start` / `supabase db reset`).
-- Group/song sample data and the admins row come from migration 001.
-- This creates the matching Supabase Auth login for local use only:
--   email:    admin@eqosidah.com
--   password: admin12345

DO $$
DECLARE
  uid UUID := gen_random_uuid();
BEGIN
  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated',
    'admin@eqosidah.com', crypt('admin12345', gen_salt('bf')),
    NOW(), '{"provider":"email","providers":["email"]}', '{}',
    NOW(), NOW(), '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  ) VALUES (
    gen_random_uuid(), uid, uid::text,
    jsonb_build_object('sub', uid::text, 'email', 'admin@eqosidah.com', 'email_verified', true),
    'email', NOW(), NOW(), NOW()
  );
END $$;
