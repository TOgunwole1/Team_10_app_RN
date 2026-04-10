import { MaterialIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { memo } from "react";
import {
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import BottomNav from "../../components/BottomNav";
import { useCreatorProfile } from "../../context/CreatorProfileContext";

const toImageSource = (value) =>
  typeof value === "string" ? { uri: value } : value;

const liveListings = [
  {
    id: "live-1",
    title: "Hollow Knight",
    status: "Live",
    views: "38k views",
    revenue: "$4.2k",
  },
  {
    id: "live-2",
    title: "Celeste",
    status: "Live",
    views: "9.2k views",
    revenue: "$640",
  },
  {
    id: "live-3",
    title: "Stardew Valley",
    status: "Live",
    views: "6.1k views",
    revenue: "$580",
  },
];

function CreatorProfileScreen() {
  const router = useRouter();
  const { profile } = useCreatorProfile();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.backgroundLayer} pointerEvents="none">
        <LinearGradient
          colors={["#0b101f", "#0d1126"]}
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
        <View style={styles.profileCard}>
          <LinearGradient
            colors={["#1d61e7", "#0d1126"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.profileCardOverlay} pointerEvents="none" />

          <View style={styles.profileCardContent}>
            <Image
              source={toImageSource(profile.avatarUri)}
              style={styles.avatar}
              contentFit="cover"
            />
            <Text style={styles.name}>{profile.displayName}</Text>
            <Text style={styles.subtitle}>{profile.tagline}</Text>

            <View style={styles.metricsRow}>
              <View style={styles.metricItem}>
                <Text style={styles.metricValue}>3</Text>
                <Text style={styles.metricLabel}>Live Listings</Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={styles.metricValue}>52.8k</Text>
                <Text style={styles.metricLabel}>Views (30d)</Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={styles.metricValue}>$6.9k</Text>
                <Text style={styles.metricLabel}>Revenue</Text>
              </View>
            </View>

            <Pressable
              style={styles.actionButton}
              onPress={() =>
                router.push({
                  pathname: "/edit-profile",
                  params: { role: "creator" },
                })
              }
            >
              <MaterialIcons name="edit" size={18} color="#f6f8ff" />
              <Text style={styles.actionText}>Edit Creator Profile</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.listingsSection}>
          <Text style={styles.listingsTitle}>Live Listings</Text>
          {liveListings.map((listing) => (
            <View key={listing.id} style={styles.listingCard}>
              <View style={styles.listingHeaderRow}>
                <Text style={styles.listingName}>{listing.title}</Text>
                <View style={styles.livePill}>
                  <Text style={styles.livePillText}>{listing.status}</Text>
                </View>
              </View>
              <View style={styles.listingMetaRow}>
                <Text style={styles.listingMetaText}>{listing.views}</Text>
                <Text style={styles.listingMetaText}>{listing.revenue}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <BottomNav role="creator" activeTab="profile" />
    </SafeAreaView>
  );
}

const MemoizedCreatorProfileScreen = memo(CreatorProfileScreen);
export default MemoizedCreatorProfileScreen;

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
    paddingHorizontal: 18,
    paddingTop: 14,
  },
  scrollContent: {
    paddingBottom: 110,
  },
  profileCard: {
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    alignItems: "center",
    overflow: "hidden",
    position: "relative",
  },
  profileCardOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(11, 16, 31, 0.18)",
  },
  profileCardContent: {
    width: "100%",
    alignItems: "center",
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.28)",
  },
  name: {
    color: "#f6f8ff",
    fontSize: 20,
    fontWeight: "800",
  },
  subtitle: {
    color: "#cbd4f1",
    marginTop: 6,
    fontSize: 13,
    marginBottom: 16,
  },
  metricsRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
    gap: 8,
  },
  metricItem: {
    flex: 1,
    backgroundColor: "rgba(29, 97, 231, 0.14)",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  metricValue: {
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 4,
  },
  metricLabel: {
    color: "#9db1db",
    fontSize: 11,
    textAlign: "center",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#1d61e7",
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  actionText: {
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "700",
  },
  listingsSection: {
    marginTop: 18,
  },
  listingsTitle: {
    color: "#f6f8ff",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12,
  },
  listingCard: {
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  listingHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  listingName: {
    color: "#f6f8ff",
    fontSize: 15,
    fontWeight: "700",
    flexShrink: 1,
    marginRight: 8,
  },
  livePill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(45, 214, 132, 0.2)",
    borderWidth: 1,
    borderColor: "rgba(45, 214, 132, 0.45)",
  },
  livePillText: {
    color: "#56e39f",
    fontSize: 11,
    fontWeight: "700",
  },
  listingMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  listingMetaText: {
    color: "#b7c7eb",
    fontSize: 12,
    fontWeight: "600",
  },
});
