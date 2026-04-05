import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { memo, useState } from "react";
import {
    FlatList,
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import BottomNav from "../src/components/BottomNav";

const mockUserData = {
  id: "user_1",
  username: "PixelMaster",
  subtitle: "Passionate gamer and game creator 🎮",
  email: "pixelmaster@email.com",
  location: "San Francisco, CA",
  joinedDate: "March 2020",
  profileImage: require("../assets/images/1fb0d10ea9472f892528ed4602837e27.jpg"),
  favoriteGames: [
    {
      id: "game_1",
      title: "Epic Adventure\nQuest",
      image:
        "https://images.unsplash.com/photo-1579546929662-711aa06e148f?auto=format&fit=crop&w=150&q=80",
    },
    {
      id: "game_2",
      title: "Cyber Racing\n2077",
      image:
        "https://images.unsplash.com/photo-1552820728-8ac41f1ce891?auto=format&fit=crop&w=150&q=80",
    },
  ],
};

function GameCard({ game }) {
  return (
    <View style={styles.gameCard}>
      <View style={styles.gameImageWithIcon}>
        <Image
          source={game.image}
          style={styles.gameImage}
          contentFit="cover"
        />
        <View style={styles.gameIcon}>
          <MaterialIcons name="sports-esports" size={24} color="#1d61e7" />
        </View>
      </View>
      <Text style={styles.gameTitle}>{game.title}</Text>
      <View style={styles.gameActionButton}>
        <Ionicons name="add" size={20} color="#fff" />
      </View>
    </View>
  );
}

function ProfileScreenContent({ userData = mockUserData }) {
  const [user] = useState(userData);

  return (
    <View style={styles.contentContainer}>
      <FlatList
        data={user.favoriteGames}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* Header */}
            <View style={styles.header} />

            {/* Profile Card with Gradient Background */}
            <LinearGradient
              colors={["#5b7cff", "#c962ff"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.profileCardBg}
            >
              <View style={styles.profileImageSection}>
                <Image
                  source={user.profileImage}
                  style={styles.profileImage}
                  contentFit="cover"
                />
              </View>
            </LinearGradient>

            {/* User Info */}
            <View style={styles.userInfoSection}>
              <View style={styles.userNameRow}>
                <Text style={styles.username}>{user.username}</Text>
                <View style={styles.userBadge}>
                  <Text style={styles.userBadgeText}>USER</Text>
                </View>
              </View>

              <Text style={styles.subtitle}>{user.subtitle}</Text>

              {/* Contact Info */}
              <View style={styles.contactInfo}>
                <View style={styles.contactItem}>
                  <MaterialIcons name="email" size={16} color="#9eb1d6" />
                  <Text style={styles.contactText}>{user.email}</Text>
                </View>
                <View style={styles.contactItem}>
                  <MaterialIcons name="location-on" size={16} color="#9eb1d6" />
                  <Text style={styles.contactText}>{user.location}</Text>
                </View>
                <View style={styles.contactItem}>
                  <MaterialIcons
                    name="calendar-today"
                    size={16}
                    color="#9eb1d6"
                  />
                  <Text style={styles.contactText}>
                    Joined {user.joinedDate}
                  </Text>
                </View>
              </View>

              {/* Edit Profile Button */}
              <Pressable style={styles.editButton}>
                <MaterialIcons name="edit" size={18} color="#f6f7fb" />
                <Text style={styles.editButtonText}>Edit Profile</Text>
              </Pressable>

              {/* Favorite Games Header */}
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Favorite Games</Text>
                <Pressable>
                  <Text style={styles.viewAllLink}>View All</Text>
                </Pressable>
              </View>
            </View>
          </>
        }
        renderItem={({ item }) => <GameCard game={item} />}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.gameGrid}
      />
    </View>
  );
}

function ProfileScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.backgroundLayer} />
      <ProfileScreenContent />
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
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#0d1120",
  },
  contentContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#f6f7fb",
  },
  profileCardBg: {
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    minHeight: 240,
    justifyContent: "center",
    alignItems: "center",
  },
  profileImageSection: {
    alignItems: "center",
    justifyContent: "center",
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  gameControllerBadge: {
    position: "absolute",
    bottom: -12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#0d1120",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#0d1120",
  },
  actionButtons: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "center",
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#0d1120",
    justifyContent: "center",
    alignItems: "center",
  },
  userInfoSection: {
    paddingHorizontal: 20,
  },
  userNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 8,
  },
  username: {
    fontSize: 28,
    fontWeight: "700",
    color: "#f6f7fb",
  },
  userBadge: {
    backgroundColor: "#ffa500",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  userBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#fff",
  },
  subtitle: {
    fontSize: 14,
    color: "#9eb1d6",
    marginBottom: 16,
  },
  contactInfo: {
    gap: 12,
    marginBottom: 20,
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  contactText: {
    fontSize: 13,
    color: "#9eb1d6",
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 32,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#f6f7fb",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#f6f7fb",
  },
  viewAllLink: {
    fontSize: 14,
    color: "#1d61e7",
    fontWeight: "600",
  },
  gameGrid: {
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 16,
  },
  gameCard: {
    flex: 1,
    alignItems: "center",
  },
  gameImageWithIcon: {
    width: "100%",
    height: 120,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 12,
    position: "relative",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
  },
  gameImage: {
    width: "100%",
    height: "100%",
  },
  gameIcon: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#0d1120",
    justifyContent: "center",
    alignItems: "center",
  },
  gameTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#f6f7fb",
    textAlign: "center",
    marginBottom: 8,
  },
  gameActionButton: {
    width: "100%",
    height: 36,
    borderRadius: 8,
    backgroundColor: "#1d61e7",
    justifyContent: "center",
    alignItems: "center",
  },
});
