import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import StepHeader from "../../../src/components/newListing/StepHeader";
import { commonStyles } from "../../../src/screens/creator/newListingStyles";

function ToggleRow({ label, helper, active, onPress }) {
  return (
    <Pressable
      style={[styles.toggleRow, active && styles.toggleRowActive]}
      onPress={onPress}
    >
      <View style={styles.toggleTextCol}>
        <Text style={styles.toggleLabel}>{label}</Text>
        <Text style={styles.toggleHelper}>{helper}</Text>
      </View>
      <View style={[styles.toggleDot, active && styles.toggleDotActive]} />
    </Pressable>
  );
}

// Maps the pricing toggle selection to a numeric USD price for the API.
const PRICE_MAP = { paid: 19.99, free: 0 };

function NewListingStep3() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [pricing, setPricing] = useState("paid");
  const [discounts, setDiscounts] = useState("standard");
  const stepNumber = useMemo(() => 3, []);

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
              <Ionicons name="pricetags" size={14} color="#dfe7ff" />
              <Text style={commonStyles.rangeText}>Revenue terms</Text>
            </View>
          </View>

          <StepHeader activeStep={stepNumber} />

          <View style={commonStyles.card}>
            <View style={commonStyles.cardHeader}>
              <View>
                <Text style={commonStyles.title}>Pricing</Text>
                <Text style={commonStyles.subtitle}>
                  Set your base price and promotional cadence.
                </Text>
              </View>
              <View style={commonStyles.pill}>
                <MaterialIcons name="payments" size={14} color="#dfe7ff" />
                <Text style={commonStyles.pillText}>USD</Text>
              </View>
            </View>

            <ToggleRow
              label="$19.99 — Standard"
              helper="Paid listing with optional promo windows"
              active={pricing === "paid"}
              onPress={() => setPricing("paid")}
            />
            <ToggleRow
              label="Free to play"
              helper="Monetize via IAP or DLC later"
              active={pricing === "free"}
              onPress={() => setPricing("free")}
            />
          </View>

          <View style={commonStyles.card}>
            <View style={commonStyles.cardHeader}>
              <View>
                <Text style={commonStyles.title}>Discount windows</Text>
                <Text style={commonStyles.subtitle}>
                  Plan launch promos and seasonal events.
                </Text>
              </View>
              <View style={commonStyles.pill}>
                <MaterialIcons name="event" size={14} color="#dfe7ff" />
                <Text style={commonStyles.pillText}>Optional</Text>
              </View>
            </View>

            <ToggleRow
              label="Standard cadence"
              helper="Launch -10%, seasonal -15%"
              active={discounts === "standard"}
              onPress={() => setDiscounts("standard")}
            />
            <ToggleRow
              label="Custom schedule"
              helper="You decide dates and % off"
              active={discounts === "custom"}
              onPress={() => setDiscounts("custom")}
            />
            <ToggleRow
              label="No discounts"
              helper="Keep pricing steady year-round"
              active={discounts === "none"}
              onPress={() => setDiscounts("none")}
            />
          </View>
        </ScrollView>

        <View style={commonStyles.footerActions}>
          <Pressable
            style={[commonStyles.primaryButton, { width: "100%" }]}
            onPress={() =>
              router.push({
                pathname: "/creator/new-listing/step4",
                params: {
                  title: params.title,
                  tagline: params.tagline,
                  genre: params.genre,
                  platforms: params.platforms,
                  description: params.description,
                  price: PRICE_MAP[pricing] ?? 19.99,
                  pricingLabel: pricing === "free" ? "Free to play" : "$19.99 — Standard",
                },
              })
            }
          >
            <Text style={commonStyles.primaryButtonText}>Next: Review</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  toggleRow: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(223,231,255,0.12)",
    backgroundColor: "rgba(223,231,255,0.05)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  toggleRowActive: {
    borderColor: "#1D61E7",
    backgroundColor: "rgba(29,97,231,0.12)",
  },
  toggleTextCol: {
    flex: 1,
    gap: 4,
  },
  toggleLabel: {
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "800",
  },
  toggleHelper: {
    color: "#9eb1d6",
    fontSize: 12,
    fontWeight: "700",
  },
  toggleDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "rgba(223,231,255,0.2)",
  },
  toggleDotActive: {
    borderColor: "#1D61E7",
    backgroundColor: "#1D61E7",
  },
});

export default NewListingStep3;
