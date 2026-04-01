import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";

const steps = [
  { id: 1, label: "Basics" },
  { id: 2, label: "Media" },
  { id: 3, label: "Pricing" },
  { id: 4, label: "Review" },
];

export default function StepHeader({ activeStep }) {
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
              {idx < steps.length - 1 && <View style={styles.connector} />}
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
  },
  stepItem: {
    flex: 1,
    alignItems: "center",
    gap: 6,
    position: "relative",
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
  connector: {
    position: "absolute",
    right: -8,
    top: 18,
    height: 2,
    width: "100%",
    backgroundColor: "rgba(223,231,255,0.14)",
  },
});
