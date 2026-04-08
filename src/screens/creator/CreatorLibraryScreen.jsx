import { MaterialIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { memo, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import BottomNav from "../../components/BottomNav";

const mockCreatorLibrary = {
  listingsCount: 6,
  listings: [
    {
      id: "lst_1",
      title: "Neon Valley Nights",
      status: "Live",
      revenue: "$4.2k",
      views: "38k",
      owner: "You",
      image:
        "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=400&q=80",
      category: "Narrative",
      lastUpdated: "Mar 18, 2026",
    },
    {
      id: "lst_2",
      title: "Signal Bloom",
      status: "Draft",
      revenue: "$0",
      views: "—",
      owner: "You",
      image:
        "https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?auto=format&fit=crop&w=400&q=80",
      category: "Puzzle",
      lastUpdated: "Mar 22, 2026",
    },
    {
      id: "lst_3",
      title: "Starforge Valley",
      status: "Playtest",
      revenue: "$640",
      views: "9.2k",
      owner: "You",
      image:
        "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=400&q=80",
      category: "RPG",
      lastUpdated: "Mar 20, 2026",
    },
    {
      id: "lst_4",
      title: "Void Relay",
      status: "Live",
      revenue: "$2.1k",
      views: "12.5k",
      owner: "You",
      image:
        "https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=400&q=80",
      category: "Co-op",
      lastUpdated: "Mar 25, 2026",
    },
    {
      id: "lst_5",
      title: "Crate & Rune",
      status: "Draft",
      revenue: "$0",
      views: "—",
      owner: "You",
      image:
        "https://images.unsplash.com/photo-1511882150382-421056c89033?auto=format&fit=crop&w=400&q=80",
      category: "Roguelite",
      lastUpdated: "Mar 21, 2026",
    },
    {
      id: "lst_6",
      title: "Night Echoes",
      status: "Playtest",
      revenue: "$580",
      views: "6.1k",
      owner: "You",
      image:
        "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=400&q=80",
      category: "Story",
      lastUpdated: "Mar 19, 2026",
    },
  ],
};

function ListingCard({ item, onPress }) {
  const statusLabel = useMemo(() => {
    if (item.status === "Live") return styles.statusLive;
    if (item.status === "Playtest") return styles.statusPlaytest;
    return styles.statusDraft;
  }, [item.status]);

  return (
    <Pressable onPress={onPress} style={styles.listingCard}>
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

function CreatorLibraryScreenContent({ libraryData = mockCreatorLibrary }) {
  const router = useRouter();
  const [library] = useState(libraryData);
  const [activeTab, setActiveTab] = useState("all");
  const [searchText, setSearchText] = useState("");

  const filteredListings = useMemo(() => {
    let items = library.listings;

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
  }, [activeTab, library.listings, searchText]);

  const handleListingPress = (listingId) => {
    router.push({ pathname: "/creator", params: { listingId } });
  };

  return (
    <View style={styles.contentContainer}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Games</Text>
          <Text style={styles.headerSubtitle}>
            {library.listingsCount} games you have created
          </Text>
        </View>
        <Pressable style={styles.filterButton}>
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

      <FlatList
        data={filteredListings}
        renderItem={({ item }) => (
          <ListingCard
            item={item}
            onPress={() => handleListingPress(item.id)}
          />
        )}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.listingGrid}
        contentContainerStyle={styles.gridContent}
        scrollEnabled={true}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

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
