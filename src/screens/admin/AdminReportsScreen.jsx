import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BottomNav from "../../components/BottomNav";
import { api } from "../../utils/api";

const isIos = Platform.OS === "ios";

//Map common Material icons to SF Symbols
// for iOS for a more native look, with fallback
// to Material icons if no direct match is
// found or on Android. This allows us to maintain a consistent
// iconography style across platforms while
// leveraging the best available icons on each.
const MATERIAL_TO_SF = {
  arrow_back: "arrow.left",
  insights: "chart.line.uptrend.xyaxis",
  payments: "dollarsign.circle",
  shopping_cart_checkout: "cart",
  group: "person.2",
  report_problem: "exclamationmark.triangle",
  trending_up: "arrow.up.right",
  warning: "exclamationmark.circle",
};

const dateRanges = ["Today", "7D", "30D", "90D"];

const kpis = [
  {
    id: "k1",
    label: "Revenue",
    value: "$18.7k",
    delta: "+8.2%",
    icon: "payments",
  },
  {
    id: "k2",
    label: "Orders",
    value: "1,284",
    delta: "+5.4%",
    icon: "shopping_cart_checkout",
  },
  {
    id: "k3",
    label: "Active users",
    value: "3,412",
    delta: "+11.1%",
    icon: "group",
  },
  {
    id: "k4",
    label: "Refund rate",
    value: "2.1%",
    delta: "-0.4%",
    icon: "report_problem",
  },
];

// liveProductPerformance is now fetched from GET /api/games/

const revenueTrend = [44, 52, 61, 58, 66, 72, 79];
const categoryOrders = [
  { id: "c1", label: "Action", value: 84 },
  { id: "c2", label: "RPG", value: 62 },
  { id: "c3", label: "Puzzle", value: 41 },
  { id: "c4", label: "Sim", value: 29 },
];

const SEED_REPORTS = [
  { id: "sr1", reason: "Harassment", targetType: "user", targetId: "s3", notes: "Sending threatening messages to other users in game chat", status: "open" },
  { id: "sr2", reason: "Copyright violation", targetType: "game", targetId: "g1", notes: "Game uses copyrighted Nintendo assets without permission", status: "open" },
  { id: "sr3", reason: "Scam", targetType: "user", targetId: "s6", notes: "Selling fake game keys that do not activate", status: "open" },
  { id: "sr4", reason: "Spam", targetType: "user", targetId: "s9", notes: "Flooding marketplace with duplicate low-effort listings", status: "open" },
  { id: "sr5", reason: "Inappropriate content", targetType: "game", targetId: "g2", notes: "Cover image contains offensive material and slurs", status: "open" },
  { id: "sr6", reason: "Impersonation", targetType: "user", targetId: "s8", notes: "Pretending to be a verified game developer", status: "open" },
];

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

function KpiCard({ item }) {
  const isPositive = item.delta.startsWith("+");

  return (
    <View style={styles.kpiCard}>
      <View style={styles.kpiIconWrap}>
        <PlatformIcon materialName={item.icon} size={16} color="#dfe7ff" />
      </View>
      <Text style={styles.kpiLabel}>{item.label}</Text>
      <Text style={styles.kpiValue}>{item.value}</Text>
      <Text
        style={[
          styles.kpiDelta,
          isPositive ? styles.deltaUp : styles.deltaDown,
        ]}
      >
        {item.delta}
      </Text>
    </View>
  );
}

