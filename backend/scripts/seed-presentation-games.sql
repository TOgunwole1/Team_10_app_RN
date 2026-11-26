-- Seed demo accounts (one per role) and the 15 games shown in the app's
-- presentation layer (src/data/mockData.js) into the backend database.
--
-- Demo logins (all use password: password123). On the login screen, pick the
-- matching role in the role dropdown:
--   Customer  customer@demo.com
--   Creator   creator@demo.com   (owns the 15 games)
--   Admin     admin@demo.com
--
-- Safe to run more than once: accounts, profiles and games are only inserted
-- if missing. Re-running also REPAIRS the demo accounts: it restores their
-- role, password and un-bans / un-deletes them, since public visitors can ban
-- accounts (as admin) or delete the account they're logged into.
--
-- Run on the server:
--   cd ~/igm/backend
--   sudo docker compose exec -T db psql -U app -d appdb -v ON_ERROR_STOP=1 < scripts/seed-presentation-games.sql
--
-- Requires PostgreSQL 13+ (gen_random_uuid() is built in).

BEGIN;

-- Demo accounts. The hash is argon2id of "password123".
CREATE TEMP TABLE demo_accounts (email text, username text, role enum_users_role, display_name text) ON COMMIT DROP;
INSERT INTO demo_accounts VALUES
  ('customer@demo.com', 'democustomer', 'user',    'Demo Customer'),
  ('creator@demo.com',  'democreator',  'creator', 'Demo Creator'),
  ('admin@demo.com',    'demoadmin',    'admin',   'Demo Admin');

-- 1. Create any missing demo accounts.
INSERT INTO users (id, username, email, password_hash, role, settings, created_at, updated_at)
SELECT gen_random_uuid(), d.username, d.email,
       '$argon2id$v=19$m=65536,t=3,p=4$F+Ox0A55J0Szd9VphIXXOg$VxBtVsFFQySSSAlDmr0dEOJcRhKV+pqXNlGTIYEQMSs',
       d.role, '{}'::jsonb, NOW(), NOW()
FROM demo_accounts d
ON CONFLICT (email) DO NOTHING;

-- Repair existing demo accounts: correct role and password, un-ban, un-delete.
UPDATE users u
SET role = d.role,
    password_hash = '$argon2id$v=19$m=65536,t=3,p=4$F+Ox0A55J0Szd9VphIXXOg$VxBtVsFFQySSSAlDmr0dEOJcRhKV+pqXNlGTIYEQMSs',
    banned_at = NULL,
    deleted_at = NULL,
    updated_at = NOW()
FROM demo_accounts d
WHERE u.email = d.email;

-- 2. Public profile for each demo account.
INSERT INTO profiles (id, user_id, display_name, created_at, updated_at)
SELECT gen_random_uuid(), u.id, d.display_name, NOW(), NOW()
FROM users u
JOIN demo_accounts d ON d.email = u.email
ON CONFLICT (user_id) DO NOTHING;

-- 3. The games. Titles, genres and prices match src/data/mockData.js.
--    cover_image_url is left NULL: the cover art is bundled in the app
--    (assets/item-media/...), not hosted by the backend.
INSERT INTO games (id, creator_id, title, description, genre, price, cover_image_url, status, created_at, updated_at)
SELECT gen_random_uuid(), u.id, g.title, g.description, g.genre, g.price, NULL, 'published', NOW(), NOW()
FROM users u
CROSS JOIN (VALUES
  -- Featured
  ('Hollow Knight',        'Explore a vast, ruined insect kingdom in this hand-drawn action adventure.',              'Metroidvania',  14.99),
  ('Stardew Valley',       'Inherit your grandfather''s old farm and build a new life in Pelican Town.',               'Farming Sim',   14.99),
  ('Celeste',              'Help Madeline survive her inner demons on her climb to the top of Celeste Mountain.',      'Platformer',    19.99),
  ('Cuphead',              'A run-and-gun boss rush with hand-drawn 1930s cartoon visuals.',                           'Action',        19.99),
  -- All games
  ('Brotato',              'Fight hordes of aliens as a potato wielding up to six weapons at once.',                   'Bullet Heaven',  4.99),
  ('Dead Cells',           'A roguelite metroidvania with fast, punishing combat and an ever-changing castle.',        'Roguelite',     24.99),
  ('Hyper Light Drifter',  'An action RPG about exploring a beautiful, ruined world full of forgotten technology.',     'Action',        19.99),
  ('Katana ZERO',          'A stylish neo-noir action platformer with instant-death sword combat.',                    'Action',        14.99),
  ('Papers, Please',       'Inspect documents as a border checkpoint officer in a fictional communist state.',         'Strategy',       9.99),
  ('Slay the Spire',       'Build a unique deck and battle your way up an ever-changing spire.',                       'Deckbuilder',   24.99),
  ('Subnautica',           'Survive on an alien ocean planet: gather resources, build bases and explore the depths.',  'Survival',      29.99),
  ('The Binding of Isaac', 'A randomly generated action RPG shooter with heavy roguelike elements.',                   'Roguelite',     14.99),
  ('ULTRAKILL',            'A fast-paced, ultraviolent retro FPS where blood is your health.',                         'Shooter',       24.99),
  ('Undertale',            'An RPG where you don''t have to destroy anyone: every monster can be spared.',             'RPG',            9.99),
  ('Firewatch',            'A mystery set in the Wyoming wilderness, told through a fire lookout''s radio.',            'Narrative',     18.99)
) AS g(title, description, genre, price)
WHERE u.email = 'creator@demo.com'
  AND NOT EXISTS (
    SELECT 1 FROM games existing
    WHERE existing.title = g.title AND existing.creator_id = u.id
  );

COMMIT;

-- Check the result:
SELECT email, role, banned_at IS NULL AND deleted_at IS NULL AS active
FROM users WHERE email LIKE '%@demo.com' ORDER BY role;
SELECT title, genre, price, status FROM games ORDER BY title;
