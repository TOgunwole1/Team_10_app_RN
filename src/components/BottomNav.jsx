import { FontAwesome5, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { usePathname, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { memo, useContext } from "react";
import {
    Image,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { BottomNavigation, useTheme } from "react-native-paper";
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
  "rocket-launch": "wrench.and.screwdriver",
  "grid-view": "square.grid.2x2",
  "sports-esports": "gamecontroller",
  group: "person.2",
  settings: "gear",
  "shopping-bag": "bag",
  "help-outline": "questionmark.circle",
  whatshot: "flame",
};

const SF_ICON_ASSETS = {
  "doc.text": require("../../assets/sf-symbols/doc.text.png"),
  person: require("../../assets/sf-symbols/person.png"),
  "person.2": require("../../assets/sf-symbols/person.2.png"),
  "person.crop.circle": require("../../assets/sf-symbols/person.crop.circle.png"),
  bag: require("../../assets/sf-symbols/bag.png"),
  "questionmark.circle": require("../../assets/sf-symbols/questionmark.circle.png"),
  "square.grid.2x2": require("../../assets/sf-symbols/square.grid.2x2.png"),
  gamecontroller: require("../../assets/sf-symbols/gamecontroller.png"),
  gear: require("../../assets/sf-symbols/gear.png"),
  paperplane: require("../../assets/sf-symbols/paperplane.png"),
};

const isIos = Platform.OS === "ios";

const creatorNav = [
  { key: "fyp", icon: "whatshot" },
  { key: "library", icon: "article" },
  { key: "store", icon: "store" },
  { key: "rocket", icon: "rocket-launch" },
  { key: "avatar", icon: null, isAvatar: true },
];

const adminNav = [
  { key: "dashboard", icon: "grid-view" },
  { key: "products", icon: "sports-esports", badgeCount: 3 },
  { key: "users", icon: "person-outline" },
  { key: "settings", icon: "settings" },
];

const customerNav = [
  { key: "fyp", icon: "whatshot" },
  { key: "library", icon: "article" },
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
  if (item.icon === "store") {
    return <MaterialIcons name="storefront" size={25} color={color} />;
  }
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
  const sfAsset = isIos && sfName ? SF_ICON_ASSETS[sfName] : null;

  if (sfAsset) {
    return (
      <Image
        source={sfAsset}
        style={[styles.sfSymbol, { tintColor: color }]}
        resizeMode="contain"
      />
    );
  }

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
  const theme = useTheme();
  const index = navItems.findIndex((i) => i.key === activeTab) ?? 0;

  const MATERIAL3_ICON_MAP = {
    article: {
      active: "book-open-page-variant",
      inactive: "book-open-page-variant-outline",
    },
    "person-outline": { active: "account", inactive: "account-outline" },
    store: { active: "store", inactive: "store-outline" },
    "rocket-launch": { active: "tools", inactive: "tools" },
    "grid-view": { active: "view-grid", inactive: "view-grid-outline" },
    "sports-esports": {
      active: "controller-classic",
      inactive: "controller-classic-outline",
    },
    group: { active: "account-group", inactive: "account-group-outline" },
    settings: { active: "cog", inactive: "cog-outline" },
    "shopping-bag": { active: "shopping", inactive: "shopping-outline" },
    "help-outline": { active: "help-circle", inactive: "help-circle-outline" },
    whatshot: { active: "fire", inactive: "fire" },
  };

  const routes = navItems.map((item) => ({
    key: item.key,
    title:
      item.key === "avatar"
        ? "AI"
        : item.key === "rocket"
          ? "Tools"
          : item.key === "fyp"
            ? "Discover"
            : item.key.charAt(0).toUpperCase() + item.key.slice(1),
    focusedIcon: MATERIAL3_ICON_MAP[item.icon]?.active ?? "robot",
    unfocusedIcon: MATERIAL3_ICON_MAP[item.icon]?.inactive ?? "robot-outline",
  }));

  return (
    <BottomNavigation.Bar
      navigationState={{ index: index < 0 ? 0 : index, routes }}
      onTabPress={({ route }) => {
        const pressed = navItems.find((item) => item.key === route.key);
        if (pressed) {
          handlePress(pressed);
        }
      }}
      labeled
      compact={false}
      activeColor="#F6F7FB"
      inactiveColor="#718099"
      activeIndicatorStyle={{ backgroundColor: "rgba(227, 225, 236, 0.14)" }}
      style={{ backgroundColor: theme.colors.surface }}
    />
  );
}

// Map route pathnames to nav item keys so the correct tab highlights automatically.
function tabFromPath(pathname, role) {
  const p = (pathname || "").toLowerCase();
  if (p.includes("/fyp")) return "fyp";
  if (p.includes("/help")) return "help";

  if (role === "admin") {
    if (p.includes("/admin/products")) return "products";
    if (p.includes("/admin/users")) return "users";
    if (p.includes("/admin/settings")) return "settings";
    if (p.includes("/admin")) return "dashboard";
  }

  if (role === "creator") {
    if (p.includes("/creator/library")) return "library";
    if (p.includes("/creator/profile")) return "avatar";
    if (p.includes("/creator") || p.includes("/analytics")) return "rocket";
  }

  if (p.includes("/library")) return "library";
  if (p.includes("/home")) return "store";
  if (p.includes("/cart") || p.includes("/checkout")) return "bag";
  return null;
}

function BottomNav({ activeTab: activeTabProp, role }) {
  const navItems = getNavItemsForRole(role);
  const normalizedRole = (role || "").toLowerCase();
  const router = useRouter();
  const pathname = usePathname();
  const { openCart } = useContext(CartContext);

  // Use the prop if it matches a real nav key; otherwise derive from the current route.
  const detectedTab = tabFromPath(pathname, normalizedRole);
  const activeTab =
    navItems.some((i) => i.key === activeTabProp) ? activeTabProp : (detectedTab ?? "store");

  // iOS tabs should switch root sections, not replace history stacks.
  const useNavigate = isIos;
  const navigate = (pathname, params = {}) => {
    if (useNavigate && typeof router.navigate === "function") {
      router.navigate({ pathname, params });
    } else {
      router.push({ pathname, params });
    }
  };

  const handlePress = (item) => {
    if (item.key === "fyp") {
      navigate("/fyp", { role });
      return;
    }

    if (normalizedRole === "admin") {
      if (item.key === "dashboard") {
        navigate("/admin/dashboard", { role });
        return;
      }
      if (item.key === "products") {
        navigate("/admin/products", { role });
        return;
      }
      if (item.key === "users") {
        navigate("/admin/users", { role });
        return;
      }
      if (item.key === "settings") {
        navigate("/admin/settings", { role });
        return;
      }
    }

    if (item.key === "rocket") {
      navigate("/creator", { role: "creator" });
      return;
    }

    if (item.key === "library") {
      if (normalizedRole === "creator") {
        navigate("/creator/library", { role: "creator" });
      } else {
        navigate("/library", { role });
      }
      return;
    }

    if (item.key === "profile") {
      if (normalizedRole === "creator") {
        navigate("/creator/profile", { role: "creator" });
      } else {
        navigate("/profile");
      }
      return;
    }

    if (item.key === "store") {
      navigate("/home", { role });
      return;
    }

    if (item.key === "help") {
      navigate("/help", { role });
      return;
    }

    if (item.key === "bag") {
      openCart();
      return;
    }
  };

  const content = navItems.map((item) => {
    const isActive = item.key === activeTab;
    const title = item.isAvatar
      ? "AI"
      : item.key === "fyp"
        ? "Discover"
        : item.key === "library"
          ? "Library"
          : item.key === "profile"
            ? "Profile"
            : item.key === "rocket"
              ? "Tools"
              : item.key === "bag"
                ? "Cart"
                : item.key.charAt(0).toUpperCase() + item.key.slice(1);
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
        <Text
          style={[styles.tabLabel, isActive && styles.tabLabelActive]}
          numberOfLines={1}
        >
          {title}
        </Text>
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
        <BlurView intensity={120} tint="dark" style={styles.iosBlurContainer}>
          <View style={styles.iosGlassFrame}>
            <LinearGradient
              colors={["rgba(255,255,255,0.18)", "rgba(255,255,255,0)"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0.9 }}
              style={styles.iosReflection}
            />
            <View style={styles.navbar}>{content}</View>
          </View>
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
    backgroundColor: "transparent",
    paddingBottom: 8,
  },
  nativeNavbar: {
    flex: 1,
  },
  iosBlurContainer: {
    backgroundColor: "transparent",
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  iosGlassFrame: {
    borderRadius: 28,
    overflow: "hidden",
    backgroundColor: "rgba(255, 255, 255, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.20)",
    shadowColor: "#02030b",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 18,
  },
  iosReflection: {
    position: "absolute",
    top: 8,
    left: 16,
    right: 16,
    height: 22,
    opacity: 0.36,
  },
  navbar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    borderRadius: 28,
    overflow: "hidden",
  },
  tabButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 22,
  },
  tabButtonActive: {
    backgroundColor: "rgba(255, 255, 255, 0.18)",
  },
  tabLabel: {
    marginTop: 3,
    fontSize: 10,
    lineHeight: 12,
    fontWeight: "600",
    color: "#718099",
    letterSpacing: 0.1,
  },
  tabLabelActive: {
    color: "#FFFFFF",
  },
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  aiAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.24)",
    alignItems: "center",
    justifyContent: "center",
  },
  aiAvatarFocused: {
    backgroundColor: "rgba(29, 97, 231, 0.18)",
  },
  sfSymbol: {
    width: 24,
    height: 24,
    tintColor: "#718099",
  },
});
