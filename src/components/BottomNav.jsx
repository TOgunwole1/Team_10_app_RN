import { memo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

const navItems = [
  { key: "home", label: "Home", icon: "home" },
  { key: "wishlist", label: "Wishlist", icon: "heart-outline" },
  { key: "library", label: "Library", icon: "game-controller-outline" },
  { key: "profile", label: "Profile", icon: "person-outline" },
];

function BottomNav() {
  return (
    <View style={styles.wrap}>
      {navItems.map((item, index) => {
        const active = index === 0;
        return (
          <Pressable key={item.key} style={styles.item}>
            <Ionicons
              name={item.icon}
              size={20}
              color={active ? "#dfe9ff" : "#627089"}
            />
            <Text style={[styles.label, active ? styles.activeLabel : styles.inactiveLabel]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
const MemoizedBottomNav = memo(BottomNav);
export default MemoizedBottomNav;

const styles = StyleSheet.create({
  activeLabel: {
    color: "#e5edff",
  },
  inactiveLabel: {
    color: "#627089",
  },
  item: {
    alignItems: "center",
    flex: 1,
    gap: 4,
    justifyContent: "center",
    paddingVertical: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
  },
  wrap: {
    backgroundColor: "rgba(12,16,23,0.96)",
    borderColor: "#202838",
    borderTopWidth: 1,
    flexDirection: "row",
    paddingBottom: 10,
    paddingHorizontal: 10,
    paddingTop: 8,
  },
});
