import { FontAwesome5, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { memo, useContext } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import { BottomNavigation } from "react-native-paper";
import { CartContext } from "../context/CartContext";

// Try to import native navbar, fallback if not available
let NativeNavbar = null;
try {
  NativeNavbar = require("../../../modules/native-navbar").default;
} catch (e) {
  // Native module not available, will use fallback
}

// Centralized Material Icon → SF Symbol mapping
const MATERIAL_TO_SF = {
  article: "doc.text",
  "person-outline": "person",
  store: "storefront",
  "rocket-launch": "rocket",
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

function AndroidM3Nav({ navItems, activeTab, handlePress }) {
  const index = navItems.findIndex((i) => i.key === activeTab) ?? 0;

  const MATERIAL3_ICON_MAP = {
    article: "newspaper-variant-outline",
    "person-outline": "account-outline",
    store: "store-outline",
    "rocket-launch": "rocket-launch-outline",
    "grid-view": "view-grid-outline",
    "sports-esports": "controller-classic-outline",
    group: "account-group-outline",
    settings: "cog-outline",
    "shopping-bag": "shopping-outline",
    "help-outline": "help-circle-outline",
  };

  const routes = navItems.map((item) => ({
    key: item.key,
    title: item.key.charAt(0).toUpperCase() + item.key.slice(1),
    focusedIcon: MATERIAL3_ICON_MAP[item.icon] ?? "robot-outline",
    unfocusedIcon: MATERIAL3_ICON_MAP[item.icon] ?? "robot-outline",
  }));

  return (
    <BottomNavigation
      navigationState={{ index: index < 0 ? 0 : index, routes }}
      onIndexChange={(i) => handlePress(navItems[i])}
      renderScene={() => null}
      labeled={false}
      compact={true}
      barStyle={{ backgroundColor: "#12141c" }}
    />
  );
}

function BottomNav({ activeTab = "store", role }) {
  const navItems = getNavItemsForRole(role);
  const normalizedRole = (role || "").toLowerCase();
  const router = useRouter();
  const { openCart } = useContext(CartContext);
  const handlePress = (item) => {
    if (normalizedRole === "admin") {
      if (item.key === "dashboard") {
        router.push({ pathname: "/admin/dashboard", params: { role } });
        return;
      }

      if (item.key === "products") {
        router.push({ pathname: "/admin/products", params: { role } });
        return;
      }

      if (item.key === "users") {
        router.push({ pathname: "/admin/users", params: { role } });
        return;
      }

      if (item.key === "settings") {
        router.push({ pathname: "/admin/settings", params: { role } });
        return;
      }
    }

    if (item.key === "rocket") {
      router.push({ pathname: "/creator", params: { role: "creator" } });
      return;
    }

    if (item.key === "library") {
      router.push({
        pathname: "/creator/library",
        params: { role: "creator" },
      });
      return;
    }

    if (item.key === "profile") {
      router.push({
        pathname: "/creator/profile",
        params: { role: "creator" },
      });
      return;
    }

    if (item.key === "list") {
      router.push({ pathname: "/library", params: { role } });
      return;
    }

    if (item.key === "user") {
      router.push({ pathname: "/profile" });
      return;
    }

    if (item.key === "store") {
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
        style={[styles.tabButton, isActive && styles.tabButtonActive]}
        onPress={() => handlePress(item)}
        hitSlop={16}
        pointerEvents="auto"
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
      {isIos && NativeNavbar ? (
        // iOS: Use native Swift implementation
        <NativeNavbar
          activeTab={activeTab}
          items={navItems}
          onTabPressed={(tabKey) => {
            const item = navItems.find((i) => i.key === tabKey);
            if (item) {
              handlePress(item);
            }
          }}
          style={styles.nativeNavbar}
        />
      ) : isIos ? (
        // iOS: BlurView with Glass Morphism effect (fallback if native not available)
        <BlurView intensity={90} tint="dark" style={styles.iosBlurContainer}>
          <View style={[styles.navbar, styles.iosGlassBar]}>{content}</View>
        </BlurView>
      ) : (
        // Android: Material 3 Navigation Bar
        <AndroidM3Nav
          navItems={navItems}
          activeTab={activeTab}
          handlePress={handlePress}
        />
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
  nativeNavbar: {
    flex: 1,
  },
  iosBlurContainer: {
    paddingBottom: 8,
  },
  navbar: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#12141c",
  },
  iosGlassBar: {
    backgroundColor: "transparent",
  },
  tabButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  tabButtonActive: {
    backgroundColor: "rgba(29, 97, 231, 0.2)",
  },
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  aiAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#1d61e7",
    alignItems: "center",
    justifyContent: "center",
  },
});
