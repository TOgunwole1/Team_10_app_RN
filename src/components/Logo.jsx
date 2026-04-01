import { Animated, StyleSheet, Text, View } from "react-native";

export default function Logo({
  size = "medium",
  showFull = false,
  collapseProgress,
}) {
  // Size variants
  const sizeMap = {
    small: 20,
    medium: 32,
    large: 48,
  };

  const fontSize = sizeMap[size] || 32;
  const collapse = collapseProgress || 0;

  if (showFull) {
    const dividerStyle = collapse?.interpolate
      ? {
          width: collapse.interpolate({
            inputRange: [0, 1],
            outputRange: [2, 0],
          }),
          opacity: collapse.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 0],
          }),
          height: 48,
          backgroundColor: "#C17157",
          borderRadius: 1,
        }
      : {
          width: 2,
          opacity: 1,
          height: 48,
          backgroundColor: "#C17157",
          borderRadius: 1,
        };

    const fullTextStyle = collapse?.interpolate
      ? {
          opacity: collapse.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 0],
          }),
          transform: [
            {
              scale: collapse.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 0.9],
              }),
            },
          ],
        }
      : {
          opacity: 1,
          transform: [{ scale: 1 }],
        };

    return (
      <View style={styles.fullLogoContainer}>
        <Text style={[styles.logoText, { fontSize }]}>IGM</Text>
        <Animated.View style={[styles.divider, dividerStyle]} />
        <Animated.Text
          style={[
            styles.fullText,
            fullTextStyle,
            { fontSize: fontSize * 0.65 },
          ]}
        >
          INDIE GAME{"\n"}MARKETPLACE
        </Animated.Text>
      </View>
    );
  }

  return <Text style={[styles.logoText, { fontSize }]}>IGM</Text>;
}

const styles = StyleSheet.create({
  logoText: {
    color: "#3D4246",
    fontFamily: "Bungee_400Regular",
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
    fontFamily: "Bungee_400Regular",
    letterSpacing: 0.5,
    lineHeight: 24,
  },
});
