import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import StepHeader from "../../../src/components/newListing/StepHeader";
import { commonStyles } from "../../../src/screens/creator/newListingStyles";

function UploadTile({ label, icon, helper }) {
  return (
    <Pressable style={styles.uploadTile}>
      <MaterialIcons name={icon} size={20} color="#dfe7ff" />
      <Text style={styles.uploadLabel}>{label}</Text>
      <Text style={styles.uploadHelper}>{helper}</Text>
      <View style={styles.uploadButton}>
        <Ionicons name="cloud-upload" size={14} color="#ffffff" />
        <Text style={styles.uploadButtonText}>Upload</Text>
      </View>
    </Pressable>
  );
}

function NewListingStep2() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const stepNumber = useMemo(() => 2, []);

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
              <Ionicons name="image-outline" size={14} color="#dfe7ff" />
              <Text style={commonStyles.rangeText}>High-res recommended</Text>
            </View>
          </View>

          <StepHeader activeStep={stepNumber} />

          <View style={commonStyles.card}>
            <View style={commonStyles.cardHeader}>
              <View>
                <Text style={commonStyles.title}>Media & assets</Text>
                <Text style={commonStyles.subtitle}>
                  Showcase your game with a strong hero and gallery.
                </Text>
              </View>
              <View style={commonStyles.pill}>
                <MaterialIcons name="photo-library" size={14} color="#dfe7ff" />
                <Text style={commonStyles.pillText}>Tip: 16:9</Text>
              </View>
            </View>

            <UploadTile
              label="Cover art"
              icon="image"
              helper="Min 1920x1080, JPG or PNG"
            />
            <UploadTile
              label="Gallery"
              icon="collections"
              helper="Add 4-8 screenshots"
            />
            <UploadTile
              label="Trailer (optional)"
              icon="smart-display"
              helper="YouTube or MP4 link"
            />
          </View>

          <View style={commonStyles.card}>
            <View style={commonStyles.cardHeader}>
              <View>
                <Text style={commonStyles.title}>Build files</Text>
                <Text style={commonStyles.subtitle}>
                  Upload the latest playable build for reviewers.
                </Text>
              </View>
              <View style={commonStyles.pill}>
                <MaterialIcons name="verified" size={14} color="#dfe7ff" />
                <Text style={commonStyles.pillText}>Internal only</Text>
              </View>
            </View>
            <UploadTile
              label="Windows build"
              icon="archive"
              helper="ZIP with .exe and data folder"
            />
            <UploadTile
              label="Mac build (optional)"
              icon="folder"
              helper=".app bundle compressed"
            />
          </View>
        </ScrollView>

        <View style={commonStyles.footerActions}>
          <Pressable
            style={[commonStyles.primaryButton, { width: "100%" }]}
            onPress={() =>
              router.push({
                pathname: "/creator/new-listing/step3",
                params: {
                  title: params.title,
                  tagline: params.tagline,
                  genre: params.genre,
                  platforms: params.platforms,
                  description: params.description,
                },
              })
            }
          >
            <Text style={commonStyles.primaryButtonText}>Next: Pricing</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  uploadTile: {
    backgroundColor: "rgba(223,231,255,0.05)",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(223,231,255,0.12)",
    gap: 6,
  },
  uploadLabel: {
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "800",
  },
  uploadHelper: {
    color: "#9eb1d6",
    fontSize: 12,
    fontWeight: "700",
  },
  uploadButton: {
    marginTop: 8,
    alignSelf: "flex-start",
    backgroundColor: "#1D61E7",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  uploadButtonText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "800",
  },
});

export default NewListingStep2;
