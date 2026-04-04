import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { memo, useState } from "react";
import {
    FlatList,
    Modal,
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    View,
} from "react-native";

// Mock user data - replace with real data from context/state
const mockUserData = {
  id: "user_1",
  username: "PixelMaster",
  subtitle: "Passionate gamer and game creator 🎮",
  email: "pixelmaster@email.com",
  location: "San Francisco, CA",
  joinedDate: "March 2025",
  profileImage:
    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
  favoriteGames: [
    {
      id: "game_1",
      title: "Epic Adventure",
      image:
        "https://images.unsplash.com/photo-1579546929662-711aa06e148f?auto=format&fit=crop&w=150&q=80",
    },
    {
      id: "game_2",
      title: "Cyber Racing",
      image:
        "https://images.unsplash.com/photo-1552820728-8ac41f1ce891?auto=format&fit=crop&w=150&q=80",
    },
    {
      id: "game_3",
      title: "Space Quest",
      image:
        "https://images.unsplash.com/photo-1538481143235-5d630892d4b6?auto=format&fit=crop&w=150&q=80",
    },
    {
      id: "game_4",
      title: "Fantasy Realm",
      image:
        "https://images.unsplash.com/photo-1552605632-5fefe8c9ef14?auto=format&fit=crop&w=150&q=80",
    },
  ],
};

function GameCard({ game }) {
  return (
    <Pressable style={styles.gameCard}>
      <Image
        source={game.image}
        style={styles.gameImage}
        contentFit="cover"
        cachePolicy="memory-disk"
      />
      <Text style={styles.gameTitle} numberOfLines={2}>
        {game.title}
      </Text>
    </Pressable>
  );
}

function ProfileModal({ visible, onClose, userData = mockUserData }) {
  const [user] = useState(userData);

  return (
    <Modal
      visible={visible}
      onRequestClose={onClose}
      animationType="slide"
      presentationStyle="overFullScreen"
      transparent={false}
    >
      <SafeAreaView style={styles.modalContainer}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={onClose} hitSlop={8}>
            <Ionicons name="chevron-back" size={28} color="#f6f7fb" />
          </Pressable>
          <Text style={styles.headerTitle}>Profile</Text>
          <Ionicons name="lock-closed" size={24} color="#f6f7fb" />
        </View>

        {/* Scrollable Content */}
        <FlatList
          data={user.favoriteGames}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <>
              {/* User Profile Card with Gradient */}
              <LinearGradient
                colors={["#1f2a7f", "#7c3aed"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.profileCard}
              >
                {/* Profile Picture with Game Controller Icon */}
                <View style={styles.profileImageWrapper}>
                  <Image
                    source={user.profileImage}
                    style={styles.profileImage}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                  />
                  <View style={styles.gameControllerBadge}>
                    <MaterialIcons
                      name="sports-esports"
                      size={20}
                      color="#fff"
                    />
                  </View>
                </View>

                {/* User Info */}
                <Text style={styles.username}>{user.username}</Text>
                <Text style={styles.subtitle}>{user.subtitle}</Text>

                {/* Contact Info */}
                <View style={styles.contactInfo}>
                  <View style={styles.contactItem}>
                    <Ionicons name="mail" size={16} color="#f6f7fb" />
                    <Text style={styles.contactText}>{user.email}</Text>
                  </View>
                  <View style={styles.contactItem}>
                    <Ionicons name="location" size={16} color="#f6f7fb" />
                    <Text style={styles.contactText}>{user.location}</Text>
                  </View>
                  <View style={styles.contactItem}>
                    <Ionicons name="calendar" size={16} color="#f6f7fb" />
                    <Text style={styles.contactText}>
                      Joined {user.joinedDate}
                    </Text>
                  </View>
                </View>
              </LinearGradient>

              {/* Edit Profile Button */}
              <Pressable style={styles.editButton}>
                <Text style={styles.editButtonText}>Edit Profile</Text>
              </Pressable>

              {/* Favorite Games Section Header */}
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Favorite Games</Text>
                <Pressable>
                  <Text style={styles.viewAllLink}>View All</Text>
                </Pressable>
              </View>
            </>
          }
          renderItem={({ item }) => <GameCard game={item} />}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.gameGrid}
          scrollEnabled={true}
        />
      </SafeAreaView>
    </Modal>
  );
}

const MemoizedProfileModal = memo(ProfileModal);
export default MemoizedProfileModal;

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "#12141c",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.1)",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#f6f7fb",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },
  profileCard: {
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    marginBottom: 24,
    overflow: "hidden",
  },
  profileImageWrapper: {
    position: "relative",
    marginBottom: 16,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  gameControllerBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#1d61e7",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#12141c",
  },
  username: {
    fontSize: 24,
    fontWeight: "700",
    color: "#f6f7fb",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "rgba(246, 247, 251, 0.8)",
    marginBottom: 16,
    textAlign: "center",
  },
  contactInfo: {
    width: "100%",
    gap: 12,
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  contactText: {
    fontSize: 13,
    color: "rgba(246, 247, 251, 0.9)",
    flex: 1,
  },
  editButton: {
    backgroundColor: "#1d61e7",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: "center",
    marginBottom: 32,
  },
  editButtonText: {
    fontSize: 16,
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
    fontSize: 18,
    fontWeight: "700",
    color: "#f6f7fb",
  },
  viewAllLink: {
    fontSize: 14,
    color: "#1d61e7",
    fontWeight: "600",
  },
  gameGrid: {
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 12,
  },
  gameCard: {
    flex: 1,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
  },
  gameImage: {
    width: "100%",
    height: 120,
  },
  gameTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#f6f7fb",
    padding: 10,
  },
});
