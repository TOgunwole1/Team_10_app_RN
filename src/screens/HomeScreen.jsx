import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import { memo, useCallback, useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BottomNav from "../components/BottomNav";
import CategoryScroll from "../components/CategoryScroll";
import FeaturedSection from "../components/FeaturedSection";
import GameCard from "../components/GameCard";
import Header from "../components/Header";
import { allGames, categories, featuredGames } from "../data/mockData";

const QUICK_FILTERS = ["Trending", "Just Dropped", "Editor Picks"];
const GRID_COLUMNS = 2;

const HeroBanner = memo(function HeroBanner() {
  return (
    <LinearGradient
      colors={["#2a1f50", "#1a2b55", "#141e3c"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.hero}
    >
      <View style={styles.heroGlowTop} />
      <View style={styles.heroGlowBottom} />
      <Text style={styles.heroTag}>Spotlight</Text>
      <Text style={styles.heroTitle}>The Indie You Missed This Week</Text>
      <Text style={styles.heroSubtitle}>
        Curated hand-picked titles, cozy worlds, and weird mechanics.
      </Text>
      <Pressable style={styles.heroButton}>
        <Text style={styles.heroButtonText}>Explore Collection</Text>
        <Ionicons name="arrow-forward" size={16} color="#f4f7ff" />
      </Pressable>
    </LinearGradient>
  );
});

const QuickFilters = memo(function QuickFilters() {
  const renderPill = useCallback(
    ({ item }) => (
      <View style={styles.quickPill}>
        <Text style={styles.quickPillText}>{item}</Text>
      </View>
    ),
    [],
  );

  return (
    <FlatList
      data={QUICK_FILTERS}
      horizontal
      keyExtractor={(item) => item}
      renderItem={renderPill}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.quickPillsWrap}
      initialNumToRender={3}
      maxToRenderPerBatch={3}
      windowSize={3}
    />
  );
});

const ListHeader = memo(function ListHeader({
  onSelectCategory,
  selectedCategory,
}) {
  return (
    <>
      <Header />
      <QuickFilters />
      <HeroBanner />
      <FeaturedSection data={featuredGames} onPressGame={() => {}} />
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
  const roleParam = Array.isArray(params.role) ? params.role[0] : params.role;
  const role = roleParam || "";
  const [selectedCategory, setSelectedCategory] = useState("All");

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

  const renderGameItem = useCallback(
    ({ item }) => <GameCard game={item} onPress={() => {}} />,
    [],
  );

  const keyExtractor = useCallback((item) => item.id, []);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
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
      <View style={styles.navWrapper}>
        <BottomNav role={role} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#1c202c",
    flex: 1,
  },
  safeArea: {
    backgroundColor: "#1c202c",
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
    borderRadius: 24,
    marginBottom: 20,
    marginHorizontal: 20,
    overflow: "hidden",
    padding: 20,
    position: "relative",
  },
  heroButton: {
    alignItems: "center",
    backgroundColor: "rgba(17, 24, 39, 0.5)",
    borderColor: "rgba(132, 154, 255, 0.5)",
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  heroButtonText: {
    color: "#f4f7ff",
    fontSize: 14,
    fontWeight: "700",
  },
  heroGlowBottom: {
    backgroundColor: "rgba(76, 122, 255, 0.16)",
    borderRadius: 100,
    bottom: -30,
    height: 120,
    position: "absolute",
    right: -18,
    width: 120,
  },
  heroGlowTop: {
    backgroundColor: "rgba(146, 85, 255, 0.22)",
    borderRadius: 100,
    height: 140,
    position: "absolute",
    right: -30,
    top: -30,
    width: 140,
  },
  heroSubtitle: {
    color: "#c8d2e8",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 14,
  },
  heroTag: {
    color: "#9cb0ff",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  heroTitle: {
    color: "#f6f8ff",
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: 0.2,
    lineHeight: 30,
    marginBottom: 8,
    maxWidth: "88%",
  },
  listContent: {
    paddingBottom: 120,
  },
  quickPill: {
    backgroundColor: "#161b27",
    borderColor: "#202838",
    borderRadius: 14,
    borderWidth: 1,
    marginRight: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  quickPillsWrap: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  quickPillText: {
    color: "#b7c2d8",
    fontSize: 12,
    fontWeight: "700",
  },
  navWrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  sectionTitle: {
    color: "#f0f4ff",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
    paddingHorizontal: 20,
  },
});
