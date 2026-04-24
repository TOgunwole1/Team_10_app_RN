import { MaterialIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { memo, useCallback } from "react";
import {
    Alert,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import BottomNav from "../src/components/BottomNav";
import { useCreatorProfile } from "../src/context/CreatorProfileContext";
import { allGames, featuredGames } from "../src/data/mockData";

const toImageSource = (value) =>
  typeof value === "string" ? { uri: value } : value;

const gameCatalog = [...featuredGames, ...allGames];
const gameById = Object.fromEntries(gameCatalog.map((game) => [game.id, game]));

const mockUser = {
  email: "pixelmaster@email.com",
  joinedDate: "March 2020",
};

const favoriteGames = [
  {
    id: "featured-1",
    title: "Hollow Knight",
    category: "Metroidvania",
    image: gameById["featured-1"]?.image,
  },
  {
    id: "featured-2",
    title: "Stardew Valley",
    category: "Farming Sim",
    image: gameById["featured-2"]?.image,
  },
  {
    id: "featured-3",
    title: "Celeste",
    category: "Platformer",
    image: gameById["featured-3"]?.image,
  },
];

const ownedGames = [
  {
    id: "featured-4",
    title: "Cuphead",
    category: "Action",
    image: gameById["featured-4"]?.image,
  },
  {
    id: "game-7",
    title: "Subnautica",
    category: "Survival",
    image: gameById["game-7"]?.image,
  },
  {
    id: "game-10",
    title: "Undertale",
    category: "RPG",
    image: gameById["game-10"]?.image,
  },
];

function GameCard({ game, showOwnedBadge = false }) {
  return (
    <View style={styles.gameCard}>
      <Image source={game.image} style={styles.gameImage} contentFit="cover" />
      <LinearGradient
        colors={["transparent", "rgba(9,12,24,0.82)"]}
        style={StyleSheet.absoluteFillObject}
      />
      {showOwnedBadge ? (
        <View style={styles.ownedBadge}>
          <Text style={styles.ownedBadgeText}>OWNED</Text>
        </View>
      ) : null}
      <View style={styles.gameInfoWrap}>
        <View style={styles.gameCategoryPill}>
          <Text style={styles.gameCategoryText}>{game.category}</Text>
        </View>
        <Text style={styles.gameTitle} numberOfLines={1}>
          {game.title}
        </Text>
      </View>
    </View>
  );
}

function ProfileScreenContent() {
  const router = useRouter();
  const { profile } = useCreatorProfile();
  const user = mockUser;

  const handleViewAllFavorites = useCallback(() => {
    Alert.alert(
      "Favorites",
      "A full favorites page is coming soon. Stay tuned!",
      [{ text: "OK" }],
    );
  }, []);

  const handleViewAllOwned = useCallback(() => {
    Alert.alert(
      "Owned Games",
      "A full library view is coming soon. Stay tuned!",
      [{ text: "OK" }],
    );
  }, []);

  return (
    <ScrollView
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

        <Image
          source={toImageSource(profile.avatarUri)}
          style={styles.profileImage}
          contentFit="cover"
        />
        <Text style={styles.username}>{profile.displayName}</Text>
        <Text style={styles.subtitle}>{profile.tagline}</Text>

        <View style={styles.contactCard}>
          <View style={styles.contactRow}>
            <MaterialIcons name="email" size={15} color="#a9bde8" />
            <Text style={styles.contactText}>{user.email}</Text>
          </View>
          <View style={styles.contactRow}>
            <MaterialIcons name="calendar-today" size={14} color="#a9bde8" />
            <Text style={styles.contactText}>Joined {user.joinedDate}</Text>
          </View>
        </View>

        <View style={styles.metricsRow}>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>24</Text>
            <Text style={styles.metricLabel}>Owned</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>7</Text>
            <Text style={styles.metricLabel}>Wishlist</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>142h</Text>
            <Text style={styles.metricLabel}>Playtime</Text>
          </View>
        </View>

        <Pressable
          style={styles.actionButton}
          onPress={() =>
            router.push({
              pathname: "/edit-profile",
              params: { role: "customer" },
            })
          }
        >
          <MaterialIcons name="edit" size={18} color="#f6f8ff" />
          <Text style={styles.actionText}>Edit Profile</Text>
        </Pressable>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Favorite Games</Text>
        <Pressable onPress={handleViewAllFavorites} hitSlop={8}>
          <Text style={styles.viewAllLink}>View All</Text>
        </Pressable>
      </View>

      <View style={styles.gamesGrid}>
        {favoriteGames.map((item) => (
          <GameCard key={item.id} game={item} />
        ))}
      </View>

      <View style={styles.sectionHeaderSecondary}>
        <Text style={styles.sectionTitle}>Owned Games</Text>
        <Pressable onPress={handleViewAllOwned} hitSlop={8}>
          <Text style={styles.viewAllLink}>View All</Text>
        </Pressable>
      </View>

      <View style={styles.gamesGrid}>
        {ownedGames.map((item) => (
          <GameCard key={item.id} game={item} showOwnedBadge />
        ))}
      </View>
    </ScrollView>
  );
}

function ProfileScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.backgroundLayer} pointerEvents="none">
        <LinearGradient
          colors={["#0b101f", "#0d1126"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
      </View>

      <View style={styles.contentContainer}>
        <ProfileScreenContent />
      </View>

      <BottomNav activeTab="user" role="customer" />
    </SafeAreaView>
  );
}

const MemoizedProfileScreen = memo(ProfileScreen);
export default MemoizedProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0d1120",
  },
  backgroundLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 14,
  },
  scrollContent: {
    paddingBottom: 118,
  },
  profileCard: {
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    alignItems: "center",
    marginBottom: 18,
    overflow: "hidden",
    position: "relative",
  },
  profileCardOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(11, 16, 31, 0.18)",
  },
  profileImage: {
    width: 98,
    height: 98,
    borderRadius: 49,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.24)",
  },
  username: {
    color: "#f6f8ff",
    fontSize: 21,
    fontWeight: "800",
  },
  subtitle: {
    color: "#cbd4f1",
    marginTop: 6,
    marginBottom: 14,
    fontSize: 13,
    textAlign: "center",
  },
  contactCard: {
    width: "100%",
    gap: 8,
    marginBottom: 12,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  contactText: {
    color: "#dce6ff",
    fontSize: 12,
  },
  metricsRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
    gap: 8,
  },
  metricItem: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  metricValue: {
    color: "#f6f8ff",
    fontSize: 15,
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
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionHeaderSecondary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 18,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#f6f7fb",
  },
  viewAllLink: {
    fontSize: 13,
    color: "#8eb4ff",
    fontWeight: "700",
  },
  gamesGrid: {
    gap: 12,
  },
  gameCard: {
    height: 112,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "rgba(255, 255, 255, 0.04)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
    justifyContent: "flex-end",
    padding: 10,
  },
  ownedBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(48, 209, 140, 0.22)",
    borderColor: "rgba(48, 209, 140, 0.65)",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    zIndex: 2,
  },
  ownedBadgeText: {
    color: "#72f1bc",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  gameImage: {
    ...StyleSheet.absoluteFillObject,
  },
  gameInfoWrap: {
    gap: 4,
  },
  gameCategoryPill: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  gameCategoryText: {
    color: "#e5eeff",
    fontSize: 10,
    fontWeight: "700",
  },
  gameTitle: {
    color: "#f6f7fb",
    fontSize: 14,
    fontWeight: "700",
  },
});
