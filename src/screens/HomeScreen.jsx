import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  ActionSheetIOS,
  FlatList,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BottomNav from "../components/BottomNav";
import CartModal from "../components/CartModal";
import CategoryScroll from "../components/CategoryScroll";
import FeaturedSection from "../components/FeaturedSection";
import GameCard from "../components/GameCard";
import Header from "../components/Header";
import SuccessModal from "../components/SuccessModal";
import { CartContext } from "../context/CartContext";
import {
  allGames,
  categories,
  featuredGames,
  uiImages,
} from "../data/mockData";

const CAROUSEL_TABS = ["Featured", "Listings"];
const GRID_COLUMNS = 2;
const GAME_OF_WEEK = featuredGames[0];

const GameofTheWeekBanner = memo(function HeroBanner({
  onPress,
  onWatchTrailer,
}) {
  return (
    <View style={styles.hero}>
      <Image
        source={require("../../assets/images/2372e8bfc701905941cefdea98f53eaeb1fa15c8.png")}
        style={StyleSheet.absoluteFillObject}
        contentFit="cover"
        cachePolicy="memory-disk"
      />
      <LinearGradient
        colors={["rgba(7,10,20,0.1)", "rgba(7,10,20,0.92)"]}
        locations={[0, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={styles.heroGlowTop} />
      <View style={styles.heroGlowBottom} />
      <View style={styles.heroBlobLarge} />
      <View style={styles.heroBlobSmall} />
      <View style={styles.heroHeaderRow}>
        <View style={styles.heroBadge}>
          <Ionicons name="sparkles" size={14} color="#d7e4ff" />
          <Text style={styles.heroBadgeText}>Marketplace</Text>
        </View>
        <View style={styles.heroChip}>
          <View style={styles.heroDot} />
          <Text style={styles.heroChipText}>Game of the week</Text>
        </View>
      </View>
      <Text style={styles.heroTitle}>
        {GAME_OF_WEEK?.title || "Game of the Week"}
      </Text>
      <Text style={styles.heroSubtitle}>
        Curated hand-picked titles, cozy worlds, and weird mechanics.
      </Text>
      <View style={styles.heroActionsRow}>
        <Pressable
          style={styles.heroButtonPrimary}
          onPress={() => onPress(GAME_OF_WEEK?.id || "featured-1")}
        >
          <Text style={styles.heroButtonPrimaryText}>Shop the drop</Text>
          <Ionicons name="arrow-forward" size={16} color="#ffffff" />
        </Pressable>
        <Pressable
          style={styles.heroButtonGhost}
          onPress={() => onWatchTrailer?.(GAME_OF_WEEK)}
        >
          <Ionicons name="play" size={14} color="#d9e3ff" />
          <Text style={styles.heroButtonGhostText}>Watch trailer</Text>
        </Pressable>
      </View>
    </View>
  );
});

const SearchBar = memo(function SearchBar({ onFilterPress }) {
  return (
    <View style={styles.searchBar}>
      <Ionicons name="search" size={18} color="#94a3c4" />
      <TextInput
        placeholder="Search marketplace"
        placeholderTextColor="#7e8ca8"
        style={styles.searchInput}
      />
      <Pressable style={styles.filterButton} onPress={onFilterPress} hitSlop={8}>
        <Ionicons name="filter" size={16} color="#dce6ff" />
      </Pressable>
    </View>
  );
});

const StatBar = memo(function StatBar() {
  return (
    <View style={styles.statRow}>
      <View style={styles.statCard}>
        <Text style={styles.statValue}>2.1k</Text>
        <Text style={styles.statLabel}>Games listed</Text>
      </View>
      <View style={styles.statCard}>
        <Text style={styles.statValue}>320</Text>
        <Text style={styles.statLabel}>New this month</Text>
      </View>
      <View style={styles.statCard}>
        <Text style={styles.statValue}>4.8★</Text>
        <Text style={styles.statLabel}>Avg. rating</Text>
      </View>
    </View>
  );
});

const CarouselTabs = memo(function CarouselTabs({ active, onChange }) {
  return (
    <View style={styles.carouselTabs}>
      {CAROUSEL_TABS.map((tab) => {
        const isActive = tab === active;
        return (
          <Pressable
            key={tab}
            onPress={() => onChange(tab)}
            style={[
              styles.carouselTabButton,
              isActive && styles.carouselTabActive,
            ]}
          >
            <Text
              style={[
                styles.carouselTabText,
                isActive && styles.carouselTabTextActive,
              ]}
            >
              {tab}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
});

const ListHeader = memo(function ListHeader({
  onSelectCategory,
  selectedCategory,
  carouselTab,
  onChangeCarouselTab,
  carouselData,
  onPressGame,
  onWatchTrailer,
  onPressProfile,
  onFilterPress,
}) {
  return (
    <>
      <Header onProfilePress={onPressProfile} />
      <SearchBar onFilterPress={onFilterPress} />
      <GameofTheWeekBanner
        onPress={onPressGame}
        onWatchTrailer={onWatchTrailer}
      />
      <StatBar />
      <FeaturedSection
        data={carouselData}
        onPressGame={onPressGame}
        title={carouselTab === "Featured" ? "Featured Today" : "Listings"}
        subtitle={
          carouselTab === "Featured"
            ? "Curated for you with auto-scroll"
            : "Fresh listings from creators"
        }
        rightAccessory={
          <CarouselTabs active={carouselTab} onChange={onChangeCarouselTab} />
        }
      />
      <CategoryScroll
        categories={categories}
        selected={selectedCategory}
        onSelect={onSelectCategory}
      />
      <Text style={styles.sectionTitle}>Browse Games</Text>
    </>
  );
});

export default function HomeScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const { cartItems, updateCartQuantity, removeFromCart } =
    useContext(CartContext);
  const roleParam = Array.isArray(params.role) ? params.role[0] : params.role;
  const role = roleParam || "";
  const normalizedRole = role.trim().toLowerCase();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [carouselTab, setCarouselTab] = useState("Featured");
  useEffect(() => {
    if (normalizedRole === "admin") {
      router.replace({ pathname: "/admin/dashboard", params: { role } });
    }
  }, [normalizedRole, role, router]);

  const listingGames = useMemo(() => allGames.slice(0, 6), []);
  const carouselData = useMemo(
    () => (carouselTab === "Featured" ? featuredGames : listingGames),
    [carouselTab, listingGames],
  );

  const filteredGames = useMemo(
    () =>
      selectedCategory === "All"
        ? allGames
        : allGames.filter((game) => game.category === selectedCategory),
    [selectedCategory],
  );

  const handleSelectCategory = useCallback((category) => {
    setSelectedCategory(category);
  }, []);

  const handleGamePress = useCallback(
    (gameId) => {
      router.push({ pathname: "/game-description", params: { gameId, role } });
    },
    [role, router],
  );

  const handleProfilePress = useCallback(() => {
    router.push({
      pathname: "/settings",
      params: { role: role || "customer" },
    });
  }, [role, router]);

  const handleFilterPress = useCallback(() => {
    // categories already includes "All" as the first entry
    const options = [...categories, "Cancel"];
    const cancelIndex = options.length - 1;
    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        { options, cancelButtonIndex: cancelIndex, title: "Filter by Category" },
        (index) => {
          if (index !== cancelIndex) {
            setSelectedCategory(options[index]);
          }
        },
      );
    } else {
      // On Android cycle to the next category as a lightweight fallback
      setSelectedCategory((prev) => {
        const currentIndex = categories.indexOf(prev);
        return categories[(currentIndex + 1) % categories.length];
      });
    }
  }, []);

  const handleWatchTrailer = useCallback(async (game) => {
    if (!game) return;
    const trailerUrl = game.trailerUrl;
    if (!trailerUrl) return;
    const supported = await Linking.canOpenURL(trailerUrl);
    if (supported) {
      await Linking.openURL(trailerUrl);
    }
  }, []);

  const renderGameItem = useCallback(
    ({ item }) => (
      <GameCard game={item} onPress={() => handleGamePress(item.id)} />
    ),
    [handleGamePress],
  );

  const keyExtractor = useCallback((item) => item.id, []);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.backgroundLayer} pointerEvents="none">
        <Image
          source={uiImages.homeBackground}
          style={StyleSheet.absoluteFillObject}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
        <LinearGradient
          colors={["rgba(8,10,20,0.7)", "rgba(8,10,20,0.94)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
      </View>
      <View style={styles.container}>
        <FlatList
          data={filteredGames}
          numColumns={GRID_COLUMNS}
          keyExtractor={keyExtractor}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={renderGameItem}
          ListHeaderComponent={
            <ListHeader
              onSelectCategory={handleSelectCategory}
              selectedCategory={selectedCategory}
              carouselTab={carouselTab}
              onChangeCarouselTab={setCarouselTab}
              carouselData={carouselData}
              onPressGame={handleGamePress}
              onWatchTrailer={handleWatchTrailer}
              onPressProfile={handleProfilePress}
              onFilterPress={handleFilterPress}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                No games in this category yet.
              </Text>
            </View>
          }
          initialNumToRender={6}
          maxToRenderPerBatch={6}
          removeClippedSubviews
          updateCellsBatchingPeriod={50}
          windowSize={8}
          scrollEnabled={true}
          nestedScrollEnabled={false}
        />
      </View>
      {/* Cart Modal - displays when opened */}
      <CartModal
        items={cartItems}
        onQuantityChange={updateCartQuantity}
        onRemoveItem={removeFromCart}
      />
      {/* Success Modal */}
      <SuccessModal />
      {/* Bottom Navigation - Fixed absolute positioning */}
      <BottomNav role={role} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  backgroundLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  container: {
    backgroundColor: "#0d1120",
    flex: 1,
  },
  safeArea: {
    backgroundColor: "#0d1120",
    flex: 1,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 28,
  },
  emptyText: {
    color: "#8a97af",
    fontSize: 14,
  },
  gridRow: {
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  hero: {
    borderColor: "#222852",
    borderRadius: 26,
    borderWidth: 1,
    marginBottom: 18,
    marginHorizontal: 20,
    overflow: "hidden",
    padding: 20,
    position: "relative",
  },
  heroGlowBottom: {
    backgroundColor: "rgba(76, 122, 255, 0.18)",
    borderRadius: 100,
    bottom: -30,
    height: 120,
    position: "absolute",
    right: -18,
    width: 120,
  },
  heroGlowTop: {
    backgroundColor: "rgba(146, 85, 255, 0.24)",
    borderRadius: 100,
    height: 140,
    position: "absolute",
    right: -30,
    top: -30,
    width: 140,
  },
  heroSubtitle: {
    color: "#cfd8f6",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  heroHeaderRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  heroBadge: {
    alignItems: "center",
    backgroundColor: "#1c2043",
    borderRadius: 14,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  heroBadgeText: {
    color: "#dfe6ff",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  heroChip: {
    alignItems: "center",
    backgroundColor: "#242b59",
    borderColor: "#3a4580",
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  heroChipText: {
    color: "#dfe6ff",
    fontSize: 12,
    fontWeight: "700",
  },
  heroDot: {
    backgroundColor: "#dfe6ff",
    borderRadius: 5,
    height: 10,
    width: 10,
  },
  heroTitle: {
    color: "#f6f8ff",
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: 0.3,
    lineHeight: 30,
    marginBottom: 8,
    maxWidth: "92%",
  },
  heroActionsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
  },
  heroButtonPrimary: {
    alignItems: "center",
    backgroundColor: "#1D61E7",
    borderRadius: 14,
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  heroButtonPrimaryText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  heroButtonGhost: {
    alignItems: "center",
    borderColor: "rgba(225, 232, 255, 0.35)",
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: "rgba(15, 19, 33, 0.7)",
  },
  heroButtonGhostText: {
    color: "#d9e3ff",
    fontSize: 14,
    fontWeight: "700",
  },
  heroBlobLarge: {
    backgroundColor: "rgba(120, 92, 214, 0.35)",
    borderRadius: 140,
    height: 220,
    position: "absolute",
    right: -60,
    top: -60,
    width: 220,
  },
  heroBlobSmall: {
    backgroundColor: "rgba(85, 122, 255, 0.28)",
    borderRadius: 110,
    height: 160,
    position: "absolute",
    left: -40,
    bottom: -30,
    width: 180,
  },
  listContent: {
    paddingBottom: 120,
  },
  sectionTitle: {
    color: "#f0f4ff",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  carouselTabs: {
    alignItems: "center",
    backgroundColor: "rgba(22,27,46,0.6)",
    borderColor: "#273050",
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    padding: 4,
  },
  carouselTabButton: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  carouselTabActive: {
    backgroundColor: "#1D61E7",
  },
  carouselTabText: {
    color: "#c3d2ff",
    fontSize: 12,
    fontWeight: "700",
  },
  carouselTabTextActive: {
    color: "#ffffff",
  },
  searchBar: {
    alignItems: "center",
    backgroundColor: "#0f162a",
    borderColor: "#1f2740",
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  searchInput: {
    color: "#f4f7ff",
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
  },
  filterButton: {
    alignItems: "center",
    backgroundColor: "#19233d",
    borderColor: "#2b3652",
    borderRadius: 12,
    borderWidth: 1,
    height: 32,
    justifyContent: "center",
    width: 32,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 20,
    marginBottom: 16,
    gap: 10,
  },
  statCard: {
    backgroundColor: "#111728",
    borderColor: "#1f2740",
    borderRadius: 14,
    borderWidth: 1,
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  statValue: {
    color: "#f2f6ff",
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 4,
  },
  statLabel: {
    color: "#9aabc8",
    fontSize: 12,
    fontWeight: "600",
  },
});
