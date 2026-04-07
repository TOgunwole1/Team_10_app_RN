import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";

const steps = [
  { id: 1, label: "Basics" },
  { id: 2, label: "Media" },
  { id: 3, label: "Pricing" },
  { id: 4, label: "Review" },
];

export default function StepHeader({ activeStep }) {
  const [animatedWidth] = useState(() => new Animated.Value(0));

  useEffect(() => {
    // Calculate width based on active step (each completed step fills more of the line)
    const progressPercentage = ((activeStep - 1) / (steps.length - 1)) * 100;
    Animated.timing(animatedWidth, {
      toValue: progressPercentage,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [activeStep, animatedWidth]);

  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={["rgba(28,36,72,0.9)", "rgba(14,18,36,0.9)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.ribbon}
      />
      <View style={styles.row}>
        <Ionicons name="sparkles" size={14} color="#dfe7ff" />
        <Text style={styles.title}>New listing</Text>
        <Text style={styles.subTitle}>Step {activeStep} of 4</Text>
      </View>
      <View style={styles.stepsRow}>
        {/* Background connector line */}
        <View style={styles.connectorBackground} />

        {/* Animated active connector line */}
        <Animated.View
          style={[
            styles.connectorActive,
            {
              width: animatedWidth.interpolate({
                inputRange: [0, 100],
                outputRange: ["0%", "100%"],
              }),
            },
          ]}
        />

        {steps.map((step, idx) => {
          const isActive = step.id === activeStep;
          const isDone = step.id < activeStep;
          return (
            <View key={step.id} style={styles.stepItem}>
              <View
                style={[
                  styles.circle,
                  isActive && styles.circleActive,
                  isDone && styles.circleDone,
                ]}
              >
                <Text
                  style={[
                    styles.circleText,
                    (isActive || isDone) && styles.circleTextOn,
                  ]}
                >
                  {step.id}
                </Text>
              </View>
              <Text
                style={[
                  styles.stepLabel,
                  isActive && styles.stepLabelActive,
                  isDone && styles.stepLabelActive,
                ]}
              >
                {step.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 18,
    marginTop: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(223,231,255,0.12)",
    backgroundColor: "rgba(17, 23, 43, 0.8)",
    overflow: "hidden",
    gap: 10,
  },
  ribbon: {
    ...StyleSheet.absoluteFillObject,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "800",
  },
  subTitle: {
    color: "#9eb1d6",
    fontSize: 12,
    fontWeight: "700",
  },
  stepsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    position: "relative",
    paddingHorizontal: 0,
  },
  // Background connector line (inactive)
  connectorBackground: {
    position: "absolute",
    left: 18,
    right: 18,
    top: 18,
    height: 2,
    backgroundColor: "rgba(223,231,255,0.14)",
    zIndex: 0,
  },
  // Animated active connector line
  connectorActive: {
    position: "absolute",
    left: 18,
    top: 18,
    height: 2,
    backgroundColor: "#1D61E7",
    zIndex: 1,
  },
  stepItem: {
    flex: 1,
    alignItems: "center",
    gap: 6,
    position: "relative",
    zIndex: 2,
  },
  circle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(223,231,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(223,231,255,0.12)",
  },
  circleActive: {
    backgroundColor: "#1D61E7",
    borderColor: "#1D61E7",
  },
  circleDone: {
    backgroundColor: "#1D61E7",
    borderColor: "#1D61E7",
  },
  circleText: {
    color: "#dfe7ff",
    fontSize: 14,
    fontWeight: "800",
  },
  circleTextOn: {
    color: "#ffffff",
  },
  stepLabel: {
    color: "#9eb1d6",
    fontSize: 12,
    fontWeight: "700",
  },
  stepLabelActive: {
    color: "#f6f8ff",
  },
});
