export const categories = [
  "All",
  "RPG",
  "Strategy",
  "Roguelite",
  "Platformer",
  "Co-op",
  "Narrative",
];

export const featuredGames = [
  {
    id: "featured-1",
    title: "Ghost Of Tsushima",
    category: "Action",
    price: "$29.99",
    rating: "4.9",
    image:
      "https://images.unsplash.com/photo-1538481143235-5d630892d4b6?auto=format&fit=crop&w=1200&q=80",
    accent: ["#d4a574", "#8b4513"],
  },
  {
    id: "featured-2",
    title: "Neon Hollow",
    category: "Roguelite",
    price: "$19.99",
    rating: "4.8",
    image:
      "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80",
    accent: ["#7c4dff", "#3d7dff"],
  },
  {
    id: "featured-3",
    title: "Starforge Valley",
    category: "RPG",
    price: "$24.99",
    rating: "4.7",
    image:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80",
    accent: ["#6648ff", "#3ab4ff"],
  },
  {
    id: "featured-4",
    title: "Signal Bloom",
    category: "Narrative",
    price: "$14.99",
    rating: "4.9",
    image:
      "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?auto=format&fit=crop&w=1200&q=80",
    accent: ["#8e56ff", "#3f8cff"],
  },
];

export const allGames = [
  {
    id: "game-1",
    title: "Paper Orbit",
    category: "Strategy",
    price: "$12.99",
    rating: "4.6",
    image:
      "https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?auto=format&fit=crop&w=800&q=80",
    accent: ["#6b7bff", "#46a2ff"],
  },
  {
    id: "game-2",
    title: "Cinder Trials",
    category: "RPG",
    price: "$21.99",
    rating: "4.8",
    image:
      "https://images.unsplash.com/photo-1560253023-3ec5d502959f?auto=format&fit=crop&w=800&q=80",
    accent: ["#7c4dff", "#ff7bd4"],
  },
  {
    id: "game-3",
    title: "Mosslight",
    category: "Platformer",
    price: "$9.99",
    rating: "4.4",
    image:
      "https://images.unsplash.com/photo-1603481546579-65d935ba9cdd?auto=format&fit=crop&w=800&q=80",
    accent: ["#5ad8d8", "#4b7bff"],
  },
  {
    id: "game-4",
    title: "Void Relay",
    category: "Co-op",
    price: "$17.99",
    rating: "4.7",
    image:
      "https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=800&q=80",
    accent: ["#ff8056", "#ffc94a"],
  },
  {
    id: "game-5",
    title: "Crate & Rune",
    category: "Roguelite",
    price: "$15.99",
    rating: "4.5",
    image:
      "https://images.unsplash.com/photo-1511882150382-421056c89033?auto=format&fit=crop&w=800&q=80",
    accent: ["#ff6fb1", "#8c7bff"],
  },
  {
    id: "game-6",
    title: "Night Echoes",
    category: "Narrative",
    price: "$11.99",
    rating: "4.9",
    image:
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80",
    accent: ["#6b7cff", "#3dd0ff"],
  },
  {
    id: "game-7",
    title: "Tiny Overclock",
    category: "Strategy",
    price: "$13.99",
    rating: "4.3",
    image:
      "https://images.unsplash.com/photo-1580327344181-c1163234e5a0?auto=format&fit=crop&w=800&q=80",
    accent: ["#ff9f68", "#ff5f6d"],
  },
  {
    id: "game-8",
    title: "Sea of Sparks",
    category: "RPG",
    price: "$18.99",
    rating: "4.8",
    image:
      "https://images.unsplash.com/photo-1605899435973-ca2d1a8861cf?auto=format&fit=crop&w=800&q=80",
    accent: ["#5ee7df", "#b490ca"],
  },
];

// Media folder structure - games organized by title
export const mediaFolders = {
  "featured-1": "assets/item-media/ghost-of-tsushima",
  "featured-2": "assets/item-media/neon-hollow",
  "featured-3": "assets/item-media/starforge-valley",
  "featured-4": "assets/item-media/signal-bloom",
  "game-1": "assets/item-media/paper-orbit",
  "game-2": "assets/item-media/cinder-trials",
  "game-3": "assets/item-media/mosslight",
  "game-4": "assets/item-media/void-relay",
  "game-5": "assets/item-media/crate-and-rune",
  "game-6": "assets/item-media/night-echoes",
  "game-7": "assets/item-media/tiny-overclock",
  "game-8": "assets/item-media/sea-of-sparks",
};

// Helper function to get media paths for a game
export const getGameMediaPath = (gameId) => mediaFolders[gameId];

// Helper function to get local image paths (when using local assets instead of URLs)
export const getLocalImagePath = (gameId, imageType = "hero") => {
  const folder = mediaFolders[gameId];
  const fileMap = {
    hero: `${folder}/hero.jpg`,
    thumbnail: `${folder}/thumbnail.jpg`,
    banner: `${folder}/banner.jpg`,
    screenshot1: `${folder}/screenshot-1.jpg`,
    screenshot2: `${folder}/screenshot-2.jpg`,
    screenshot3: `${folder}/screenshot-3.jpg`,
  };
  return fileMap[imageType] || null;
};
