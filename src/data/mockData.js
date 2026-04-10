export const categories = [
  "All",
  "Action",
  "Adventure",
  "Bullet Heaven",
  "Deckbuilder",
  "Farming Sim",
  "Metroidvania",
  "Narrative",
  "Platformer",
  "RPG",
  "Roguelite",
  "Shooter",
  "Simulation",
  "Strategy",
  "Survival",
];

export const featuredGames = [
  {
    id: "featured-1",
    title: "Hollow Knight",
    category: "Metroidvania",
    price: "$14.99",
    rating: "4.9",
    image: require("../../assets/item-media/hollow-knight/hollow-knight-cover-art.jpg"),
    trailerUrl: "https://www.youtube.com/watch?v=UAO2urG23S4",
    accent: ["#5e66ff", "#2f3559"],
  },
  {
    id: "featured-2",
    title: "Stardew Valley",
    category: "Farming Sim",
    price: "$14.99",
    rating: "4.8",
    image: require("../../assets/item-media/stardew-valley/stardew-valley-cover-art.jpg"),
    trailerUrl: "https://www.youtube.com/watch?v=ot7uXNQskhs",
    accent: ["#3f8ad8", "#78c37a"],
  },
  {
    id: "featured-3",
    title: "Celeste",
    category: "Platformer",
    price: "$19.99",
    rating: "4.9",
    image: require("../../assets/item-media/celeste/celeste-cover-art.jpg"),
    trailerUrl: "https://www.youtube.com/watch?v=70d9irlxiB4",
    accent: ["#5f6cff", "#fd6db7"],
  },
  {
    id: "featured-4",
    title: "Cuphead",
    category: "Action",
    price: "$19.99",
    rating: "4.9",
    image: require("../../assets/item-media/cuphead/cuphead-cover-art.jpg"),
    trailerUrl: "https://www.youtube.com/watch?v=NN-9SQXoi50",
    accent: ["#d9534f", "#f5b041"],
  },
];

export const allGames = [
  {
    id: "game-1",
    title: "Brotato",
    category: "Bullet Heaven",
    price: "$4.99",
    rating: "4.7",
    image: require("../../assets/item-media/brotato/brotato-cover-art.png"),
    trailerUrl: "https://youtu.be/nfceZHR7Yq0?si=QXmeCCtIwjr2KQBY",
    accent: ["#9f6bff", "#ff7a59"],
  },
  {
    id: "game-2",
    title: "Dead Cells",
    category: "Roguelite",
    price: "$24.99",
    rating: "4.8",
    image: require("../../assets/item-media/dead-cells/dead-cells-cover-art.jpg"),
    trailerUrl: "https://www.youtube.com/watch?v=RvGaSPTcTxc",
    accent: ["#3f6dff", "#26d3c2"],
  },
  {
    id: "game-3",
    title: "Hyper Light Drifter",
    category: "Action",
    price: "$19.99",
    rating: "4.6",
    image: require("../../assets/item-media/hyper-light-drifter/hyper-light-drifter-cover-art.jpg"),
    accent: ["#f06adf", "#5260ff"],
  },
  {
    id: "game-4",
    title: "Katana ZERO",
    category: "Action",
    price: "$14.99",
    rating: "4.7",
    image: require("../../assets/item-media/katana-zero/katana-zero-cover-art.jpg"),
    accent: ["#ff4f81", "#5b6dff"],
  },
  {
    id: "game-5",
    title: "Papers, Please",
    category: "Strategy",
    price: "$9.99",
    rating: "4.8",
    image: require("../../assets/item-media/papers-please/papers-please-cover-art.jpg"),
    accent: ["#dd5e5e", "#7a8797"],
  },
  {
    id: "game-6",
    title: "Slay the Spire",
    category: "Deckbuilder",
    price: "$24.99",
    rating: "4.9",
    image: require("../../assets/item-media/slay-the-spire/slay-the-spire-cover-art.jpg"),
    accent: ["#f29f4a", "#4e6ed8"],
  },
  {
    id: "game-7",
    title: "Subnautica",
    category: "Survival",
    price: "$29.99",
    rating: "4.8",
    image: require("../../assets/item-media/subnautica/subnautica-cover-art.jpg"),
    accent: ["#34b8d8", "#1665c1"],
  },
  {
    id: "game-8",
    title: "The Binding of Isaac",
    category: "Roguelite",
    price: "$14.99",
    rating: "4.7",
    image: require("../../assets/item-media/the-binding-of-isaac/the-binding-of-isaac-cover-art.jpg"),
    accent: ["#8e5a44", "#c28a5c"],
  },
  {
    id: "game-9",
    title: "ULTRAKILL",
    category: "Shooter",
    price: "$24.99",
    rating: "4.9",
    image: require("../../assets/item-media/ultrakill/ultrakill-cover-art.jpg"),
    accent: ["#f04d4d", "#4d64ff"],
  },
  {
    id: "game-10",
    title: "Undertale",
    category: "RPG",
    price: "$9.99",
    rating: "4.9",
    image: require("../../assets/item-media/undertale/undertale-cover-art.jpg"),
    accent: ["#4c5d8f", "#d64a4a"],
  },
  {
    id: "game-11",
    title: "Firewatch",
    category: "Narrative",
    price: "$18.99",
    rating: "4.8",
    image: require("../../assets/item-media/firewatch/screenshot1.jpg"),
    accent: ["#ff9f43", "#c4472f"],
  },
];

