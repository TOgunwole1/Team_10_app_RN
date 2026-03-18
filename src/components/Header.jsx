import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";

function Header() {
  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.greeting}>Discover</Text>
        <Text style={styles.title}>Indie Market</Text>
      </View>
      <View style={styles.profileWrap}>
        <Image
          source="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80"
          style={styles.profileImage}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
        />
        <View style={styles.onlineDot} />
      </View>
    </View>
  );
}
const MemoizedHeader = memo(Header);
export default MemoizedHeader;

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  greeting: {
    color: "#8892a7",
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 4,
  },
  title: {
    color: "#f2f5fb",
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  onlineDot: {
    backgroundColor: "#4de787",
    borderColor: "#0f1117",
    borderRadius: 6,
    borderWidth: 2,
    bottom: 0,
    height: 12,
    position: "absolute",
    right: 0,
    width: 12,
  },
  profileImage: {
    borderRadius: 22,
    height: 44,
    width: 44,
  },
  profileWrap: {
    position: "relative",
  },
});
