import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { memo, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BottomNav from "../../components/BottomNav";
import { api } from "../../utils/api";

const METRIC_TEMPLATE = [
  { id: "m1", label: "Live games", value: "—", icon: "sports-esports" },
  { id: "m2", label: "Pending reviews", value: "—", icon: "rate-review" },
  { id: "m3", label: "Revenue", value: "—", icon: "payments" },
  { id: "m4", label: "New users", value: "—", icon: "group" },
];

const defaultActions = [
  {
    id: "a1",
    title: "Review submissions",
    subtitle: "Approve or reject new games",
    icon: "fact-check",
    route: "/admin/products",
    params: { filter: "Pending" },
  },
  {
    id: "a2",
    title: "Manage categories",
    subtitle: "Keep marketplace navigation tidy",
    icon: "category",
    route: "/admin/products",
    params: { filter: "All" },
  },
  {
    id: "a3",
    title: "Moderation queue",
    subtitle: "Follow up on flagged items",
    icon: "report",
    route: "/admin/users",
    params: { filter: "Flagged" },
  },
];

function MetricCard({ item }) {
  return (
    <View style={styles.metricCard}>
      <View style={styles.metricIconWrap}>
        <MaterialIcons name={item.icon} size={18} color="#e8eeff" />
      </View>
      <Text style={styles.metricLabel}>{item.label}</Text>
      <Text style={styles.metricValue}>{item.value}</Text>
    </View>
  );
}

function ActionRow({ item, onPress }) {
  return (
    <Pressable style={styles.actionRow} onPress={onPress}>
      <View style={styles.actionIconWrap}>
        <MaterialIcons name={item.icon} size={18} color="#f6f8ff" />
      </View>
      <View style={styles.actionTextWrap}>
        <Text style={styles.actionTitle}>{item.title}</Text>
        <Text style={styles.actionSubtitle}>{item.subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#7f8aa8" />
    </Pressable>
  );
}

function AdminDashboardScreen({
  title = "Dashboard",
  subtitle = "Monitor the marketplace and keep everything moving.",
  activeTab = "dashboard",
  actions = defaultActions,
}) {
  const router = useRouter();
  const [metrics, setMetrics] = useState(METRIC_TEMPLATE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchMetrics() {
      setLoading(true);
      try {
        const [gamesData, reportsData] = await Promise.allSettled([
          api.get("/api/games/"),
          api.get("/api/admin/reports?status=open"),
        ]);

        if (cancelled) return;

        const liveGames =
          gamesData.status === "fulfilled" && Array.isArray(gamesData.value)
            ? gamesData.value.filter((g) => g.status === "published").length
            : null;

        const pendingReviews =
          gamesData.status === "fulfilled" && Array.isArray(gamesData.value)
            ? gamesData.value.filter((g) => g.status === "draft").length
            : null;

        const openReports =
          reportsData.status === "fulfilled" &&
          Array.isArray(reportsData.value)
            ? reportsData.value.length
            : null;

        setMetrics([
          {
            id: "m1",
            label: "Live games",
            value: liveGames !== null ? String(liveGames) : "—",
            icon: "sports-esports",
          },
          {
            id: "m2",
            label: "Pending reviews",
            value: pendingReviews !== null ? String(pendingReviews) : "—",
            icon: "rate-review",
          },
          {
            id: "m3",
            label: "Moderation queue",
            value: openReports !== null ? String(openReports) : "—",
            icon: "report",
          },
          {
            id: "m4",
            label: "New users",
            value: "—",
            icon: "group",
          },
        ]);
      } catch {
        if (!cancelled) {
          // Leave metrics as the "—" template on unexpected error.
          setMetrics(METRIC_TEMPLATE);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchMetrics();
    return () => {
      cancelled = true;
    };
  }, []);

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
        <View style={styles.heroCard}>
          <LinearGradient
            colors={["rgba(50, 88, 190, 0.55)", "rgba(19, 24, 49, 0.92)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.heroContent}>
            <View style={styles.heroBadge}>
              <Ionicons name="shield-checkmark" size={14} color="#dfe7ff" />
              <Text style={styles.heroBadgeText}>Admin Console</Text>
            </View>
            <Text style={styles.heroTitle}>{title}</Text>
            <Text style={styles.heroSubtitle}>{subtitle}</Text>

            <View style={styles.heroActions}>
              <Pressable
                style={styles.secondaryButton}
                onPress={() => router.push("/admin/reports")}
              >
                <MaterialIcons name="insights" size={16} color="#dfe7ff" />
                <Text style={styles.secondaryButtonText}>View reports</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {loading ? (
          <View style={styles.metricsLoading}>
            <ActivityIndicator size="large" color="#3258be" />
          </View>
        ) : (
          <View style={styles.metricsGrid}>
            {metrics.map((item) => (
              <MetricCard key={item.id} item={item} />
            ))}
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick actions</Text>
          <Text style={styles.sectionNote}>Updated for {activeTab}</Text>
        </View>

        <View style={styles.actionList}>
          {actions.map((item) => (
            <ActionRow
              key={item.id}
              item={item}
              onPress={() =>
                item.route &&
                router.push({ pathname: item.route, params: item.params })
              }
            />
          ))}
        </View>
      </ScrollView>

      <BottomNav role="admin" activeTab={activeTab} />
    </SafeAreaView>
  );
}

const MemoizedAdminDashboardScreen = memo(AdminDashboardScreen);
export default MemoizedAdminDashboardScreen;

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
  heroCard: {
    borderRadius: 24,
    overflow: "hidden",
    minHeight: 210,
    justifyContent: "flex-end",
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  heroContent: {
    padding: 20,
    gap: 10,
  },
  heroBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(223, 231, 255, 0.12)",
  },
  heroBadgeText: {
    color: "#dfe7ff",
    fontSize: 12,
    fontWeight: "700",
  },
  heroTitle: {
    color: "#f6f8ff",
    fontSize: 28,
    fontWeight: "800",
    lineHeight: 33,
  },
  heroSubtitle: {
    color: "#cbd4f1",
    fontSize: 14,
    lineHeight: 20,
    maxWidth: 320,
  },
  heroActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
    flexWrap: "wrap",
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
  metricsLoading: {
    height: 236,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 22,
  },
  metricCard: {
    width: "48%",
    minHeight: 108,
    borderRadius: 20,
    padding: 14,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  metricIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: "rgba(29, 97, 231, 0.24)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  metricLabel: {
    color: "#cbd4f1",
    fontSize: 12,
  },
  metricValue: {
    color: "#f6f8ff",
    fontSize: 24,
    fontWeight: "800",
    marginTop: 4,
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
  actionList: {
    gap: 12,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  actionIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(29, 97, 231, 0.26)",
  },
  actionTextWrap: {
    flex: 1,
    gap: 2,
  },
  actionTitle: {
    color: "#f6f8ff",
    fontSize: 15,
    fontWeight: "700",
  },
  actionSubtitle: {
    color: "#cbd4f1",
    fontSize: 12,
    lineHeight: 17,
  },
});
