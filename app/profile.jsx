import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { memo } from "react";
import {
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import BottomNav from "../src/components/BottomNav";

const mockUser = {
  username: "PixelMaster",
  subtitle: "Curating great games one session at a time",
  email: "pixelmaster@email.com",
  location: "San Francisco, CA",
  joinedDate: "March 2020",
  profileImage: require("../assets/images/1fb0d10ea9472f892528ed4602837e27.jpg"),
};

const favoriteGames = [
  {
    id: "game_1",
    title: "Epic Adventure Quest",
    category: "RPG",
    image:
      "https://images.unsplash.com/photo-1579546929662-711aa06e148f?auto=format&fit=crop&w=320&q=80",
  },
  {
    id: "game_2",
    title: "Cyber Racing 2077",
    category: "Action",
    image:
      "https://images.unsplash.com/photo-1552820728-8ac41f1ce891?auto=format&fit=crop&w=320&q=80",
  },
  {
    id: "game_3",
    title: "Mosslight",
    category: "Platformer",
    image:
      "https://images.unsplash.com/photo-1603481546579-65d935ba9cdd?auto=format&fit=crop&w=320&q=80",
  },
];

const ownedGames = [
  {
    id: "owned_1",
    title: "Ghost Of Tsushima",
    category: "Action",
    image:
      "https://images.unsplash.com/photo-1538481143235-5d630892d4b6?auto=format&fit=crop&w=320&q=80",
  },
  {
    id: "owned_2",
    title: "Sea of Sparks",
    category: "RPG",
    image:
      "https://images.unsplash.com/photo-1605899435973-ca2d1a8861cf?auto=format&fit=crop&w=320&q=80",
  },
  {
    id: "owned_3",
    title: "Night Echoes",
    category: "Narrative",
    image:
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=320&q=80",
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
  const user = mockUser;

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Customer Profile</Text>
        <View style={styles.rolePill}>
          <Ionicons name="person" size={14} color="#dfe7ff" />
          <Text style={styles.rolePillText}>CUSTOMER</Text>
        </View>
      </View>

      <View style={styles.profileCard}>
        <Image
          source={user.profileImage}
          style={styles.profileImage}
          contentFit="cover"
        />
        <Text style={styles.username}>{user.username}</Text>
        <Text style={styles.subtitle}>{user.subtitle}</Text>

        <View style={styles.contactCard}>
          <View style={styles.contactRow}>
            <MaterialIcons name="email" size={15} color="#a9bde8" />
            <Text style={styles.contactText}>{user.email}</Text>
          </View>
          <View style={styles.contactRow}>
            <MaterialIcons name="location-on" size={15} color="#a9bde8" />
            <Text style={styles.contactText}>{user.location}</Text>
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

        <Pressable style={styles.actionButton}>
          <MaterialIcons name="edit" size={18} color="#f6f8ff" />
          <Text style={styles.actionText}>Edit Profile</Text>
        </Pressable>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Favorite Games</Text>
        <Pressable>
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
        <Pressable>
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
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  headerTitle: {
    color: "#f6f8ff",
    fontSize: 22,
    fontWeight: "800",
  },
  rolePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(223, 231, 255, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(223, 231, 255, 0.25)",
  },
  rolePillText: {
    color: "#dfe7ff",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  profileCard: {
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    alignItems: "center",
    marginBottom: 18,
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
    backgroundColor: "rgba(29, 97, 231, 0.12)",
    borderRadius: 12,
    padding: 10,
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
