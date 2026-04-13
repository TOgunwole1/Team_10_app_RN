// One-shot demo seeder: creates a creator + 5 published trailers with public MP4s.
// Usage: node scripts/seed-demo.js
const { sequelize, User, Game, Trailer } = require('../models');
const argon2 = require('argon2');

// Public domain MP4 samples that actually work (probed Apr 2026).
// samplelib.com clips are CC0; w3schools mov_bbb is the Big Buck Bunny excerpt.
const CLIPS = [
  'https://download.samplelib.com/mp4/sample-5s.mp4',
  'https://download.samplelib.com/mp4/sample-10s.mp4',
  'https://download.samplelib.com/mp4/sample-15s.mp4',
  'https://download.samplelib.com/mp4/sample-20s.mp4',
  'https://download.samplelib.com/mp4/sample-30s.mp4',
  'https://www.w3schools.com/html/mov_bbb.mp4',
];

const POSTER = 'https://picsum.photos/seed/';

const SAMPLES = [
  { game: { title: 'Neon Drift',      genre: 'Racing',       description: 'Synthwave arcade racer set in a neon-drenched megacity.' }, trailer: { title: 'Neon Drift — Launch Trailer' } },
  { game: { title: 'Hollow Depths',   genre: 'Metroidvania', description: 'Atmospheric 2D exploration through forgotten ruins.' },     trailer: { title: 'Hollow Depths — Gameplay' } },
  { game: { title: 'Pixel Forge',     genre: 'Simulation',   description: 'Cozy blacksmith sim with deep crafting systems.' },         trailer: { title: 'Pixel Forge — Reveal' } },
  { game: { title: 'Starbound Saga',  genre: 'RPG',          description: 'Space opera RPG with hand-painted vistas.' },               trailer: { title: 'Starbound Saga — Cinematic' } },
  { game: { title: 'Gravity Well',    genre: 'Puzzle',       description: 'Physics puzzle platformer about bending gravity.' },        trailer: { title: 'Gravity Well — Announce' } },
  { game: { title: 'Iron Vanguard',   genre: 'Strategy',     description: 'Real-time mech tactics in a war-torn future.' },            trailer: { title: 'Iron Vanguard — Reveal' } },
  { game: { title: 'Lantern Lake',    genre: 'Adventure',    description: 'A folklore mystery told through hand-drawn vignettes.' },   trailer: { title: 'Lantern Lake — Story Trailer' } },
  { game: { title: 'Echo Bloom',      genre: 'Action',       description: 'Fast-paced rhythm-based combat in a bioluminescent world.' },trailer: { title: 'Echo Bloom — Combat Showcase' } },
  { game: { title: 'Steel Horizon',   genre: 'Shooter',      description: 'Tactical FPS set on a doomed orbital station.' },           trailer: { title: 'Steel Horizon — Cinematic' } },
  { game: { title: 'Wildline Rally',  genre: 'Racing',       description: 'Off-road rally with dynamic weather and terrain.' },        trailer: { title: 'Wildline Rally — Gameplay' } },
  { game: { title: 'Drift Theory',    genre: 'Racing',       description: 'Pure drifting sim built by ex-rally engineers.' },          trailer: { title: 'Drift Theory — Showcase' } },
  { game: { title: 'Bullrun Legends', genre: 'Open World',   description: 'Cross-continent road trip with crew co-op.' },              trailer: { title: 'Bullrun Legends — Announce' } },
].map((s, i) => ({
  game: s.game,
  trailer: {
    title: s.trailer.title,
    videoUrl: CLIPS[i % CLIPS.length],
    thumbnailUrl: `${POSTER}${encodeURIComponent(s.game.title)}/640/360`,
  },
}));

(async () => {
  try {
    await sequelize.authenticate();

    const passwordHash = await argon2.hash('password123', { type: argon2.argon2id });
    const [creator] = await User.findOrCreate({
      where: { email: 'creator@demo.com' },
      defaults: {
        email: 'creator@demo.com',
        username: 'democreator',
        passwordHash,
        role: 'creator',
      },
    });

    for (const s of SAMPLES) {
      const [game] = await Game.findOrCreate({
        where: { title: s.game.title, creatorId: creator.id },
        defaults: { ...s.game, creatorId: creator.id, status: 'published' },
      });
      await Trailer.findOrCreate({
        where: { title: s.trailer.title, gameId: game.id },
        defaults: {
          ...s.trailer,
          gameId: game.id,
          status: 'published',
          durationSeconds: 30,
          durationMs: 30000,
          mp4Url: s.trailer.videoUrl,
          posterUrl: s.trailer.thumbnailUrl,
        },
      });
    }

    const count = await Trailer.count({ where: { status: 'published' } });
    console.log(`Seed complete. Published trailers: ${count}`);
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    console.error(err.stack);
    process.exit(1);
  }
})();
