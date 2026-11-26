import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { memo } from "react";
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usesIOSLook } from "../../utils/platform";

// Web uses the iOS glass styling too (see src/utils/platform.js).
const isIos = usesIOSLook;

function AdminProductDescriptionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const title = Array.isArray(params.title) ? params.title[0] : params.title;
  const price = Array.isArray(params.price) ? params.price[0] : params.price;
  const category = Array.isArray(params.category)
    ? params.category[0]
    : params.category;
  const status = Array.isArray(params.status)
    ? params.status[0]
    : params.status;
  const sales = Array.isArray(params.sales) ? params.sales[0] : params.sales;
  const image = Array.isArray(params.image) ? params.image[0] : params.image;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.backgroundLayer} pointerEvents="none">
        <LinearGradient
          colors={["#0b101f", "#0f1430", "#090c17"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <Pressable onPress={() => router.back()} hitSlop={8}>
            <Ionicons name="arrow-back" size={26} color="#f6f8ff" />
          </Pressable>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {title || "Product"}
          </Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.heroCard}>
          <Image
            source={
              image ||
              "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80"
            }
            style={styles.heroImage}
            contentFit="cover"
          />
          <LinearGradient
            colors={["rgba(7,9,15,0.08)", "rgba(7,9,15,0.88)"]}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.heroBody}>
            <View style={styles.badgeRow}>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>{status || "Live"}</Text>
              </View>
              <View />
            </View>
            <Text style={styles.productTitle}>{title || "Product Title"}</Text>
            <Text style={styles.productSubtitle}>{category || "Category"}</Text>
            <Text style={styles.productPrice}>{price || "$0.00"}</Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <Text style={styles.bodyText}>
            This product detail view is wired from the products list and
            includes core pricing and merchandising information for admin
            operations.
          </Text>
        </View>

        <View style={styles.infoGrid}>
          <View style={styles.infoTile}>
            <Text style={styles.infoLabel}>Sales</Text>
            <Text style={styles.infoValue}>{sales || "0 sold"}</Text>
          </View>
          <View style={styles.infoTile}>
            <Text style={styles.infoLabel}>Category</Text>
            <Text style={styles.infoValue}>{category || "Unassigned"}</Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          {isIos ? (
            <Pressable style={[styles.glassButton, styles.glassRejectButton]}>
              <BlurView intensity={48} tint="dark" style={styles.glassFill}>
                <Ionicons name="close" size={16} color="#f6f8ff" />
                <Text style={styles.glassActionText}>Reject</Text>
              </BlurView>
            </Pressable>
          ) : (
            <Pressable style={styles.rejectButton}>
              <Ionicons name="close" size={16} color="#ffd2d8" />
              <Text style={styles.rejectText}>Reject</Text>
            </Pressable>
          )}

          {isIos ? (
            <Pressable style={[styles.glassButton, styles.glassApproveButton]}>
              <BlurView intensity={48} tint="dark" style={styles.glassFill}>
                <Ionicons name="checkmark" size={16} color="#f6f8ff" />
                <Text style={styles.glassActionText}>Approve</Text>
              </BlurView>
            </Pressable>
          ) : (
            <Pressable style={styles.approveButton}>
              <Ionicons name="checkmark" size={16} color="#d4ffe7" />
              <Text style={styles.approveText}>Approve</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const MemoizedAdminProductDescriptionScreen = memo(
  AdminProductDescriptionScreen,
);
export default MemoizedAdminProductDescriptionScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#0b101f" },
  backgroundLayer: { ...StyleSheet.absoluteFillObject },
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 28 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  headerTitle: { color: "#f6f8ff", fontSize: 20, fontWeight: "800" },
  headerSpacer: { width: 26, height: 26 },
  heroCard: {
    borderRadius: 24,
    overflow: "hidden",
    minHeight: 280,
    justifyContent: "flex-end",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    marginBottom: 16,
  },
  heroImage: { ...StyleSheet.absoluteFillObject },
  heroBody: { padding: 18, gap: 8 },
  badgeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusBadge: {
    backgroundColor: "rgba(30,180,114,0.22)",
    borderColor: "rgba(30,180,114,0.38)",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusText: { color: "#f6f8ff", fontSize: 11, fontWeight: "800" },
  productTitle: { color: "#f6f8ff", fontSize: 24, fontWeight: "800" },
  productSubtitle: { color: "#cbd4f1", fontSize: 13 },
  productPrice: { color: "#f6f8ff", fontSize: 30, fontWeight: "900" },
  infoCard: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    borderRadius: 20,
    padding: 14,
    marginBottom: 12,
    gap: 6,
  },
  sectionTitle: { color: "#f6f8ff", fontSize: 16, fontWeight: "800" },
  bodyText: { color: "#cbd4f1", fontSize: 13, lineHeight: 18 },
  infoGrid: { flexDirection: "row", gap: 10, marginBottom: 16 },
  infoTile: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    borderRadius: 16,
    padding: 12,
    gap: 3,
  },
  infoLabel: { color: "#97a5c8", fontSize: 12 },
  infoValue: { color: "#f6f8ff", fontSize: 13, fontWeight: "700" },
  actionRow: { flexDirection: "row", gap: 10 },
  glassButton: {
    flex: 1,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
  },
  glassFill: {
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 7,
  },
  glassActionText: {
    color: "#f6f8ff",
    fontWeight: "800",
  },
  glassRejectButton: {
    borderColor: "rgba(255, 255, 255, 0.26)",
    backgroundColor: "transparent",
  },
  glassApproveButton: {
    borderColor: "rgba(255, 255, 255, 0.26)",
    backgroundColor: "transparent",
  },
  rejectButton: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 7,
    backgroundColor: "rgba(181,49,79,0.22)",
    borderWidth: 1,
    borderColor: "rgba(181,49,79,0.42)",
  },
  rejectText: { color: "#ffd2d8", fontWeight: "800" },
  approveButton: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 7,
    backgroundColor: "rgba(30,180,114,0.24)",
    borderWidth: 1,
    borderColor: "rgba(30,180,114,0.42)",
  },
  approveText: { color: "#d4ffe7", fontWeight: "800" },
});
