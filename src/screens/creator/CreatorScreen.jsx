import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { memo, useCallback, useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BottomNav from "../../components/BottomNav";
import Header from "../../components/Header";

const listings = [
  {
    id: "lst-1",
    title: "Neon Valley Nights",
    status: "Live",
    revenue: "$4.2k",
    views: "38k",
    image:
      "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "lst-2",
    title: "Signal Bloom",
    status: "Draft",
    revenue: "$0",
    views: "—",
    image:
      "https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "lst-3",
    title: "Starforge Valley",
    status: "Playtest",
    revenue: "$640",
    views: "9.2k",
    image:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80",
  },
];

const metrics = [
  { id: "m1", label: "Active listings", value: "3", icon: "rocket-launch" },
  { id: "m2", label: "Drafts", value: "4", icon: "edit" },
  { id: "m3", label: "Views (30d)", value: "52.8k", icon: "show-chart" },
  { id: "m4", label: "Revenue (30d)", value: "$6.9k", icon: "payments" },
];

function ListingCard({ item, router }) {
  const statusStyle = useMemo(() => {
    if (item.status === "Live") return styles.statusLive;
    if (item.status === "Playtest") return styles.statusPlaytest;
    return styles.statusDraft;
  }, [item.status]);

  const handleEdit = () => {
    router.push({
      pathname: "/creator/new-listing/step1",
      params: { listingId: item.id, mode: "edit" },
    });
  };

  const handleView = () => {
    router.push({
      pathname: "/game-description",
      params: { gameId: item.id, gameTitle: item.title },
    });
  };

  return (
    <View style={styles.card}>
      <Image source={item.image} style={styles.cardImage} contentFit="cover" />
      <LinearGradient
        colors={["rgba(7,9,15,0.05)", "rgba(7,9,15,0.8)"]}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={styles.cardBody}>
        <View style={styles.cardTopRow}>
          <View style={[styles.statusPill, statusStyle]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
          <View style={styles.metricsRow}>
            <Text style={styles.metricBadge}>{item.views} views</Text>
            <Text style={styles.metricBadge}>{item.revenue}</Text>
          </View>
        </View>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <View style={styles.cardActions}>
          <Pressable style={styles.primaryPill} onPress={handleEdit}>
            <Text style={styles.primaryPillText}>Edit</Text>
          </Pressable>
          <Pressable style={styles.secondaryPill} onPress={handleView}>
            <Text style={styles.secondaryPillText}>View</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const MemoListingCard = memo(ListingCard);

export default function CreatorScreen() {
  const router = useRouter();
  const handleProfilePress = useCallback(() => {
    router.push({ pathname: "/settings", params: { role: "creator" } });
  }, [router]);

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
          <Header onProfilePress={handleProfilePress} />

          <View style={styles.hero}>
            <LinearGradient
              colors={["rgba(28,36,72,0.7)", "rgba(16,21,44,0.85)"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroGradient}
            />
            <View style={styles.heroContent}>
              <View style={styles.heroBadgeRow}>
                <View style={styles.heroBadge}>
                  <Ionicons name="rocket" size={14} color="#dce8ff" />
                  <Text style={styles.heroBadgeText}>Creator hub</Text>
                </View>
              </View>
              <Text style={styles.heroTitle}>Ship your next drop faster.</Text>
              <Text style={styles.heroSubtitle}>
                Manage listings, iterate on builds, and track engagement from
                one view.
              </Text>
              <View style={styles.heroActions}>
                <Pressable
                  style={styles.ctaPrimary}
                  onPress={() => router.push("/creator/new-listing/step1")}
                >
                  <Ionicons name="add" size={16} color="#ffffff" />
                  <Text style={styles.ctaPrimaryText}>New listing</Text>
                </Pressable>
              </View>
            </View>
            <Image
              source="https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80"
              style={styles.heroArt}
              contentFit="cover"
              pointerEvents="none"
            />
          </View>

          <View style={styles.metricsGrid}>
            {metrics.map((m) => (
              <View key={m.id} style={styles.metricCard}>
                <View style={styles.metricIconWrap}>
                  <MaterialIcons name={m.icon} size={18} color="#dfe7ff" />
                </View>
                <Text style={styles.metricLabel}>{m.label}</Text>
                <Text style={styles.metricValue}>{m.value}</Text>
              </View>
            ))}
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your listings</Text>
            <Pressable style={styles.linkButton}>
              <Text style={styles.linkButtonText}>See all</Text>
            </Pressable>
          </View>
          <View style={styles.cardsGrid}>
            {listings.map((item) => (
              <MemoListingCard key={item.id} item={item} router={router} />
            ))}
          </View>

          <View style={styles.analyticsSection}>
            <Pressable
              style={styles.analyticsButton}
              onPress={() => router.push("/analytics")}
            >
              <MaterialIcons name="insights" size={16} color="#ffffff" />
              <Text style={styles.analyticsButtonText}>View analytics</Text>
            </Pressable>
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
  hero: {
    marginHorizontal: 18,
    marginTop: 10,
    borderRadius: 22,
    overflow: "hidden",
    position: "relative",
  },
  heroGradient: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  heroContent: {
    padding: 20,
    gap: 10,
    zIndex: 2,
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
  heroBadgeText: {
    color: "#dfe7ff",
    fontSize: 12,
    fontWeight: "700",
  },
  heroTitle: {
    color: "#f6f8ff",
    fontSize: 24,
    fontWeight: "800",
    lineHeight: 30,
  },
  heroSubtitle: {
    color: "#cbd4f1",
    fontSize: 14,
    lineHeight: 20,
  },
  heroActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  ctaPrimary: {
    backgroundColor: "#1D61E7",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  ctaPrimaryText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "800",
  },
  ctaGhost: {
    borderColor: "rgba(223, 231, 255, 0.35)",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(12, 16, 34, 0.6)",
  },
  ctaGhostText: {
    color: "#dfe7ff",
    fontSize: 14,
    fontWeight: "700",
  },
  heroArt: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
    opacity: 0.58,
    zIndex: 0,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    marginTop: 18,
    gap: 12,
  },
  metricCard: {
    backgroundColor: "#11172b",
    borderRadius: 16,
    padding: 14,
    width: "48%",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    gap: 6,
  },
  metricIconWrap: {
    backgroundColor: "rgba(223,231,255,0.08)",
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  metricLabel: {
    color: "#9eb1d6",
    fontSize: 12,
    fontWeight: "700",
  },
  metricValue: {
    color: "#f5f7ff",
    fontSize: 18,
    fontWeight: "800",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    marginTop: 22,
    marginBottom: 10,
  },
  analyticsSection: {
    paddingHorizontal: 12,
    marginTop: 22,
    marginBottom: 30,
    alignItems: "stretch",
  },
  analyticsButton: {
    backgroundColor: "#1D61E7",
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    justifyContent: "center",
    width: "100%",
  },
  analyticsButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "800",
  },
  sectionTitle: {
    color: "#f3f6ff",
    fontSize: 18,
    fontWeight: "800",
  },
  linkButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  linkButtonText: {
    color: "#9eb1d6",
    fontSize: 12,
    fontWeight: "700",
  },
  cardsGrid: {
    paddingHorizontal: 18,
    gap: 12,
  },
  card: {
    backgroundColor: "#11172b",
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  cardImage: {
    height: 140,
    width: "100%",
  },
  cardBody: {
    padding: 14,
    gap: 10,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  statusLive: {
    backgroundColor: "rgba(70, 214, 126, 0.18)",
  },
  statusDraft: {
    backgroundColor: "rgba(255, 186, 97, 0.2)",
  },
  statusPlaytest: {
    backgroundColor: "rgba(109, 142, 255, 0.2)",
  },
  statusText: {
    color: "#f5f7ff",
    fontSize: 12,
    fontWeight: "700",
  },
  metricsRow: {
    flexDirection: "row",
    gap: 8,
  },
  metricBadge: {
    color: "#dfe7ff",
    fontSize: 12,
    fontWeight: "700",
    backgroundColor: "rgba(223,231,255,0.08)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  cardTitle: {
    color: "#f6f8ff",
    fontSize: 16,
    fontWeight: "800",
  },
  cardActions: {
    flexDirection: "row",
    gap: 10,
  },
  primaryPill: {
    backgroundColor: "#1D61E7",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  primaryPillText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "800",
  },
  secondaryPill: {
    borderWidth: 1,
    borderColor: "rgba(223,231,255,0.3)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  secondaryPillText: {
    color: "#dfe7ff",
    fontSize: 13,
    fontWeight: "700",
  },
});
