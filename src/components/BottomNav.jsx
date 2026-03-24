import { memo } from "react";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { SymbolView } from "expo-symbols";
import { Image, Platform, Pressable, StyleSheet, View } from "react-native";

const navItems = [
  {
    key: "list",
    androidIcon: "article",
    iosSymbol: "doc.text",
    fallbackIcon: "document-text-outline",
    isAvatar: false,
  },
  {
    key: "user",
    androidIcon: "person-outline",
    iosSymbol: "person",
    fallbackIcon: "person-outline",
    isAvatar: false,
  },
  {
    key: "store",
    androidIcon: "storefront",
    iosSymbol: "storefront",
    iosActiveSymbol: "storefront.fill",
    fallbackIcon: "storefront-outline",
    isAvatar: false,
  },
  {
    key: "bag",
    androidIcon: "shopping-bag",
    iosSymbol: "bag",
    fallbackIcon: "bag-handle-outline",
    isAvatar: false,
  },
  {
    key: "avatar",
    icon: null,
    isAvatar: true,
  },
];

const AVATAR_URI =
  "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=120&h=120&fit=crop";

function NavIcon({ item, isActive }) {
  const color = isActive ? "#f6f7fb" : "#718099";

  if (Platform.OS === "android") {
    return <MaterialIcons name={item.androidIcon} size={25} color={color} />;
  }

  if (Platform.OS === "ios") {
    const symbolName = isActive && item.iosActiveSymbol ? item.iosActiveSymbol : item.iosSymbol;
    return (
      <SymbolView
        name={symbolName}
        tintColor={color}
        size={24}
        type="monochrome"
      />
    );
  }

  return <Ionicons name={item.fallbackIcon} size={25} color={color} />;
}

function BottomNav({ activeTab = "store" }) {
  const isIos = Platform.OS === "ios";

  const content = navItems.map((item) => {
    const isActive = item.key === activeTab;
    return (
      <Pressable key={item.key} style={styles.tabButton}>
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
          <View style={[styles.navbar, styles.iosGlassBar]}>
            {content}
          </View>
        </BlurView>
      ) : (
        // Android: Standard solid navbar
        <View style={styles.navbar}>
          {content}
        </View>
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
