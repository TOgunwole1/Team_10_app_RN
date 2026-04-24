import { MaterialIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BottomNav from "../../components/BottomNav";
import { api } from "../../utils/api";

const filters = ["All", "Live", "Draft", "Pending", "Archived"];

const isIos = Platform.OS === "ios";

const MATERIAL_TO_SF = {
  search: "magnifyingglass",
  tune: "line.3.horizontal.decrease.circle",
  close: "xmark",
  check: "checkmark",
  sparkles: "sparkles",
  visibility: "eye",
  "bar-chart": "chart.bar",
};

function PlatformIcon({ materialName, size, color }) {
  if (isIos && MATERIAL_TO_SF[materialName]) {
    return (
      <SymbolView
        name={MATERIAL_TO_SF[materialName]}
        size={size}
        tintColor={color}
        fallback={
          <MaterialIcons name={materialName} size={size} color={color} />
        }
      />
    );
  }

  return <MaterialIcons name={materialName} size={size} color={color} />;
}

// Maps backend status values to the UI labels used in filters and cards.
function mapStatus(backendStatus) {
  switch (backendStatus) {
    case "published":
      return "Live";
    case "draft":
      return "Draft";
    case "archived":
      return "Archived";
    default:
      return "Pending";
  }
}

// Normalises a raw game object from the API into the shape the UI expects.
function normaliseGame(game) {
  return {
    id: String(game.id),
    title: game.title || "Untitled",
    status: mapStatus(game.status),
    category: game.genre || "Uncategorized",
    sales: game.price != null ? `$${Number(game.price).toFixed(2)}` : "",
    price: game.price != null ? `$${Number(game.price).toFixed(2)}` : "$0.00",
    image: game.coverImageUrl || null,
  };
}

const spotlight = {
  title: "Featured game spotlight",
  subtitle:
    "Highlight the product that is getting the most traction this week.",
  image:
    "https://images.squarespace-cdn.com/content/v1/606d159a953867291018f801/6cf9fc95-a97a-42dd-840b-e4a48e26637b/HK_header.jpg",
  price: "$19.99",
  label: "Top seller",
  description:
    "Hollow Knight continues to convert strongly across the storefront. Keep this listing on the front page and monitor engagement activity.",
};

const weeklyTrend = [420, 560, 610, 740, 720, 830, 910];

function parseSalesCount(salesText) {
  if (!salesText) return 0;
  const normalized = String(salesText).toLowerCase();
  const match = normalized.match(/(\d+(?:\.\d+)?)(k)?/);
  if (!match) return 0;

  const base = Number(match[1]);
  if (Number.isNaN(base)) return 0;
  return match[2] ? Math.round(base * 1000) : Math.round(base);
}

function ProductCard({ item, onPress, onReject, onApprove }) {
  return (
    <Pressable style={styles.productCard} onPress={() => onPress(item)}>
      <Image
        source={item.image}
        style={styles.productImage}
        contentFit="cover"
      />
      <LinearGradient
        colors={["rgba(5,8,16,0.08)", "rgba(5,8,16,0.84)"]}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={styles.productBody}>
        <View style={styles.productTopRow}>
          <View />
        </View>

        <Text style={styles.productTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.productMeta} numberOfLines={1}>
          {item.category} · {item.sales}
        </Text>

        <View style={styles.productFooter}>
          <View style={styles.productActions}>
            <Pressable
              style={[styles.actionButton, styles.rejectButton]}
              onPress={(e) => {
                e.stopPropagation?.();
                onReject(item);
              }}
            >
              <PlatformIcon materialName="close" size={14} color="#ffd2d8" />
            </Pressable>
            <Pressable
              style={[styles.actionButton, styles.approveButton]}
              onPress={(e) => {
                e.stopPropagation?.();
                onApprove(item);
              }}
            >
              <PlatformIcon materialName="check" size={14} color="#d4ffe7" />
            </Pressable>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

function SpotlightCard({ item, onViewListing }) {
  return (
    <View style={styles.spotlightCard}>
      <Image
        source={item.image}
        style={styles.spotlightImage}
        contentFit="cover"
      />
      <LinearGradient
        colors={["rgba(7,9,15,0.08)", "rgba(7,9,15,0.86)"]}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={styles.spotlightBody}>
        <View style={styles.spotlightBadge}>
          <PlatformIcon materialName="sparkles" size={14} color="#dfe7ff" />
          <Text style={styles.spotlightBadgeText}>{item.label}</Text>
        </View>
        <Text style={styles.spotlightTitle}>{item.title}</Text>
        <Text style={styles.spotlightSubtitle}>{item.subtitle}</Text>
        <Text style={styles.spotlightDescription}>{item.description}</Text>

        <View style={styles.spotlightActions}>
          <Pressable style={styles.secondaryButton} onPress={onViewListing}>
            <PlatformIcon materialName="visibility" size={16} color="#dfe7ff" />
            <Text style={styles.secondaryButtonText}>View listing</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function PerformanceModal({ visible, onClose, liveProducts }) {
  const totalSold = useMemo(() => {
    return liveProducts.reduce(
      (sum, item) => sum + parseSalesCount(item.sales),
      0,
    );
  }, [liveProducts]);

  const avgDailySales = Math.round(totalSold / 30);
  const topProduct = liveProducts.reduce((best, item) => {
    if (!best) return item;
    return parseSalesCount(item.sales) > parseSalesCount(best.sales)
      ? item
      : best;
  }, null);

  const peak = Math.max(...weeklyTrend);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Live Product Performance</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <PlatformIcon materialName="close" size={20} color="#dfe7ff" />
            </Pressable>
          </View>

          <Text style={styles.modalSubtitle}>
            Analytics generated from currently live products.
          </Text>

          <View style={styles.kpiRow}>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>Live titles</Text>
              <Text style={styles.kpiValue}>{liveProducts.length}</Text>
            </View>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>Total sold</Text>
              <Text style={styles.kpiValue}>{totalSold.toLocaleString()}</Text>
            </View>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>Avg/day</Text>
              <Text style={styles.kpiValue}>{avgDailySales}</Text>
            </View>
          </View>

          <Text style={styles.chartTitle}>Weekly Sales Trend</Text>
          <View style={styles.barChartRow}>
            {weeklyTrend.map((point, index) => {
              const height = Math.max(24, Math.round((point / peak) * 100));
              return (
                <View key={`bar-${index}`} style={styles.barColumn}>
                  <View style={[styles.barFill, { height }]} />
                </View>
              );
            })}
          </View>

          <Text style={styles.chartTitle}>Live Product Breakdown</Text>
          <View style={styles.breakdownList}>
            {liveProducts.map((item) => {
              const sold = parseSalesCount(item.sales);
              const ratio = totalSold > 0 ? sold / totalSold : 0;
              return (
                <View key={item.id} style={styles.breakdownItem}>
                  <View style={styles.breakdownTopRow}>
                    <Text style={styles.breakdownName} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={styles.breakdownSold}>{sold} sold</Text>
                  </View>
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${Math.max(8, Math.round(ratio * 100))}%` },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>

          <View style={styles.modalFooter}>
            <Text style={styles.footerNote} numberOfLines={1}>
              Top performer: {topProduct ? topProduct.title : "N/A"}
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function AdminProductsScreen() {
  const router = useRouter();
  const [productList, setProductList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchText, setSearchText] = useState("");
  const [showPerformance, setShowPerformance] = useState(false);

  const fetchGames = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get("/api/games/");
      const games = Array.isArray(data) ? data : data?.games ?? [];
      setProductList(games.map(normaliseGame));
    } catch (err) {
      setError(err.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGames();
  }, [fetchGames]);

  const liveProducts = useMemo(() => {
    return productList.filter((item) => item.status === "Live");
  }, [productList]);

  const handleOpenProduct = (item) => {
    router.push({
      pathname: "/admin/product-description",
      params: {
        id: item.id,
        title: item.title,
        price: item.price,
        category: item.category,
        status: item.status,
        sales: item.sales,
        image: item.image,
      },
    });
  };

  const handleReject = (item) => {
    Alert.alert(
      "Archive product",
      `Archive "${item.title}"? It will be removed from the storefront.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Archive",
          style: "destructive",
          onPress: async () => {
            try {
              await api.put(`/api/games/${item.id}`, { status: "archived" });
              await fetchGames();
              Alert.alert("Archived", `"${item.title}" has been archived.`);
            } catch (err) {
              Alert.alert("Error", err.message || "Failed to archive product.");
            }
          },
        },
      ],
    );
  };

  const handleApprove = (item) => {
    Alert.alert(
      "Approve product",
      `Set "${item.title}" to Live? It will be visible on the storefront.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Approve",
          style: "default",
          onPress: async () => {
            try {
              await api.put(`/api/games/${item.id}`, { status: "published" });
              await fetchGames();
              Alert.alert("Approved", `"${item.title}" is now Live.`);
            } catch (err) {
              Alert.alert("Error", err.message || "Failed to approve product.");
            }
          },
        },
      ],
    );
  };

  const handleViewSpotlightListing = () => {
    router.push({
      pathname: "/admin/product-description",
      params: {
        title: spotlight.title,
        price: spotlight.price,
        category: "Featured",
        status: "Live",
        sales: spotlight.label,
        image: spotlight.image,
      },
    });
  };

  const filteredProducts = useMemo(() => {
    return productList.filter((item) => {
      const matchesFilter =
        activeFilter === "All" || item.status === activeFilter;
      const matchesSearch =
        !searchText.trim() ||
        item.title.toLowerCase().includes(searchText.toLowerCase()) ||
        item.category.toLowerCase().includes(searchText.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [productList, activeFilter, searchText]);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.backgroundLayer} pointerEvents="none">
        <LinearGradient
          colors={["#0b101f", "#0f1430", "#090c17"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.searchCard}>
          <PlatformIcon materialName="search" size={20} color="#7f8aa8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products or categories"
            placeholderTextColor="#7f8aa8"
            value={searchText}
            onChangeText={setSearchText}
          />
          <Pressable style={styles.searchAction}>
            <PlatformIcon materialName="tune" size={18} color="#dfe7ff" />
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {filters.map((filter) => {
            const isActive = filter === activeFilter;
            return (
              <Pressable
                key={filter}
                onPress={() => setActiveFilter(filter)}
                style={[styles.filterChip, isActive && styles.filterChipActive]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    isActive && styles.filterChipTextActive,
                  ]}
                >
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <SpotlightCard item={spotlight} onViewListing={handleViewSpotlightListing} />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Activity</Text>
          <Text style={styles.sectionNote}>
            {loading ? "Loading…" : `${filteredProducts.length} items`}
          </Text>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#5680ff" />
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable style={styles.retryButton} onPress={fetchGames}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.productGrid}>
            {filteredProducts.map((item) => (
              <ProductCard
                key={item.id}
                item={item}
                onPress={handleOpenProduct}
                onReject={handleReject}
                onApprove={handleApprove}
              />
            ))}
            {filteredProducts.length === 0 && (
              <Text style={styles.emptyText}>No products match this filter.</Text>
            )}
          </View>
        )}

        <Pressable
          style={styles.performanceButton}
          onPress={() => setShowPerformance(true)}
        >
          <PlatformIcon materialName="bar-chart" size={17} color="#dfe7ff" />
          <Text style={styles.performanceButtonText}>Performance</Text>
        </Pressable>
      </ScrollView>

      <PerformanceModal
        visible={showPerformance}
        onClose={() => setShowPerformance(false)}
        liveProducts={liveProducts}
      />

      <BottomNav role="admin" activeTab="products" />
    </SafeAreaView>
  );
}

const MemoizedAdminProductsScreen = memo(AdminProductsScreen);
export default MemoizedAdminProductsScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0b101f",
  },
  backgroundLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 120,
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  secondaryButtonText: {
    color: "#dfe7ff",
    fontWeight: "700",
  },
  searchCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    color: "#f6f8ff",
    fontSize: 14,
  },
  searchAction: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(29, 97, 231, 0.24)",
  },
  filterRow: {
    gap: 10,
    paddingBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  filterChipActive: {
    backgroundColor: "rgba(29, 97, 231, 0.25)",
    borderColor: "rgba(29, 97, 231, 0.55)",
  },
  filterChipText: {
    color: "#cbd4f1",
    fontSize: 12,
    fontWeight: "700",
  },
  filterChipTextActive: {
    color: "#f6f8ff",
  },
  spotlightCard: {
    borderRadius: 24,
    overflow: "hidden",
    minHeight: 280,
    justifyContent: "flex-end",
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  spotlightImage: {
    ...StyleSheet.absoluteFillObject,
  },
  spotlightBody: {
    padding: 18,
    gap: 8,
  },
  spotlightBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(223, 231, 255, 0.12)",
  },
  spotlightBadgeText: {
    color: "#dfe7ff",
    fontSize: 12,
    fontWeight: "700",
  },
  spotlightTitle: {
    color: "#f6f8ff",
    fontSize: 22,
    fontWeight: "800",
    lineHeight: 28,
  },
  spotlightSubtitle: {
    color: "#dfe7ff",
    fontSize: 13,
    fontWeight: "600",
  },
  spotlightDescription: {
    color: "#cbd4f1",
    fontSize: 13,
    lineHeight: 18,
  },
  spotlightActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 6,
  },
  performanceButton: {
    marginTop: 16,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
  },
  performanceButtonText: {
    color: "#dfe7ff",
    fontSize: 14,
    fontWeight: "800",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 12,
  },
  sectionTitle: {
    color: "#f6f8ff",
    fontSize: 18,
    fontWeight: "800",
  },
  sectionNote: {
    color: "#7f8aa8",
    fontSize: 12,
  },
  productGrid: {
    gap: 12,
  },
  productCard: {
    borderRadius: 22,
    overflow: "hidden",
    minHeight: 200,
    justifyContent: "flex-end",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  productImage: {
    ...StyleSheet.absoluteFillObject,
  },
  productBody: {
    padding: 16,
    gap: 6,
  },
  productTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  productTitle: {
    color: "#f6f8ff",
    fontSize: 18,
    fontWeight: "800",
  },
  productMeta: {
    color: "#cbd4f1",
    fontSize: 13,
  },
  productFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: 4,
  },
  productActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  actionButton: {
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
  },
  rejectButton: {},
  approveButton: {},
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(5, 8, 18, 0.76)",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  modalCard: {
    borderRadius: 22,
    backgroundColor: "rgba(15, 20, 40, 0.98)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    padding: 16,
    gap: 10,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: {
    color: "#f6f8ff",
    fontSize: 18,
    fontWeight: "800",
  },
  modalSubtitle: {
    color: "#b9c6e7",
    fontSize: 12,
  },
  kpiRow: {
    flexDirection: "row",
    gap: 8,
  },
  kpiCard: {
    flex: 1,
    borderRadius: 14,
    padding: 10,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    gap: 4,
  },
  kpiLabel: {
    color: "#9fb0d6",
    fontSize: 11,
  },
  kpiValue: {
    color: "#f6f8ff",
    fontSize: 16,
    fontWeight: "800",
  },
  chartTitle: {
    color: "#dfe7ff",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 4,
  },
  barChartRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 6,
    height: 112,
    paddingTop: 8,
  },
  barColumn: {
    flex: 1,
    justifyContent: "flex-end",
  },
  barFill: {
    width: "100%",
    borderRadius: 8,
    backgroundColor: "rgba(86, 160, 255, 0.9)",
  },
  breakdownList: {
    gap: 8,
  },
  breakdownItem: {
    gap: 6,
  },
  breakdownTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  breakdownName: {
    flex: 1,
    color: "#f6f8ff",
    fontSize: 12,
    fontWeight: "600",
  },
  breakdownSold: {
    color: "#9fb0d6",
    fontSize: 11,
  },
  progressTrack: {
    width: "100%",
    height: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.12)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: "rgba(79, 200, 139, 0.95)",
  },
  modalFooter: {
    marginTop: 2,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
    paddingTop: 10,
  },
  footerNote: {
    color: "#b9c6e7",
    fontSize: 12,
    fontWeight: "600",
  },
  loadingContainer: {
    paddingVertical: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  errorContainer: {
    paddingVertical: 32,
    alignItems: "center",
    gap: 14,
  },
  errorText: {
    color: "#ffb3b3",
    fontSize: 13,
    textAlign: "center",
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "rgba(86, 128, 255, 0.22)",
    borderWidth: 1,
    borderColor: "rgba(86, 128, 255, 0.42)",
  },
  retryButtonText: {
    color: "#dfe7ff",
    fontWeight: "700",
    fontSize: 13,
  },
  emptyText: {
    color: "#7f8aa8",
    fontSize: 13,
    textAlign: "center",
    paddingVertical: 24,
  },
});
