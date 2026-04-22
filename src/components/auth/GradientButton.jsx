import { LinearGradient } from "expo-linear-gradient";
import { memo, useRef } from "react";
import {
  ActivityIndicator,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
} from "react-native";
import { Button as PaperButton, useTheme } from "react-native-paper";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function GradientButton({ disabled = false, label, loading = false, onPress, testID}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const theme = useTheme();

  const animateTo = (scaleTo, opacityTo) => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        damping: 18,
        mass: 0.8,
        stiffness: 260,
        toValue: scaleTo,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        duration: 130,
        toValue: opacityTo,
        useNativeDriver: true,
      }),
    ]).start();
  };

  if (Platform.OS === "android") {
    return (
      <PaperButton
        testID={testID}
        mode="contained"
        onPress={onPress}
        loading={loading}
        disabled={loading || disabled}
        buttonColor={theme.colors.primary}
        textColor={theme.colors.onPrimary}
        contentStyle={styles.androidContent}
        style={[styles.androidButton, disabled ? styles.pressableDisabled : null]}
        labelStyle={styles.androidLabel}
      >
        {label}
      </PaperButton>
    );
  }

  return (
    <AnimatedPressable
      testID={testID}
      onPress={onPress}
      onPressIn={() => animateTo(0.985, 0.9)}
      onPressOut={() => animateTo(1, 1)}
      disabled={loading || disabled}
      style={[
        styles.pressable,
        disabled ? styles.pressableDisabled : null,
        {
          opacity: opacityAnim,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <LinearGradient
        colors={["#7d4dff", "#427bff"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {loading ? (
          <ActivityIndicator color="#f8faff" />
        ) : (
          <Text style={styles.label}>{label}</Text>
        )}
      </LinearGradient>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  androidButton: {
    marginTop: 4,
  },
  androidContent: {
    minHeight: 56,
  },
  androidLabel: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  gradient: {
    alignItems: "center",
    borderRadius: 18,
    justifyContent: "center",
    minHeight: 56,
    paddingHorizontal: 16,
  },
  label: {
    color: "#f9fbff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  pressable: {
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#356bff",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
  },
  pressableDisabled: {
    opacity: 0.6,
  },
});

const MemoizedGradientButton = memo(GradientButton);
export default MemoizedGradientButton;
