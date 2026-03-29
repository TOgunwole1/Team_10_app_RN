import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import StepHeader from "../../../src/components/newListing/StepHeader";
import { commonStyles } from "../../../src/screens/creator/newListingStyles";

function SummaryRow({ label, value, icon }) {
  return (
    <View style={styles.summaryRow}>
      <View style={styles.summaryLabelRow}>
        <MaterialIcons name={icon} size={16} color="#dfe7ff" />
        <Text style={styles.summaryLabel}>{label}</Text>
      </View>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

function NewListingStep4() {
  const router = useRouter();
  const stepNumber = useMemo(() => 4, []);

  return (
    <SafeAreaView style={commonStyles.safeArea} edges={["top", "bottom"]}>
      <View style={commonStyles.backgroundLayer} pointerEvents="none">
        <LinearGradient
          colors={["#0b101f", "#0d1126"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
      </View>
      <View style={commonStyles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={commonStyles.scrollContent}
        >
          <View style={commonStyles.headerRow}>
            <Pressable
              style={commonStyles.iconButton}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={18} color="#dfe7ff" />
            </Pressable>
            <View style={commonStyles.rangePill}>
              <Ionicons name="shield-checkmark" size={14} color="#dfe7ff" />
              <Text style={commonStyles.rangeText}>Final review</Text>
            </View>
          </View>

          <StepHeader activeStep={stepNumber} />

          <View style={commonStyles.card}>
            <View style={commonStyles.cardHeader}>
              <View>
                <Text style={commonStyles.title}>Review & publish</Text>
                <Text style={commonStyles.subtitle}>
                  Confirm details before going live.
                </Text>
              </View>
              <View style={commonStyles.pill}>
                <MaterialIcons name="lock" size={14} color="#dfe7ff" />
                <Text style={commonStyles.pillText}>Ready</Text>
              </View>
            </View>

            <SummaryRow
              label="Title"
              value="Neon Valley Nights"
              icon="description"
            />
            <SummaryRow
              label="Tagline"
              value="Co-op sci-fi roguelite"
              icon="short-text"
            />
            <SummaryRow
              label="Pricing"
              value="$19.99 (launch -10%)"
              icon="payments"
            />
            <SummaryRow
              label="Platforms"
              value="PC, Steam Deck"
              icon="devices"
            />
            <SummaryRow
              label="Status"
              value="Draft — not yet published"
              icon="pending"
            />

            <View style={styles.callout}>
              <Ionicons name="bulb-outline" size={16} color="#8ad4a3" />
              <Text style={styles.calloutText}>
                Tip: You can publish now or schedule a launch window.
              </Text>
            </View>
          </View>
        </ScrollView>

        <View style={commonStyles.footerActions}>
          <Pressable
            style={[commonStyles.primaryButton, { width: "100%" }]}
            onPress={() => router.push("/creator")}
          >
            <Text style={commonStyles.primaryButtonText}>Publish listing</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(223,231,255,0.08)",
  },
  summaryLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  summaryLabel: {
    color: "#9eb1d6",
    fontSize: 13,
    fontWeight: "700",
  },
  summaryValue: {
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "800",
  },
  callout: {
    marginTop: 12,
    backgroundColor: "rgba(138,212,163,0.1)",
    borderColor: "rgba(138,212,163,0.6)",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  calloutText: {
    color: "#cdeed9",
    fontSize: 12,
    fontWeight: "700",
    flex: 1,
  },
});

export default NewListingStep4;
