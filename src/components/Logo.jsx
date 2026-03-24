import { StyleSheet, Text, View } from "react-native";

export default function Logo({ size = "medium", showFull = false }) {
  // Size variants
  const sizeMap = {
    small: 20,
    medium: 32,
    large: 48,
  };

  const fontSize = sizeMap[size] || 32;

  if (showFull) {
    return (
      <View style={styles.fullLogoContainer}>
        <Text style={[styles.logoText, { fontSize }]}>IGM</Text>
        <View style={styles.divider} />
        <Text style={[styles.fullText, { fontSize: fontSize * 0.65 }]}>
          INDIE GAME{"\n"}MARKETPLACE
        </Text>
      </View>
    );
  }

  return <Text style={[styles.logoText, { fontSize }]}>IGM</Text>;
}

const styles = StyleSheet.create({
  logoText: {
    color: "#3D4246",
    fontWeight: "800",
    letterSpacing: -0.8,
    lineHeight: 32,
  },
  fullLogoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  divider: {
    width: 2,
    height: 48,
    backgroundColor: "#C17157",
    borderRadius: 1,
  },
  fullText: {
    color: "#1B6B7D",
    fontWeight: "700",
    letterSpacing: 0.5,
    lineHeight: 24,
  },
});
