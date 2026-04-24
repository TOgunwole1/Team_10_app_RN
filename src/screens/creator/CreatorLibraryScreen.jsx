import { MaterialIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import BottomNav from "../../components/BottomNav";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../utils/api";

// ---------------------------------------------------------------------------
// Backend → UI field mapping
// ---------------------------------------------------------------------------
function capitalizeStatus(rawStatus) {
  if (!rawStatus) return "Draft";
  const map = {
    published: "Live",
    draft: "Draft",
    archived: "Archived",
  };
  return map[rawStatus.toLowerCase()] ?? rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1);
}

function mapGameToListing(game) {
  return {
    id: String(game.id),
    title: game.title ?? "Untitled",
    status: capitalizeStatus(game.status),
    // views and revenue are not in the backend model — use placeholder values
    views: "—",
    revenue: game.price != null ? `$${Number(game.price).toFixed(0)}` : "$0",
    owner: "You",
    // coverImageUrl can be a remote URI string or null
    image: game.coverImageUrl ? { uri: game.coverImageUrl } : null,
    category: game.genre ?? "Game",
    lastUpdated: game.updatedAt
      ? new Date(game.updatedAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "—",
  };
}

// ---------------------------------------------------------------------------
// ListingCard
// ---------------------------------------------------------------------------
function ListingCard({ item, onDelete, onPress }) {
  const statusLabel = useMemo(() => {
    if (item.status === "Live") return styles.statusLive;
    if (item.status === "Playtest") return styles.statusPlaytest;
    return styles.statusDraft;
  }, [item.status]);

  const handleLongPress = useCallback(() => {
    Alert.alert(
      "Delete game",
      `Remove "${item.title}" from your library?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => onDelete(item.id),
        },
      ],
    );
  }, [item.id, item.title, onDelete]);

  return (
    <Pressable
      style={styles.listingCard}
      onPress={() => onPress?.(item.id)}
      onLongPress={handleLongPress}
      accessibilityLabel={`${item.title}, ${item.status}. Long press to delete.`}
    >
      <Image
        source={item.image}
        style={styles.listingImage}
        contentFit="cover"
      />
      <View style={styles.listingOverlay} />
      <View style={styles.listingBody}>
        <View style={styles.listingTopRow}>
          <View style={[styles.statusPill, statusLabel]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
          <View style={styles.statsRow}>
            <Text style={styles.metricBadge}>{item.views} views</Text>
            <Text style={styles.metricBadge}>{item.revenue}</Text>
          </View>
        </View>

        <Text style={styles.listingTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.listingMeta} numberOfLines={1}>
          {item.category} · Updated {item.lastUpdated}
        </Text>
        <Text style={styles.listingOwner}>{item.owner}</Text>
      </View>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Main content
// ---------------------------------------------------------------------------
function CreatorLibraryScreenContent() {
  const { user } = useAuth();
  const router = useRouter();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const [searchText, setSearchText] = useState("");

  // Fetch creator's games from the real API
  const fetchGames = useCallback(async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      setError(null);
      const data = await api.get(`/api/games/?creatorId=${user.id}`);
      const mapped = (data?.games ?? []).map(mapGameToListing);
      setListings(mapped);
    } catch (err) {
      setError(err?.message ?? "Failed to load your games.");
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchGames();
  }, [fetchGames]);

  // Delete a game and remove it from local state on success
  const handleDelete = useCallback(async (gameId) => {
    try {
      await api.delete(`/api/games/${gameId}`);
      setListings((prev) => prev.filter((g) => g.id !== gameId));
    } catch (err) {
      Alert.alert("Delete failed", err?.message ?? "Could not delete the game. Please try again.");
    }
  }, []);

  const handleViewGame = useCallback((gameId) => {
    router.push({
      pathname: "/game-description",
      params: { gameId, role: "creator" },
    });
  }, [router]);

  const handleFilterPress = useCallback(() => {
    Alert.alert(
      "Filter games",
      "Show listings by status",
      [
        { text: "All Games", onPress: () => setActiveTab("all") },
        { text: "Live", onPress: () => setActiveTab("live") },
        { text: "Drafts", onPress: () => setActiveTab("drafts") },
        { text: "Playtests", onPress: () => setActiveTab("playtest") },
        { text: "Cancel", style: "cancel" },
      ],
    );
  }, []);

  const filteredListings = useMemo(() => {
    let items = listings;

    if (activeTab !== "all") {
      items = items.filter((listing) => {
        if (activeTab === "live") return listing.status === "Live";
        if (activeTab === "drafts") return listing.status === "Draft";
        if (activeTab === "playtest") return listing.status === "Playtest";
        return true;
      });
    }

    if (searchText.trim()) {
      const query = searchText.toLowerCase();
      items = items.filter(
        (listing) =>
          listing.title.toLowerCase().includes(query) ||
          listing.category.toLowerCase().includes(query),
      );
    }

    return items;
  }, [activeTab, listings, searchText]);

  // ---- Loading state ----
  if (loading) {
    return (
      <View style={styles.centeredFeedback}>
        <ActivityIndicator size="large" color="#1d61e7" />
        <Text style={styles.feedbackText}>Loading your games…</Text>
      </View>
    );
  }

  // ---- Error state ----
  if (error) {
    return (
      <View style={styles.centeredFeedback}>
        <MaterialIcons name="error-outline" size={48} color="#ef4444" />
        <Text style={styles.feedbackText}>{error}</Text>
        <Pressable style={styles.retryButton} onPress={fetchGames}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.contentContainer}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Games</Text>
          <Text style={styles.headerSubtitle}>
            {listings.length} {listings.length === 1 ? "game" : "games"} you have created
          </Text>
        </View>
        <Pressable
          style={styles.filterButton}
          onPress={handleFilterPress}
          accessibilityLabel="Filter games by status"
        >
          <MaterialIcons name="tune" size={24} color="#f6f7fb" />
        </Pressable>
      </View>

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

      <View style={styles.tabsContainer}>
        {[
          { key: "all", label: "All Games" },
          { key: "live", label: "Live" },
          { key: "drafts", label: "Drafts" },
          { key: "playtest", label: "Playtests" },
        ].map((tab) => (
          <Pressable
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab.key && styles.tabTextActive,
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {filteredListings.length === 0 ? (
        <View style={styles.centeredFeedback}>
          <MaterialIcons name="library-add" size={48} color="#718099" />
          <Text style={styles.feedbackText}>No games found</Text>
        </View>
      ) : (
        <FlatList
          data={filteredListings}
          renderItem={({ item }) => (
            <ListingCard item={item} onDelete={handleDelete} onPress={handleViewGame} />
          )}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.listingGrid}
          contentContainerStyle={styles.gridContent}
          scrollEnabled={true}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Screen root
// ---------------------------------------------------------------------------
function CreatorLibraryScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.backgroundLayer} />
      <CreatorLibraryScreenContent />
      <BottomNav activeTab="library" role="creator" />
    </SafeAreaView>
  );
}

const MemoizedCreatorLibraryScreen = memo(CreatorLibraryScreen);
export default MemoizedCreatorLibraryScreen;

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------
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
  centeredFeedback: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 24,
  },
  feedbackText: {
    color: "#9eb1d6",
    fontSize: 15,
    textAlign: "center",
  },
  retryButton: {
    marginTop: 8,
    paddingVertical: 10,
    paddingHorizontal: 28,
    backgroundColor: "#1d61e7",
    borderRadius: 10,
  },
  retryButtonText: {
    color: "#f6f7fb",
    fontSize: 14,
    fontWeight: "700",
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
    flexWrap: "wrap",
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
  listingGrid: {
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 12,
  },
  gridContent: {
    paddingHorizontal: 0,
  },
  listingCard: {
    flex: 1,
    maxWidth: "48%",
    backgroundColor: "rgba(255, 255, 255, 0.03)",
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
    minHeight: 260,
  },
  listingImage: {
    width: "100%",
    height: 170,
  },
  listingOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  listingBody: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 8,
  },
  listingTopRow: {
    gap: 8,
  },
  statusPill: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusLive: {
    backgroundColor: "rgba(34,197,94,0.18)",
    borderWidth: 1,
    borderColor: "rgba(34,197,94,0.35)",
  },
  statusDraft: {
    backgroundColor: "rgba(148,163,184,0.18)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.35)",
  },
  statusPlaytest: {
    backgroundColor: "rgba(245,158,11,0.18)",
    borderWidth: 1,
    borderColor: "rgba(245,158,11,0.35)",
  },
  statusText: {
    color: "#f6f7fb",
    fontSize: 10,
    fontWeight: "700",
  },
  statsRow: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
  },
  metricBadge: {
    color: "#dfe7ff",
    fontSize: 11,
    fontWeight: "700",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  listingTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#f6f7fb",
  },
  listingMeta: {
    fontSize: 12,
    color: "#9eb1d6",
    lineHeight: 16,
  },
  listingOwner: {
    fontSize: 12,
    fontWeight: "700",
    color: "#dfe7ff",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
});
