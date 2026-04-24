import { MaterialIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { memo, useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import BottomNav from "../../components/BottomNav";
import { useCreatorProfile } from "../../context/CreatorProfileContext";
import { api } from "../../utils/api";

const toImageSource = (value) =>
  typeof value === "string" ? { uri: value } : value;

// Format a dollar amount for display (e.g. 6900 -> "$6.9k")
function formatRevenue(total) {
  if (total >= 1000) {
    return `$${(total / 1000).toFixed(1)}k`;
  }
  return `$${total.toFixed(0)}`;
}

// Format a view count (not available from the games endpoint, omitted)
function formatCount(n) {
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1)}k`;
  }
  return String(n);
}

function CreatorProfileScreen() {
  const router = useRouter();
  const { profile, profileLoading } = useCreatorProfile();

  const [games, setGames] = useState([]);
  const [gamesLoading, setGamesLoading] = useState(false);
  const [gamesError, setGamesError] = useState(null);

  const fetchGames = useCallback(async (userId) => {
    if (!userId) return;
    try {
      setGamesLoading(true);
      setGamesError(null);
      const data = await api.get(`/api/games/?creatorId=${userId}`);
      setGames(data?.games ?? []);
    } catch (err) {
      setGamesError(err.message || "Failed to load listings.");
    } finally {
      setGamesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (profile.userId) {
      fetchGames(profile.userId);
    }
  }, [profile.userId, fetchGames]);

  // Derive metrics from the real games list.
  const publishedGames = games.filter((g) => g.status === "published" || g.status === "live" || g.isLive);
  const liveCount = publishedGames.length;
  const totalRevenue = games.reduce((sum, g) => sum + (Number(g.price) || 0), 0);

  const isLoading = profileLoading || gamesLoading;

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

          {profileLoading ? (
            <View style={styles.profileLoadingContainer}>
              <ActivityIndicator size="large" color="#1d61e7" />
            </View>
          ) : (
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
                  <Text style={styles.metricValue}>
                    {gamesLoading ? "—" : String(liveCount)}
                  </Text>
                  <Text style={styles.metricLabel}>Live Listings</Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricValue}>
                    {gamesLoading ? "—" : formatCount(games.length)}
                  </Text>
                  <Text style={styles.metricLabel}>Total Games</Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricValue}>
                    {gamesLoading ? "—" : formatRevenue(totalRevenue)}
                  </Text>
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
          )}
        </View>

        <View style={styles.listingsSection}>
          <Text style={styles.listingsTitle}>Live Listings</Text>

          {gamesLoading && (
            <View style={styles.gamesLoadingContainer}>
              <ActivityIndicator size="small" color="#1d61e7" />
              <Text style={styles.loadingText}>Loading listings…</Text>
            </View>
          )}

          {!gamesLoading && gamesError && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{gamesError}</Text>
              <Pressable
                style={styles.retryButton}
                onPress={() => fetchGames(profile.userId)}
              >
                <Text style={styles.retryText}>Retry</Text>
              </Pressable>
            </View>
          )}

          {!gamesLoading && !gamesError && games.length === 0 && (
            <Text style={styles.emptyText}>No listings yet.</Text>
          )}

          {!gamesLoading &&
            !gamesError &&
            games.map((game) => {
              const isLive =
                game.status === "published" ||
                game.status === "live" ||
                game.isLive;
              const statusLabel = isLive ? "Live" : (game.status ?? "Draft");
              return (
                <Pressable
                  key={game.id}
                  style={styles.listingCard}
                  onPress={() =>
                    router.push({
                      pathname: "/game-description",
                      params: { gameId: game.id, role: "creator" },
                    })
                  }
                >
                  <View style={styles.listingHeaderRow}>
                    <Text style={styles.listingName} numberOfLines={1}>
                      {game.title ?? game.name}
                    </Text>
                    <View
                      style={[
                        styles.statusPill,
                        isLive ? styles.livePill : styles.draftPill,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusPillText,
                          isLive ? styles.livePillText : styles.draftPillText,
                        ]}
                      >
                        {statusLabel}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.listingMetaRow}>
                    {game.genre ? (
                      <Text style={styles.listingMetaText}>{game.genre}</Text>
                    ) : null}
                    <Text style={styles.listingMetaText}>
                      {game.price != null ? `$${Number(game.price).toFixed(2)}` : "Free"}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
        </View>
      </ScrollView>

      <BottomNav role="creator" activeTab="avatar" />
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
  profileLoadingContainer: {
    paddingVertical: 40,
    alignItems: "center",
    justifyContent: "center",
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
    textAlign: "center",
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
  gamesLoadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 16,
  },
  loadingText: {
    color: "#9db1db",
    fontSize: 14,
  },
  errorContainer: {
    paddingVertical: 16,
    alignItems: "flex-start",
    gap: 10,
  },
  errorText: {
    color: "#ff6b6b",
    fontSize: 14,
  },
  retryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "rgba(29, 97, 231, 0.2)",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(29, 97, 231, 0.4)",
  },
  retryText: {
    color: "#7ba7f7",
    fontSize: 13,
    fontWeight: "700",
  },
  emptyText: {
    color: "#9db1db",
    fontSize: 14,
    paddingVertical: 12,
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
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  livePill: {
    backgroundColor: "rgba(45, 214, 132, 0.2)",
    borderColor: "rgba(45, 214, 132, 0.45)",
  },
  draftPill: {
    backgroundColor: "rgba(255, 200, 80, 0.15)",
    borderColor: "rgba(255, 200, 80, 0.4)",
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: "700",
  },
  livePillText: {
    color: "#56e39f",
  },
  draftPillText: {
    color: "#ffc850",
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
