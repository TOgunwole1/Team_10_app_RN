-- Games + trailers for the Discover (FYP) feed.
--
-- HOW TO USE
--   1. In the "PASTE TRAILER LINKS HERE" section below, replace PASTE_LINK_HERE
--      with a link for each game.
--      - Either a YouTube link (youtube.com/watch?v=..., youtu.be/..., /shorts/...),
--        shown with YouTube's embedded player, or a direct video file such as
--        https://example.com/trailer.mp4.
--      - YouTube videos must allow embedding (most official trailers do).
--      - Leave PASTE_LINK_HERE as-is to add the game without a trailer for now.
--   2. The second link on each line is optional: an image (poster) shown before
--      the video starts. Leave it as '' if you don't have one.
--   3. Run on the server (after seed-presentation-games.sql, which creates the
--      creator@demo.com account that owns these games):
--        cd ~/igm/backend
--        sudo docker compose exec -T db psql -U app -d appdb -v ON_ERROR_STOP=1 < scripts/seed-trailers.sql
--
-- Safe to re-run: games are created once, each game gets one trailer, and
-- running again updates the trailer links.

BEGIN;

CREATE TEMP TABLE trailer_links (game_title text, video_url text, poster_url text) ON COMMIT DROP;

-- =============================================================================
-- PASTE TRAILER LINKS HERE
--               game                          trailer link (YouTube or .mp4)                poster image (optional)
-- =============================================================================
INSERT INTO trailer_links (game_title, video_url, poster_url) VALUES
  -- Official uploads from each developer's YouTube channel (embedding allowed):
  --   Hades                     "Hades - v1.0 Gameplay Showcase"               Supergiant Games
  --   Ori and the Blind Forest  "Ori and the Blind Forest - Launch Trailer"    Moon Studios
  --   Shovel Knight             "Shovel Knight Release Trailer!"               Yacht Club Games
  --   Spelunky 2                "Spelunky 2 - Launch Trailer (Steam and PS4)"  MossmouthGames
  ('Hades',                     'https://www.youtube.com/watch?v=YZZFlcE0fWE',  ''),
  ('Ori and the Blind Forest',  'https://www.youtube.com/watch?v=uDt-5mLafqk',  ''),
  ('Shovel Knight',             'https://www.youtube.com/watch?v=SgnD4WRzgjI',  ''),
  ('Spelunky 2',                'https://www.youtube.com/watch?v=AA75OACyL78',  '');
-- =============================================================================

-- Game details (title, genre, price, description). Prices are approximate.
CREATE TEMP TABLE new_games (title text, genre text, price numeric, description text) ON COMMIT DROP;
INSERT INTO new_games (title, genre, price, description) VALUES
  ('Hades',                    'Roguelite',     24.99, 'Battle out of the Underworld as the immortal Prince Zagreus in this rogue-like dungeon crawler.'),
  ('Ori and the Blind Forest', 'Metroidvania',  19.99, 'A hand-painted platform adventure about a guardian spirit restoring a dying forest.'),
  ('Shovel Knight',            'Platformer',    39.99, 'A retro-style action platformer starring a knight armed with a shovel.'),
  ('Spelunky 2',               'Roguelite',     19.99, 'Explore randomly generated caves on the Moon in this challenging roguelike platformer.');

-- Treat the placeholder as "no link yet".
UPDATE trailer_links SET video_url = '' WHERE video_url = 'PASTE_LINK_HERE';

-- 1. Create any games that don't exist yet (owned by creator@demo.com).
INSERT INTO games (id, creator_id, title, description, genre, price, cover_image_url, status, created_at, updated_at)
SELECT gen_random_uuid(), u.id, n.title, n.description, n.genre, n.price, NULL, 'published', NOW(), NOW()
FROM new_games n
CROSS JOIN users u
WHERE u.email = 'creator@demo.com'
  AND NOT EXISTS (SELECT 1 FROM games g WHERE g.title = n.title);

-- 2. Update links on trailers that already exist (one trailer per game, titled "<game> Trailer").
UPDATE trailers t
SET video_url  = l.video_url,
    mp4_url    = l.video_url,
    poster_url = NULLIF(l.poster_url, ''),
    thumbnail_url = NULLIF(l.poster_url, ''),
    status     = 'published',
    updated_at = NOW()
FROM trailer_links l
JOIN games g ON g.title = l.game_title
WHERE t.game_id = g.id
  AND t.title = l.game_title || ' Trailer'
  AND l.video_url <> '';

-- 3. Create trailers for games that don't have one yet.
INSERT INTO trailers (id, game_id, title, video_url, mp4_url, poster_url, thumbnail_url, status, created_at, updated_at)
SELECT gen_random_uuid(), g.id, l.game_title || ' Trailer', l.video_url, l.video_url,
       NULLIF(l.poster_url, ''), NULLIF(l.poster_url, ''), 'published', NOW(), NOW()
FROM trailer_links l
JOIN games g ON g.title = l.game_title
WHERE l.video_url <> ''
  AND NOT EXISTS (
    SELECT 1 FROM trailers t
    WHERE t.game_id = g.id AND t.title = l.game_title || ' Trailer'
  );

-- Warnings.
SELECT 'creator@demo.com not found: run seed-presentation-games.sql first' AS "WARNING"
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'creator@demo.com');

SELECT l.game_title AS "TRAILER LINK FOR UNKNOWN GAME (check spelling)"
FROM trailer_links l
LEFT JOIN games g ON g.title = l.game_title
WHERE g.id IS NULL AND l.video_url <> '';

COMMIT;

-- Check the result (all games, with their trailer if they have one):
SELECT g.title AS game, g.genre, g.price, t.status AS trailer, t.video_url
FROM games g
LEFT JOIN trailers t ON t.game_id = g.id
ORDER BY g.title;
