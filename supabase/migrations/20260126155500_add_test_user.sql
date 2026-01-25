-- Insert a test user into auth.users and UPDATE the automatically created profile
BEGIN;

-- Generate a random UUID for the user
WITH new_user AS (
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud)
  VALUES (
    gen_random_uuid(),
    'test_user_2@example.com', -- Changed email to avoid conflict if previous partial insert succeeded (though transaction should have rolled back)
    crypt('password123', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"テストユーザー 花子"}',
    now(),
    now(),
    'authenticated',
    'authenticated'
  )
  RETURNING id
)
-- Update the profile that was automatically created by the trigger
UPDATE public.profiles
SET 
  role = 'client',
  company_name = '株式会社テストカンパニー',
  display_name = 'テストユーザー 花子'
WHERE id IN (SELECT id FROM new_user);

COMMIT;