export const mediaFolders = {
  "featured-1": "assets/item-media/hollow-knight",
  "featured-2": "assets/item-media/stardew-valley",
  "featured-3": "assets/item-media/celeste",
  "featured-4": "assets/item-media/cuphead",
  "game-1": "assets/item-media/brotato",
  "game-2": "assets/item-media/dead-cells",
  "game-3": "assets/item-media/hyper-light-drifter",
  "game-4": "assets/item-media/katana-zero",
  "game-5": "assets/item-media/papers-please",
  "game-6": "assets/item-media/slay-the-spire",
  "game-7": "assets/item-media/subnautica",
  "game-8": "assets/item-media/the-binding-of-isaac",
  "game-9": "assets/item-media/ultrakill",
  "game-10": "assets/item-media/undertale",
  "game-11": "assets/item-media/firewatch",
};

export const localMediaFiles = {
  "featured-1": {
    cover: require("../../assets/item-media/hollow-knight/hollow-knight-cover-art.jpg"),
    screenshot1: require("../../assets/item-media/hollow-knight/screenshot1.jpg"),
    screenshot2: require("../../assets/item-media/hollow-knight/screenshot2.jpg"),
    screenshot3: require("../../assets/item-media/hollow-knight/screenshot3.jpg"),
  },
  "featured-2": {
    cover: require("../../assets/item-media/stardew-valley/stardew-valley-cover-art.jpg"),
    screenshot1: require("../../assets/item-media/stardew-valley/screenshot1.jpg"),
    screenshot2: require("../../assets/item-media/stardew-valley/screenshot2.avif"),
    screenshot3: require("../../assets/item-media/stardew-valley/screenshot3.png"),
  },
  "featured-3": {
    cover: require("../../assets/item-media/celeste/celeste-cover-art.jpg"),
    screenshot1: require("../../assets/item-media/celeste/screenshot1.jpg"),
    screenshot2: require("../../assets/item-media/celeste/screenshot2.webp"),
    screenshot3: require("../../assets/item-media/celeste/screenshot3.webp"),
  },
  "featured-4": {
    cover: require("../../assets/item-media/cuphead/cuphead-cover-art.jpg"),
    screenshot1: require("../../assets/item-media/cuphead/screenshot1.jpg"),
    screenshot2: require("../../assets/item-media/cuphead/screenshot2.jpg"),
    screenshot3: require("../../assets/item-media/cuphead/screenshot3.jpg"),
  },
  "game-1": {
    cover: require("../../assets/item-media/brotato/brotato-cover-art.png"),
    screenshot1: require("../../assets/item-media/brotato/screenshot1.webp"),
    screenshot2: require("../../assets/item-media/brotato/screenshot2.jpg"),
    screenshot3: require("../../assets/item-media/brotato/screenshot3.jpg"),
  },
  "game-2": {
    cover: require("../../assets/item-media/dead-cells/dead-cells-cover-art.jpg"),
    screenshot1: require("../../assets/item-media/dead-cells/screenshot1.jpg"),
    screenshot2: require("../../assets/item-media/dead-cells/screenshot2.png"),
    screenshot3: require("../../assets/item-media/dead-cells/screenshot3.jpg"),
  },
  "game-3": {
    cover: require("../../assets/item-media/hyper-light-drifter/hyper-light-drifter-cover-art.jpg"),
    screenshot1: require("../../assets/item-media/hyper-light-drifter/screenshot1.jpg"),
    screenshot2: require("../../assets/item-media/hyper-light-drifter/screenshot2.jpg"),
    screenshot3: require("../../assets/item-media/hyper-light-drifter/screenshot3.webp"),
  },
  "game-4": {
    cover: require("../../assets/item-media/katana-zero/katana-zero-cover-art.jpg"),
    screenshot1: require("../../assets/item-media/katana-zero/screenshot1.webp"),
    screenshot2: require("../../assets/item-media/katana-zero/screenshot2.jpg"),
    screenshot3: require("../../assets/item-media/katana-zero/screenshot3.jpg"),
  },
  "game-5": {
    cover: require("../../assets/item-media/papers-please/papers-please-cover-art.jpg"),
    screenshot1: require("../../assets/item-media/papers-please/screenshot1.jpg"),
    screenshot2: require("../../assets/item-media/papers-please/screenshot2.avif"),
    screenshot3: require("../../assets/item-media/papers-please/screenshot3.webp"),
  },
  "game-6": {
    cover: require("../../assets/item-media/slay-the-spire/slay-the-spire-cover-art.jpg"),
    screenshot1: require("../../assets/item-media/slay-the-spire/screenshot1.png"),
    screenshot2: require("../../assets/item-media/slay-the-spire/screenshot2.jpeg"),
    screenshot3: require("../../assets/item-media/slay-the-spire/screenshot3.avif"),
  },
  "game-7": {
    cover: require("../../assets/item-media/subnautica/subnautica-cover-art.jpg"),
    screenshot1: require("../../assets/item-media/subnautica/screenshot1.jpg"),
    screenshot2: require("../../assets/item-media/subnautica/screenshot2.jpg"),
    screenshot3: require("../../assets/item-media/subnautica/screenshot3.jpg"),
  },
  "game-8": {
    cover: require("../../assets/item-media/the-binding-of-isaac/the-binding-of-isaac-cover-art.jpg"),
    screenshot1: require("../../assets/item-media/the-binding-of-isaac/screenshot1.jpg"),
    screenshot2: require("../../assets/item-media/the-binding-of-isaac/screenshot2.png"),
    screenshot3: require("../../assets/item-media/the-binding-of-isaac/screenshot3.jpg"),
  },
  "game-9": {
    cover: require("../../assets/item-media/ultrakill/ultrakill-cover-art.jpg"),
    screenshot1: require("../../assets/item-media/ultrakill/screenshot1.jpg"),
    screenshot2: require("../../assets/item-media/ultrakill/screenshot2.jpg"),
    screenshot3: require("../../assets/item-media/ultrakill/screenshot3.jpg"),
  },
  "game-10": {
    cover: require("../../assets/item-media/undertale/undertale-cover-art.jpg"),
    screenshot1: require("../../assets/item-media/undertale/screenshot1.jpg"),
    screenshot2: require("../../assets/item-media/undertale/screenshot2.png"),
    screenshot3: require("../../assets/item-media/undertale/screenshot3.jpg"),
  },
  "game-11": {
    cover: require("../../assets/item-media/firewatch/screenshot1.jpg"),
    screenshot1: require("../../assets/item-media/firewatch/screenshot1.jpg"),
    screenshot2: require("../../assets/item-media/firewatch/screenshot2.avif"),
    screenshot3: require("../../assets/item-media/firewatch/screenshot3.jpg"),
  },
};

export const uiImages = {
  profileAvatar: require("../../assets/item-media/cuphead/cuphead-cover-art.jpg"),
  homeBackground: require("../../assets/item-media/subnautica/subnautica-cover-art.jpg"),
  creatorHero: require("../../assets/item-media/celeste/celeste-cover-art.jpg"),
  creatorSpotlight: require("../../assets/item-media/slay-the-spire/slay-the-spire-cover-art.jpg"),
  adminFallback: require("../../assets/item-media/dead-cells/dead-cells-cover-art.jpg"),
};

export const getGameMediaPath = (gameId) => mediaFolders[gameId];

export const getLocalImagePath = (gameId, imageType = "hero") => {
  const media = localMediaFiles[gameId];
  if (!media) return null;

  if (
    imageType === "hero" ||
    imageType === "thumbnail" ||
    imageType === "banner"
  ) {
    return media.cover;
  }

  return media[imageType] || null;
};
