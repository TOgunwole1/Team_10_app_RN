import { FontAwesome5, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { useRouter } from "expo-router";
import { memo } from "react";
import { Image, Platform, Pressable, StyleSheet, View } from "react-native";

const creatorNav = [
  { key: "library", icon: "article" },
  { key: "profile", icon: "person-outline" },
  { key: "store", icon: "store" },
  { key: "rocket", icon: "rocket-launch" },
  { key: "avatar", icon: null, isAvatar: true },
];

const adminNav = [
  { key: "dashboard", icon: "grid-view" },
  { key: "products", icon: "sports-esports", badgeCount: 3 },
  { key: "users", icon: "group" },
  { key: "settings", icon: "settings" },
  { key: "avatar", icon: null, isAvatar: true },
];

const customerNav = [
  { key: "list", icon: "article" },
  { key: "user", icon: "person-outline" },
  { key: "store", icon: "store" },
  { key: "bag", icon: "shopping-bag", iconLibrary: "fa" },
  { key: "help", icon: "help-outline", iconLibrary: "ion" },
];

const AVATAR_URI =
  "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=120&h=120&fit=crop";

function getNavItemsForRole(role) {
  const normalized = (role || "").toLowerCase();
  if (normalized === "admin") return adminNav;
  if (normalized === "creator") return creatorNav;
  if (normalized === "customer") return customerNav;
  return customerNav;
}

function NavIcon({ item, isActive }) {
  const color = isActive ? "#f6f7fb" : "#718099";
  if (item.iconLibrary === "fa" || item.icon === "shopping-bag") {
    return <FontAwesome5 name={item.icon} size={22} color={color} />;
  }
  if (item.iconLibrary === "ion") {
    return <Ionicons name={item.icon} size={22} color={color} />;
  }
  return <MaterialIcons name={item.icon} size={25} color={color} />;
}

function BottomNav({ activeTab = "store", role }) {
  const isIos = Platform.OS === "ios";
  const navItems = getNavItemsForRole(role);
  const router = useRouter();

  const handlePress = (item) => {
    if (item.key === "rocket") {
      router.push({ pathname: "/creator", params: { role: "creator" } });
      return;
    }

    if (item.key === "store" || item.key === "list") {
      router.push({ pathname: "/home", params: { role } });
      return;
    }

    if (item.key === "help") {
      router.push({ pathname: "/help", params: { role } });
      return;
    }
  };

  const content = navItems.map((item) => {
    const isActive = item.key === activeTab;
    return (
      <Pressable
        key={item.key}
        style={styles.tabButton}
        onPress={() => handlePress(item)}
      >
        <View style={styles.iconContainer}>
          {item.isAvatar ? (
            <Image source={{ uri: AVATAR_URI }} style={styles.avatar} />
          ) : (
            <NavIcon item={item} isActive={isActive} />
          )}
        </View>
      </Pressable>
    );
  });

  return (
    <View style={styles.container}>
      {isIos ? (
        // iOS: BlurView with Glass Morphism effect
        <BlurView intensity={90} tint="dark" style={styles.iosBlurContainer}>
          <View style={[styles.navbar, styles.iosGlassBar]}>{content}</View>
        </BlurView>
      ) : (
        // Android: Standard solid navbar
        <View style={styles.navbar}>{content}</View>
      )}
    </View>
  );
}

const MemoizedBottomNav = memo(BottomNav);
export default MemoizedBottomNav;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#12141c",
    paddingBottom: 8,
  },
  navbar: {
    backgroundColor: "#12141c",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingTop: 12,
    paddingBottom: 10,
  },
  iosBlurContainer: {
    overflow: "hidden",
  },
  iosGlassBar: {
    backgroundColor: "rgba(18, 20, 28, 0.5)",
    borderTopColor: "rgba(255, 255, 255, 0.15)",
    borderTopWidth: 1,
    backdropFilter: "blur(20px)",
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  iconContainer: {
    position: "relative",
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
  },
});
