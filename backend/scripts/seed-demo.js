// One-shot demo seeder: creates a creator + 5 published trailers with public MP4s.
// Usage: node scripts/seed-demo.js
const { sequelize, User, Game, Trailer } = require('../models');
const argon2 = require('argon2');

const SAMPLES = [
  {
    game: { title: 'Neon Drift', genre: 'Racing', description: 'Synthwave arcade racer.', priceCents: 1999 },
    trailer: {
      title: 'Neon Drift — Launch Trailer',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      thumbnailUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg',
    },
  },
  {
    game: { title: 'Hollow Depths', genre: 'Metroidvania', description: 'Atmospheric 2D exploration.', priceCents: 2499 },
    trailer: {
      title: 'Hollow Depths — Gameplay',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      thumbnailUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ElephantsDream.jpg',
    },
  },
  {
    game: { title: 'Pixel Forge', genre: 'Simulation', description: 'Cozy blacksmith sim.', priceCents: 1499 },
    trailer: {
      title: 'Pixel Forge — Reveal',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      thumbnailUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerBlazes.jpg',
    },
  },
  {
    game: { title: 'Starbound Saga', genre: 'RPG', description: 'Space opera RPG.', priceCents: 2999 },
    trailer: {
      title: 'Starbound Saga — Cinematic',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      thumbnailUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerEscapes.jpg',
    },
  },
  {
    game: { title: 'Gravity Well', genre: 'Puzzle', description: 'Physics puzzle platformer.', priceCents: 999 },
    trailer: {
      title: 'Gravity Well — Announce',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
      thumbnailUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerFun.jpg',
    },
  },
];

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
