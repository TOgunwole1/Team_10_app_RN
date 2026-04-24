import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { memo, useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BottomNav from "../../components/BottomNav";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../utils/api";

// These time-series datasets have no backend source — shown as sample data only
const revenueSeries = [4.1, 4.8, 5.3, 6.9, 7.6];
const viewSeries = [22, 25, 29, 33, 38];
const refundSeries = [0.9, 0.8, 0.7, 0.6, 0.5];

function SparkBar({ value, max, color }) {
  const height = useMemo(
    () => (max === 0 ? 0 : (value / max) * 80),
    [value, max],
  );

  return (
    <LinearGradient
      colors={[color, "#e6edff"]}
      start={{ x: 0.5, y: 1 }}
      end={{ x: 0.5, y: 0 }}
      style={[styles.bar, { height }]}
    />
  );
}

const MemoSparkBar = memo(SparkBar);

function SeriesCard({ title, value, delta, icon, series, color, suffix }) {
  const max = useMemo(() => Math.max(...series, 0), [series]);
  const labels = useMemo(
    () =>
      ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].slice(0, series.length),
    [series.length],
  );

  return (
    <View style={styles.seriesCard}>
      <View style={styles.seriesHeader}>
        <View style={styles.seriesTitleRow}>
          <MaterialIcons name={icon} size={18} color="#dfe7ff" />
          <Text style={styles.seriesTitle}>{title}</Text>
        </View>
        <Text style={styles.seriesDelta}>{delta}</Text>
      </View>
      <Text style={styles.seriesValue}>
        {value}
        {suffix}
      </Text>
      <View style={styles.barCard}>
        <View style={styles.barGrid} pointerEvents="none">
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <View
              key={t}
              style={[styles.barGridLine, { bottom: `${t * 100}%` }]}
            />
          ))}
        </View>
        <View style={styles.barRow}>
          {series.map((v, idx) => (
            <View key={idx} style={styles.barColumn}>
              <Text style={styles.barValue}>{v}</Text>
              <MemoSparkBar value={v} max={max} color={color} />
              <Text style={styles.barLabel}>{labels[idx]}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const MemoSeriesCard = memo(SeriesCard);

export default function AnalyticsScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [games, setGames] = useState([]);
  const [gamesLoading, setGamesLoading] = useState(true);
  const [gamesError, setGamesError] = useState(null);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;

    (async () => {
      try {
        setGamesLoading(true);
        setGamesError(null);
        const data = await api.get(`/api/games/?creatorId=${user.id}`);
        if (!cancelled) {
          setGames(data?.games || []);
        }
      } catch (err) {
        if (!cancelled) {
          console.warn("AnalyticsScreen: failed to load games", err.message);
          setGamesError(err.message);
        }
      } finally {
        if (!cancelled) setGamesLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  // Real computed totals derived from the games list
  const gameCount = games.length;
  const totalPriceSum = useMemo(
    () => games.reduce((sum, g) => sum + (parseFloat(g.price) || 0), 0),
    [games],
  );
  const totalPriceDisplay = useMemo(
    () =>
      totalPriceSum >= 1000
        ? `$${(totalPriceSum / 1000).toFixed(1)}k`
        : `$${totalPriceSum.toFixed(2)}`,
    [totalPriceSum],
  );

  // Creates a CSV from real game data and opens the native share sheet
  const handleExportCsv = async () => {
    const header = "Title,Price,Status";
    const rows = games.map(
      (g) => `${g.title},${g.price ?? ""},${g.status ?? ""}`,
    );
    const csv = [header, ...rows].join("\n");

    try {
      await Share.share({
        title: "Games by listing (CSV)",
        message: csv,
      });
    } catch (error) {
      console.warn("CSV share failed", error);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.backgroundLayer} pointerEvents="none">
        <LinearGradient
          colors={["#0b101f", "#0d1126"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
      </View>
      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.headerRow}>
            <Pressable style={styles.iconButton} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={18} color="#dfe7ff" />
            </Pressable>
            <View style={styles.rangePill}>
              <Ionicons name="time-outline" size={14} color="#dfe7ff" />
              <Text style={styles.rangeText}>Last 30 days</Text>
            </View>
          </View>

          <View style={styles.hero}>
            <LinearGradient
              colors={["#1c2448", "#12172e"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroGradient}
            />
            <View style={styles.heroContent}>
              <View style={styles.heroBadgeRow}>
                <View style={styles.heroBadge}>
                  <MaterialIcons name="insights" size={14} color="#dce8ff" />
                  <Text style={styles.heroBadgeText}>Analytics</Text>
                </View>
              </View>
              <Text style={styles.heroTitle}>Performance overview</Text>
              <Text style={styles.heroSubtitle}>
                Revenue, engagement, and refund signals for your creator
                storefront.
              </Text>
              <View style={styles.heroMetrics}>
                <View style={styles.heroMetric}>
                  <Text style={styles.heroMetricLabel}>Listings</Text>
                  {gamesLoading ? (
                    <ActivityIndicator size="small" color="#7dd0ff" />
                  ) : (
                    <Text style={styles.heroMetricValue}>{gameCount}</Text>
                  )}
                  <Text style={styles.heroMetricDelta}>total games</Text>
                </View>
                <View style={styles.heroMetricDivider} />
                <View style={styles.heroMetric}>
                  <Text style={styles.heroMetricLabel}>Price sum</Text>
                  {gamesLoading ? (
                    <ActivityIndicator size="small" color="#7dd0ff" />
                  ) : (
                    <Text style={styles.heroMetricValue}>
                      {totalPriceDisplay}
                    </Text>
                  )}
                  <Text style={styles.heroMetricDelta}>catalogue value</Text>
                </View>
                <View style={styles.heroMetricDivider} />
                <View style={styles.heroMetric}>
                  <Text style={styles.heroMetricLabel}>Refund rate</Text>
                  <Text style={styles.heroMetricValue}>0.6%</Text>
                  <Text style={[styles.heroMetricDelta, styles.sampleLabel]}>
                    sample data
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.seriesGrid}>
            <MemoSeriesCard
              title="Revenue (sample)"
              value="$7.6k"
              delta="▲ +18%"
              icon="payments"
              series={revenueSeries}
              color="#7dd0ff"
              suffix=""
            />
            <MemoSeriesCard
              title="Views (sample)"
              value="38.2k"
              delta="▲ +12%"
              icon="show-chart"
              series={viewSeries}
              color="#a6b5ff"
              suffix=""
            />
            <MemoSeriesCard
              title="Refunds (sample)"
              value="0.6%"
              delta="▼ -0.2 pts"
              icon="undo"
              series={refundSeries}
              color="#ffb56b"
              suffix=""
            />
          </View>

          {/* Sample data notice for time-series charts */}
          <View style={styles.sampleNotice}>
            <MaterialIcons name="info-outline" size={13} color="#9eb1d6" />
            <Text style={styles.sampleNoticeText}>
              Chart trends are sample data — time-series analytics endpoints are
              not yet available.
            </Text>
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <MaterialIcons
                  name="stacked-line-chart"
                  size={18}
                  color="#dfe7ff"
                />
                <Text style={styles.sectionTitle}>Games by listing</Text>
              </View>
              <Pressable
                style={[
                  styles.linkButton,
                  (gamesLoading || games.length === 0) &&
                    styles.linkButtonDisabled,
                ]}
                onPress={handleExportCsv}
                disabled={gamesLoading || games.length === 0}
              >
                <Text style={styles.linkButtonText}>Export CSV</Text>
              </Pressable>
            </View>

            {gamesLoading && (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color="#7dd0ff" />
                <Text style={styles.loadingText}>Loading games…</Text>
              </View>
            )}

            {!gamesLoading && gamesError && (
              <Text style={styles.errorText}>
                Could not load games: {gamesError}
              </Text>
            )}

            {!gamesLoading && !gamesError && games.length === 0 && (
              <Text style={styles.emptyText}>No games found.</Text>
            )}

            {!gamesLoading &&
              !gamesError &&
              games.map((game) => (
                <View key={game.id} style={styles.listRow}>
                  <View style={styles.listLabelGroup}>
                    <Text style={styles.listLabel}>{game.title}</Text>
                    {game.status ? (
                      <Text style={styles.listStatus}>{game.status}</Text>
                    ) : null}
                  </View>
                  <Text style={styles.listValue}>
                    {game.price != null ? `$${parseFloat(game.price).toFixed(2)}` : "—"}
                  </Text>
                </View>
              ))}
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <MaterialIcons name="visibility" size={18} color="#dfe7ff" />
                <Text style={styles.sectionTitle}>View funnel</Text>
              </View>
              <Text style={styles.sectionHint}>
                Sample data
              </Text>
            </View>
            <View style={styles.funnelRow}>
              <View style={styles.funnelStep}>
                <Text style={styles.funnelLabel}>Landing</Text>
                <Text style={styles.funnelValue}>38.2k</Text>
                <Text style={styles.funnelDelta}>+9%</Text>
              </View>
              <View style={styles.funnelConnector} />
              <View style={styles.funnelStep}>
                <Text style={styles.funnelLabel}>Wishlist</Text>
                <Text style={styles.funnelValue}>9.4k</Text>
                <Text style={styles.funnelDelta}>+5%</Text>
              </View>
              <View style={styles.funnelConnector} />
              <View style={styles.funnelStep}>
                <Text style={styles.funnelLabel}>Checkout</Text>
                <Text style={styles.funnelValue}>3.1k</Text>
                <Text style={styles.funnelDelta}>+7%</Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
      {/* Bottom Navigation - Fixed absolute positioning */}
      <BottomNav role="creator" activeTab="rocket" />
    </SafeAreaView>
  );
}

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
    paddingBottom: 120,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    marginTop: 6,
  },
  iconButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: "transparent",
  },
  iconButtonText: {
    color: "#dfe7ff",
    fontSize: 14,
    fontWeight: "700",
  },
  rangePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(223,231,255,0.24)",
    backgroundColor: "rgba(12, 16, 34, 0.6)",
  },
  rangeText: {
    color: "#dfe7ff",
    fontSize: 13,
    fontWeight: "700",
  },
  hero: {
    marginHorizontal: 18,
    marginTop: 12,
    borderRadius: 22,
    overflow: "hidden",
    position: "relative",
  },
  heroGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  heroContent: {
    padding: 20,
    gap: 10,
  },
  heroBadgeRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  heroBadge: {
    backgroundColor: "rgba(223, 231, 255, 0.12)",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: "row",
    gap: 6,
  },
  heroBadgeSecondary: {
    backgroundColor: "rgba(223, 231, 255, 0.08)",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: "row",
    gap: 6,
  },
  heroBadgeText: {
    color: "#dfe7ff",
    fontSize: 12,
    fontWeight: "700",
  },
  heroTitle: {
    color: "#f6f8ff",
    fontSize: 22,
    fontWeight: "800",
    lineHeight: 28,
  },
  heroSubtitle: {
    color: "#cbd4f1",
    fontSize: 14,
    lineHeight: 20,
  },
  heroMetrics: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    backgroundColor: "rgba(12, 16, 34, 0.6)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(223,231,255,0.14)",
  },
  heroMetric: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 6,
  },
  heroMetricDivider: {
    width: 1,
    height: "80%",
    backgroundColor: "rgba(223,231,255,0.08)",
  },
  heroMetricLabel: {
    color: "#9eb1d6",
    fontSize: 12,
    fontWeight: "700",
  },
  heroMetricValue: {
    color: "#f6f8ff",
    fontSize: 18,
    fontWeight: "800",
  },
  heroMetricDelta: {
    color: "#8ad4a3",
    fontSize: 12,
    fontWeight: "700",
  },
  seriesGrid: {
    paddingHorizontal: 18,
    marginTop: 18,
    gap: 12,
  },
  seriesCard: {
    backgroundColor: "#11172b",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    gap: 8,
  },
  seriesHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  seriesTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  seriesTitle: {
    color: "#f3f6ff",
    fontSize: 14,
    fontWeight: "800",
  },
  seriesDelta: {
    color: "#8ad4a3",
    fontSize: 12,
    fontWeight: "700",
  },
  seriesValue: {
    color: "#f6f8ff",
    fontSize: 20,
    fontWeight: "800",
  },
  barRowBg: {
    marginTop: 8,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  barCard: {
    marginTop: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    backgroundColor: "rgba(7,9,15,0.45)",
    overflow: "hidden",
  },
  barGrid: {
    ...StyleSheet.absoluteFillObject,
  },
  barGridLine: {
    position: "absolute",
    left: 0,
    right: 0,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  barRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  barColumn: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  bar: {
    width: 16,
    borderRadius: 8,
  },
  barValue: {
    color: "#f6f8ff",
    fontSize: 12,
    fontWeight: "800",
  },
  barLabel: {
    color: "#9eb1d6",
    fontSize: 11,
    fontWeight: "700",
  },
  sectionCard: {
    backgroundColor: "#11172b",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    marginHorizontal: 18,
    marginTop: 14,
    gap: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    color: "#f3f6ff",
    fontSize: 16,
    fontWeight: "800",
  },
  sectionHint: {
    color: "#9eb1d6",
    fontSize: 12,
    fontWeight: "700",
  },
  linkButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(223,231,255,0.18)",
    backgroundColor: "rgba(223,231,255,0.08)",
    minWidth: 110,
    alignItems: "center",
  },
  linkButtonText: {
    color: "#9eb1d6",
    fontSize: 12,
    fontWeight: "700",
  },
  listRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
  },
  listLabelGroup: {
    flexDirection: "column",
    gap: 2,
    flex: 1,
    marginRight: 8,
  },
  listLabel: {
    color: "#cbd4f1",
    fontSize: 14,
    fontWeight: "700",
  },
  listStatus: {
    color: "#9eb1d6",
    fontSize: 11,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  listValue: {
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "800",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
  },
  loadingText: {
    color: "#9eb1d6",
    fontSize: 13,
    fontWeight: "600",
  },
  errorText: {
    color: "#ff8080",
    fontSize: 13,
    fontWeight: "600",
    paddingVertical: 4,
  },
  emptyText: {
    color: "#9eb1d6",
    fontSize: 13,
    fontWeight: "600",
    paddingVertical: 4,
  },
  linkButtonDisabled: {
    opacity: 0.4,
  },
  sampleNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    marginHorizontal: 18,
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "rgba(158,177,214,0.07)",
    borderWidth: 1,
    borderColor: "rgba(158,177,214,0.15)",
  },
  sampleNoticeText: {
    color: "#9eb1d6",
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
    lineHeight: 17,
  },
  sampleLabel: {
    color: "#9eb1d6",
    fontStyle: "italic",
  },
  funnelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  funnelStep: {
    flex: 1,
    backgroundColor: "rgba(223,231,255,0.06)",
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: "rgba(223,231,255,0.08)",
    gap: 4,
  },
  funnelConnector: {
    width: 8,
    height: 2,
    backgroundColor: "rgba(223,231,255,0.2)",
  },
  funnelLabel: {
    color: "#9eb1d6",
    fontSize: 12,
    fontWeight: "700",
  },
  funnelValue: {
    color: "#f6f8ff",
    fontSize: 15,
    fontWeight: "800",
  },
  funnelDelta: {
    color: "#8ad4a3",
    fontSize: 12,
    fontWeight: "700",
  },
});
