import { MaterialIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { memo, useState } from "react";
import {
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import BottomNav from "../src/components/BottomNav";
import FavoriteIcon from "../src/components/FavoriteIcon";
import { allGames, featuredGames } from "../src/data/mockData";

const gameCatalog = [...featuredGames, ...allGames];
const gameById = Object.fromEntries(gameCatalog.map((game) => [game.id, game]));

const mockLibraryData = {
  gamesOwned: 6,
  games: [
    {
      id: "featured-1",
      title: "Hollow Knight",
      developer: "Team Cherry",
      genre: "Metroidvania",
      playTime: "156h",
      purchaseDate: "Mar 18, 2026",
      image: gameById["featured-1"]?.image,
      isFavorite: true,
      discount: null,
    },
    {
      id: "featured-2",
      title: "Stardew Valley",
      developer: "ConcernedApe",
      genre: "Farming Sim",
      playTime: "89h",
      purchaseDate: "Mar 10, 2026",
      image: gameById["featured-2"]?.image,
      isFavorite: true,
      discount: -70,
    },
    {
      id: "game-2",
      title: "Dead Cells",
      developer: "Motion Twin",
      genre: "Roguelite",
      playTime: "42h",
      purchaseDate: "Mar 5, 2026",
      image: gameById["game-2"]?.image,
      isFavorite: false,
      discount: -25,
    },
    {
      id: "game-6",
      title: "Slay the Spire",
      developer: "MegaCrit",
      genre: "Deckbuilder",
      playTime: "123h",
      purchaseDate: "Feb 28, 2026",
      image: gameById["game-6"]?.image,
      isFavorite: true,
      discount: null,
    },
    {
      id: "game-9",
      title: "ULTRAKILL",
      developer: "Arsi Hakita",
      genre: "Shooter",
      playTime: "64h",
      purchaseDate: "Feb 21, 2026",
      image: gameById["game-9"]?.image,
      isFavorite: false,
      discount: -40,
    },
    {
      id: "game-10",
      title: "Undertale",
      developer: "Toby Fox",
      genre: "RPG",
      playTime: "51h",
      purchaseDate: "Feb 12, 2026",
      image: gameById["game-10"]?.image,
      isFavorite: true,
      discount: null,
    },
  ],
};

function GameCard({ game, onPress, onToggleFavorite }) {
  return (
    <Pressable
      onPress={onPress}
      style={styles.gameCard}
      android_ripple={{ color: "rgba(255,255,255,0.1)" }}
    >
      <View style={styles.gameImageContainer}>
        <Image
          source={game.image}
          style={styles.gameImage}
          contentFit="cover"
        />
        {/* Favorite Badge */}
        <Pressable
          style={styles.favoriteBadge}
          onPress={(e) => {
            e.stopPropagation?.();
            onToggleFavorite(game.id);
          }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          android_ripple={{ color: "rgba(255,105,107,0.3)", radius: 20 }}
        >
          <FavoriteIcon filled={game.isFavorite} size={18} color="#ff6b6b" />
        </Pressable>
        {/* Discount Badge */}
        {game.discount && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{game.discount}%</Text>
          </View>
        )}
      </View>

      <View style={styles.gameInfo}>
        <Text style={styles.gameTitle}>{game.title}</Text>
        <Text style={styles.gameDeveloper}>{game.developer}</Text>
        <Text style={styles.gameGenre}>{game.genre}</Text>
        <View style={styles.gameFooter}>
          <Text style={styles.playTime}>{game.playTime}</Text>
        </View>
      </View>
    </Pressable>
  );
}

function LibraryScreenContent({ libraryData = mockLibraryData }) {
  const router = useRouter();
  const [library, setLibrary] = useState(libraryData);
  const [activeTab, setActiveTab] = useState("all");
  const [searchText, setSearchText] = useState("");

  const filteredGames = (() => {
    let games =
      activeTab === "favorites"
        ? library.games.filter((g) => g.isFavorite)
        : library.games;

    if (searchText.trim()) {
      const query = searchText.toLowerCase();
      games = games.filter(
        (g) =>
          g.title.toLowerCase().includes(query) ||
          g.developer.toLowerCase().includes(query) ||
          g.genre.toLowerCase().includes(query),
      );
    }

    return games;
  })();

  const handleGamePress = (gameId) => {
    const game = library.games.find((g) => g.id === gameId);
    if (game) {
      router.push({
        pathname: "/game-description",
        params: { gameId: game.id, gameTitle: game.title },
      });
    }
  };

  const handleToggleFavorite = (gameId) => {
    setLibrary((prev) => ({
      ...prev,
      games: prev.games.map((game) =>
        game.id === gameId ? { ...game, isFavorite: !game.isFavorite } : game,
      ),
    }));
  };

  return (
    <View style={styles.contentContainer}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Library</Text>
          <Text style={styles.headerSubtitle}>
            {library.gamesOwned} games owned
          </Text>
        </View>
        <Pressable style={styles.filterButton}>
          <MaterialIcons name="tune" size={24} color="#f6f7fb" />
        </Pressable>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <MaterialIcons
          name="search"
          size={20}
          color="#718099"
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search your games..."
          placeholderTextColor="#718099"
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <Pressable
          style={[styles.tab, activeTab === "all" && styles.tabActive]}
          onPress={() => setActiveTab("all")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "all" && styles.tabTextActive,
            ]}
          >
            All Games
          </Text>
        </Pressable>
        <Pressable
          style={[styles.tab, activeTab === "favorites" && styles.tabActive]}
          onPress={() => setActiveTab("favorites")}
        >
          <FavoriteIcon
            filled={activeTab === "favorites"}
            size={18}
            color={activeTab === "favorites" ? "#ff6b6b" : "#718099"}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === "favorites" && styles.tabTextActive,
            ]}
          >
            Favorites
          </Text>
        </Pressable>
      </View>

      {/* Games Grid */}
      <FlatList
        data={filteredGames}
        renderItem={({ item }) => (
          <GameCard
            game={item}
            onPress={() => handleGamePress(item.id)}
            onToggleFavorite={handleToggleFavorite}
          />
        )}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.gameGrid}
        contentContainerStyle={styles.gridContent}
        scrollEnabled={true}
      />
    </View>
  );
}

function LibraryScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.backgroundLayer} />
      <LibraryScreenContent />
      <BottomNav activeTab="library" role="customer" />
    </SafeAreaView>
  );
}

const MemoizedLibraryScreen = memo(LibraryScreen);
export default MemoizedLibraryScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0d1120",
  },
  backgroundLayer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#0d1120",
  },
  contentContainer: {
    flex: 1,
    paddingBottom: 80,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "700",
    color: "#f6f7fb",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#9eb1d6",
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    justifyContent: "center",
    alignItems: "center",
  },
  searchContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    color: "#f6f7fb",
    fontSize: 14,
  },
  tabsContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 12,
  },
  tab: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "transparent",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  tabActive: {
    backgroundColor: "#1d61e7",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#718099",
  },
  tabTextActive: {
    color: "#f6f7fb",
  },
  gameGrid: {
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 12,
  },
  gridContent: {
    paddingHorizontal: 0,
  },
  gameCard: {
    flex: 1,
    maxWidth: "48%",
    backgroundColor: "rgba(255, 255, 255, 0.03)",
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
  },
  gameImageContainer: {
    marginBottom: 12,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    overflow: "hidden",
    height: 160,
  },
  gameImage: {
    width: "100%",
    height: "100%",
  },
  favoriteBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    backdropFilter: "blur(8px)",
    zIndex: 10,
  },
  discountBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: "#10b981",
    justifyContent: "center",
    alignItems: "center",
  },
  discountText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#fff",
  },
  gameInfo: {
    paddingHorizontal: 12,
    paddingBottom: 12,
    gap: 6,
  },
  gameTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#f6f7fb",
    lineHeight: 18,
  },
  gameDeveloper: {
    fontSize: 12,
    fontWeight: "500",
    color: "#9eb1d6",
    lineHeight: 16,
  },
  gameGenre: {
    fontSize: 12,
    fontWeight: "500",
    color: "#1d61e7",
    lineHeight: 16,
  },
  gameFooter: {
    marginTop: 2,
  },
  playTime: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1d61e7",
    lineHeight: 16,
  },
});
