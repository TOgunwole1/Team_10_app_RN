import { FontAwesome5, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { memo, useContext } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import { CartContext } from "../context/CartContext";

// Centralized Material Icon → SF Symbol mapping
const MATERIAL_TO_SF = {
  article: "doc.text",
  "person-outline": "person",
  store: "storefront",
  "rocket-launch": "flame",
  "grid-view": "square.grid.2x2",
  "sports-esports": "gamecontroller",
  group: "person.2",
  settings: "gearshape",
  "shopping-bag": "bag",
};

const isIos = Platform.OS === "ios";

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

function getNavItemsForRole(role) {
  const normalized = (role || "").toLowerCase();
  if (normalized === "admin") return adminNav;
  if (normalized === "creator") return creatorNav;
  if (normalized === "customer") return customerNav;
  return customerNav;
}

function MaterialFallback({ item, color }) {
  if (item.iconLibrary === "fa" || item.icon === "shopping-bag") {
    return <FontAwesome5 name={item.icon} size={22} color={color} />;
  }
  if (item.iconLibrary === "ion") {
    return <Ionicons name={item.icon} size={22} color={color} />;
  }
  return <MaterialIcons name={item.icon} size={25} color={color} />;
}

function NavIcon({ item, isActive }) {
  const color = isActive ? "#f6f7fb" : "#718099";
  const sfName = MATERIAL_TO_SF[item.icon];

  if (isIos && sfName) {
    return (
      <SymbolView
        name={sfName}
        size={22}
        tintColor={color}
        fallback={<MaterialFallback item={item} color={color} />}
      />
    );
  }

  return <MaterialFallback item={item} color={color} />;
}

function BottomNav({ activeTab = "store", role }) {
  const navItems = getNavItemsForRole(role);
  const router = useRouter();
  const { openCart } = useContext(CartContext);

  const handlePress = (item) => {
    if (item.isAvatar) {
      // TODO: Navigate to full AI helper flow when implemented
      return;
    }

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

    if (item.key === "bag") {
      openCart();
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
            <View style={styles.aiAvatar}>
              {isIos ? (
                <SymbolView
                  name="bubble.left.and.text.bubble.right"
                  size={18}
                  tintColor="#fff"
                  fallback={
                    <MaterialIcons name="smart-toy" size={20} color="#fff" />
                  }
                />
              ) : (
                <MaterialIcons name="smart-toy" size={20} color="#fff" />
              )}
            </View>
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
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#12141c",
    paddingBottom: 8,
    borderTopColor: "rgba(255, 255, 255, 0.1)",
    borderTopWidth: 1,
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
  aiAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#1D61E7",
    alignItems: "center",
    justifyContent: "center",
  },
});