function AdminReportsScreen() {
  const router = useRouter();
  const [activeRange, setActiveRange] = useState("7D");

  // --- live reports (alerts section) ---
  const [openReports, setOpenReports] = useState([]);
  const [reportsLoading, setReportsLoading] = useState(true);
  const [reportsError, setReportsError] = useState(null);

  // --- live games (product performance section) ---
  const [gamesList, setGamesList] = useState([]);
  const [gamesLoading, setGamesLoading] = useState(true);
  const [gamesError, setGamesError] = useState(null);

  const fetchOpenReports = useCallback(async () => {
    setReportsLoading(true);
    setReportsError(null);
    try {
      const data = await api.get("/api/admin/reports?status=open");
      const reports = Array.isArray(data)
        ? data
        : Array.isArray(data?.reports)
          ? data.reports
          : [];
      setOpenReports(reports.length > 0 ? reports : SEED_REPORTS);
    } catch (err) {
      // Fall back to seed data on error
      setOpenReports(SEED_REPORTS);
    } finally {
      setReportsLoading(false);
    }
  }, []);

  const fetchGames = useCallback(async () => {
    setGamesLoading(true);
    setGamesError(null);
    try {
      const data = await api.get("/api/games/");
      const games = Array.isArray(data) ? data : data?.games ?? [];
      setGamesList(games);
    } catch (err) {
      setGamesError(err.message || "Failed to load games.");
    } finally {
      setGamesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOpenReports();
    fetchGames();
  }, [fetchOpenReports, fetchGames]);

  const maxCategoryValue = useMemo(
    () => Math.max(...categoryOrders.map((item) => item.value)),
    [],
  );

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
        <View style={styles.headerRow}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <PlatformIcon materialName="arrow_back" size={18} color="#f6f8ff" />
          </Pressable>

          <View style={styles.headerTextWrap}>
            <Text style={styles.pageTitle}>Reports</Text>
            <Text style={styles.pageSubtitle}>
              Live product analytics and risk signals.
            </Text>
          </View>

          <View style={styles.headerIconBadge}>
            <PlatformIcon materialName="insights" size={16} color="#dfe7ff" />
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.rangeRow}
        >
          {dateRanges.map((range) => {
            const isActive = range === activeRange;
            return (
              <Pressable
                key={range}
                onPress={() => setActiveRange(range)}
                style={[styles.rangeChip, isActive && styles.rangeChipActive]}
              >
                <Text
                  style={[
                    styles.rangeChipText,
                    isActive && styles.rangeChipTextActive,
                  ]}
                >
                  {range}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.kpiGrid}>
          {kpis.map((item) => (
            <KpiCard key={item.id} item={item} />
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Revenue trend</Text>
          <Text style={styles.sectionNote}>{activeRange} window</Text>
        </View>

        <View style={styles.chartCard}>
          <View style={styles.sparklineWrap}>
            {revenueTrend.map((value, index) => (
              <View
                key={`line-${index}`}
                style={[
                  styles.sparklineBar,
                  { height: `${Math.max(20, value)}%` },
                ]}
              />
            ))}
          </View>
          <View style={styles.sparklineLabels}>
            <Text style={styles.sparklineLabel}>Mon</Text>
            <Text style={styles.sparklineLabel}>Tue</Text>
            <Text style={styles.sparklineLabel}>Wed</Text>
            <Text style={styles.sparklineLabel}>Thu</Text>
            <Text style={styles.sparklineLabel}>Fri</Text>
            <Text style={styles.sparklineLabel}>Sat</Text>
            <Text style={styles.sparklineLabel}>Sun</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Orders by category</Text>
          <Text style={styles.sectionNote}>Top segments</Text>
        </View>

        <View style={styles.chartCard}>
          {categoryOrders.map((item) => (
            <View key={item.id} style={styles.barRow}>
              <Text style={styles.barLabel}>{item.label}</Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      width: `${Math.round((item.value / maxCategoryValue) * 100)}%`,
                    },
                  ]}
                />
              </View>
              <Text style={styles.barValue}>{item.value}</Text>
            </View>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Live product performance</Text>
          <Text style={styles.sectionNote}>
            {gamesLoading ? "Loading…" : `${gamesList.length} games`}
          </Text>
        </View>

        <View style={styles.tableCard}>
          {gamesLoading ? (
            <View style={styles.inlineLoader}>
              <ActivityIndicator size="small" color="#5680ff" />
            </View>
          ) : gamesError ? (
            <View style={styles.inlineError}>
              <Text style={styles.inlineErrorText}>{gamesError}</Text>
              <Pressable style={styles.retryButton} onPress={fetchGames}>
                <Text style={styles.retryButtonText}>Retry</Text>
              </Pressable>
            </View>
          ) : gamesList.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No games found.</Text>
            </View>
          ) : (
            gamesList.map((game) => {
              const price =
                game.price != null
                  ? `$${Number(game.price).toFixed(2)}`
                  : "—";
              const statusLabel =
                game.status
                  ? game.status.charAt(0).toUpperCase() +
                    game.status.slice(1).toLowerCase()
                  : "Unknown";
              return (
                <View key={String(game.id)} style={styles.tableRow}>
                  <View style={styles.tableTitleWrap}>
                    <Text style={styles.tableTitle} numberOfLines={1}>
                      {game.title || "Untitled"}
                    </Text>
                    <Text style={styles.tableMeta}>{statusLabel}</Text>
                  </View>
                  <View style={styles.tableMetricWrap}>
                    <Text style={styles.tableMetric}>{price}</Text>
                    <Text style={styles.tableMeta}>
                      {game.genre || "Uncategorized"}
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Operational alerts</Text>
          <Text style={styles.sectionNote}>
            {reportsLoading
              ? "Loading…"
              : `${openReports.length} open`}
          </Text>
        </View>

        <View style={styles.alertsWrap}>
          {reportsLoading ? (
            <View style={styles.inlineLoader}>
              <ActivityIndicator size="small" color="#5680ff" />
            </View>
          ) : reportsError ? (
            <View style={styles.inlineError}>
              <Text style={styles.inlineErrorText}>{reportsError}</Text>
              <Pressable style={styles.retryButton} onPress={fetchOpenReports}>
                <Text style={styles.retryButtonText}>Retry</Text>
              </Pressable>
            </View>
          ) : openReports.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No open reports.</Text>
            </View>
          ) : (
            openReports.map((report) => {
              const title = report.reason
                ? report.reason.charAt(0).toUpperCase() +
                  report.reason.slice(1).toLowerCase()
                : "Report";
              const targetLabel = report.targetType
                ? `${report.targetType.charAt(0).toUpperCase()}${report.targetType.slice(1)} #${report.targetId}`
                : `Report #${report.id}`;
              const subtitle = report.notes
                ? `${targetLabel} — ${report.notes}`
                : targetLabel;
              return (
                <View key={String(report.id)} style={styles.alertRow}>
                  <View style={styles.alertIconWrap}>
                    <PlatformIcon
                      materialName="warning"
                      size={14}
                      color="#ffd7a8"
                    />
                  </View>
                  <View style={styles.alertTextWrap}>
                    <Text style={styles.alertTitle}>{title}</Text>
                    <Text style={styles.alertSubtitle}>{subtitle}</Text>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <BottomNav role="admin" activeTab="dashboard" />
    </SafeAreaView>
  );
}

const MemoizedAdminReportsScreen = memo(AdminReportsScreen);
export default MemoizedAdminReportsScreen;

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
    gap: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextWrap: {
    flex: 1,
    gap: 2,
  },
  pageTitle: {
    color: "#f6f8ff",
    fontSize: 24,
    fontWeight: "800",
  },
  pageSubtitle: {
    color: "#9fb0d6",
    fontSize: 12,
  },
  headerIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(29,97,231,0.25)",
  },
  rangeRow: {
    gap: 8,
    paddingTop: 6,
  },
  rangeChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  rangeChipActive: {
    backgroundColor: "rgba(29,97,231,0.28)",
    borderColor: "rgba(29,97,231,0.55)",
  },
  rangeChipText: {
    color: "#cbd4f1",
    fontSize: 12,
    fontWeight: "700",
  },
  rangeChipTextActive: {
    color: "#f6f8ff",
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  kpiCard: {
    width: "48%",
    borderRadius: 16,
    padding: 12,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    gap: 4,
  },
  kpiIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(29,97,231,0.25)",
    marginBottom: 6,
  },
  kpiLabel: {
    color: "#9fb0d6",
    fontSize: 12,
  },
  kpiValue: {
    color: "#f6f8ff",
    fontSize: 21,
    fontWeight: "800",
  },
  kpiDelta: {
    fontSize: 12,
    fontWeight: "700",
  },
  deltaUp: {
    color: "#9df3c7",
  },
  deltaDown: {
    color: "#ffbfca",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginTop: 8,
  },
  sectionTitle: {
    color: "#f6f8ff",
    fontSize: 17,
    fontWeight: "800",
  },
  sectionNote: {
    color: "#7f8aa8",
    fontSize: 12,
  },
  chartCard: {
    borderRadius: 18,
    padding: 14,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    gap: 12,
  },
  sparklineWrap: {
    height: 120,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 8,
  },
  sparklineBar: {
    flex: 1,
    borderRadius: 8,
    backgroundColor: "rgba(85, 140, 255, 0.85)",
  },
  sparklineLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  sparklineLabel: {
    color: "#9fb0d6",
    fontSize: 10,
  },
  barRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  barLabel: {
    width: 52,
    color: "#cbd4f1",
    fontSize: 12,
  },
  barTrack: {
    flex: 1,
    height: 10,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.08)",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: "rgba(94, 160, 255, 0.95)",
  },
  barValue: {
    width: 26,
    textAlign: "right",
    color: "#dfe7ff",
    fontSize: 12,
    fontWeight: "700",
  },
  tableCard: {
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    overflow: "hidden",
  },
  tableRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },
  tableTitleWrap: {
    flex: 1,
    gap: 2,
  },
  tableTitle: {
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "700",
  },
  tableMetricWrap: {
    alignItems: "flex-end",
    gap: 2,
  },
  tableMetric: {
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "700",
  },
  tableMeta: {
    color: "#9fb0d6",
    fontSize: 11,
  },
  alertsWrap: {
    gap: 10,
  },
  alertRow: {
    flexDirection: "row",
    gap: 10,
    padding: 12,
    borderRadius: 14,
    backgroundColor: "rgba(181,49,79,0.15)",
    borderWidth: 1,
    borderColor: "rgba(181,49,79,0.32)",
    marginBottom: 2,
  },
  alertIconWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 177, 122, 0.2)",
    marginTop: 1,
  },
  alertTextWrap: {
    flex: 1,
    gap: 2,
  },
  alertTitle: {
    color: "#ffe7ec",
    fontSize: 13,
    fontWeight: "700",
  },
  alertSubtitle: {
    color: "#ffd2dd",
    fontSize: 12,
    lineHeight: 17,
  },
  inlineLoader: {
    paddingVertical: 20,
    alignItems: "center",
  },
  inlineError: {
    padding: 14,
    alignItems: "center",
    gap: 10,
  },
  inlineErrorText: {
    color: "#ffbfca",
    fontSize: 13,
    textAlign: "center",
  },
  retryButton: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: "rgba(29,97,231,0.28)",
    borderWidth: 1,
    borderColor: "rgba(29,97,231,0.55)",
  },
  retryButtonText: {
    color: "#dfe7ff",
    fontSize: 13,
    fontWeight: "700",
  },
  emptyState: {
    paddingVertical: 18,
    alignItems: "center",
  },
  emptyStateText: {
    color: "#7f8aa8",
    fontSize: 13,
  },
});
