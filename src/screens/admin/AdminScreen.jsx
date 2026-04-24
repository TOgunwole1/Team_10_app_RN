import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { memo } from "react";
import {
    Alert,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { Appbar, Button, Card, useTheme } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import BottomNav from "../../components/BottomNav";

const defaultMetrics = [
  { id: "m1", label: "Live games", value: "18", icon: "sports-esports" },
  { id: "m2", label: "Pending reviews", value: "7", icon: "rate-review" },
  { id: "m3", label: "Revenue", value: "$12.4k", icon: "payments" },
  { id: "m4", label: "New users", value: "214", icon: "group" },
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

const FILTER_OPTIONS = ["All", "Live", "Pending", "Draft", "Archived"];

function handleTunePress() {
  Alert.alert(
    "Filter products",
    "Select a status to filter the product list.",
    [
      ...FILTER_OPTIONS.map((opt) => ({
        text: opt,
        onPress: () => {},
      })),
      { text: "Cancel", style: "cancel" },
    ],
  );
}

function AdminScreen({
  title = "Dashboard",
  subtitle = "Monitor the marketplace and keep everything moving.",
  activeTab = "dashboard",
  metrics = defaultMetrics,
  actions = defaultActions,
}) {
  const theme = useTheme();
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {Platform.OS === "android" ? (
        <Appbar.Header
          elevated
          style={[
            styles.androidAppbar,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <Appbar.Content
            title={title}
            subtitle={subtitle}
            titleStyle={styles.androidAppbarTitle}
            subtitleStyle={styles.androidAppbarSubtitle}
          />
          <Appbar.Action icon="tune" onPress={handleTunePress} />
        </Appbar.Header>
      ) : null}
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
        {Platform.OS === "android" ? (
          <Card mode="elevated" style={styles.androidHeroCard}>
            <Card.Content>
              <View style={styles.heroContent}>
                <View style={styles.heroBadge}>
                  <Ionicons name="shield-checkmark" size={14} color="#dfe7ff" />
                  <Text style={styles.heroBadgeText}>Admin Console</Text>
                </View>
                <Text style={styles.heroTitle}>{title}</Text>
                <Text style={styles.heroSubtitle}>{subtitle}</Text>
                <Button
                  mode="contained-tonal"
                  icon="insights"
                  onPress={() => router.push("/admin/reports")}
                >
                  View reports
                </Button>
              </View>
            </Card.Content>
          </Card>
        ) : (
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
        )}

        <View style={styles.metricsGrid}>
          {metrics.map((item) =>
            Platform.OS === "android" ? (
              <Card
                key={item.id}
                mode="outlined"
                style={styles.androidMetricCard}
              >
                <Card.Content>
                  <View style={styles.metricIconWrap}>
                    <MaterialIcons name={item.icon} size={18} color="#e8eeff" />
                  </View>
                  <Text style={styles.metricLabel}>{item.label}</Text>
                  <Text style={styles.metricValue}>{item.value}</Text>
                </Card.Content>
              </Card>
            ) : (
              <MetricCard key={item.id} item={item} />
            ),
          )}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick actions</Text>
          <Text style={styles.sectionNote}>Updated for {activeTab}</Text>
        </View>

        <View style={styles.actionList}>
          {actions.map((item) =>
            Platform.OS === "android" ? (
              <Card
                key={item.id}
                mode="outlined"
                style={styles.androidActionCard}
              >
                <Card.Content>
                  <Pressable
                    style={styles.actionRow}
                    onPress={() =>
                      item.route &&
                      router.push({
                        pathname: item.route,
                        params: item.params,
                      })
                    }
                  >
                    <View style={styles.actionIconWrap}>
                      <MaterialIcons
                        name={item.icon}
                        size={18}
                        color="#f6f8ff"
                      />
                    </View>
                    <View style={styles.actionTextWrap}>
                      <Text style={styles.actionTitle}>{item.title}</Text>
                      <Text style={styles.actionSubtitle}>{item.subtitle}</Text>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="#7f8aa8"
                    />
                  </Pressable>
                </Card.Content>
              </Card>
            ) : (
              <ActionRow
                key={item.id}
                item={item}
                onPress={() =>
                  item.route &&
                  router.push({ pathname: item.route, params: item.params })
                }
              />
            ),
          )}
        </View>
      </ScrollView>

      <BottomNav role="admin" activeTab={activeTab} />
    </SafeAreaView>
  );
}

const MemoizedAdminScreen = memo(AdminScreen);
export default MemoizedAdminScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0b101f",
  },
  backgroundLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  androidAppbar: {
    backgroundColor: "transparent",
  },
  androidAppbarTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  androidAppbarSubtitle: {
    fontSize: 12,
    fontWeight: "600",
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
  androidHeroCard: {
    marginHorizontal: 18,
    marginBottom: 18,
    backgroundColor: "#11172b",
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
  androidMetricCard: {
    width: "48%",
    minHeight: 108,
    marginBottom: 0,
    backgroundColor: "#11172b",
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
  androidActionCard: {
    backgroundColor: "#11172b",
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
