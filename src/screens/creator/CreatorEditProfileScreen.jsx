import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { memo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCreatorProfile } from "../../context/CreatorProfileContext";
import { api } from "../../utils/api";

const toImageSource = (value) =>
  typeof value === "string" ? { uri: value } : value;

function CreatorEditProfileScreen() {
  const router = useRouter();
  const { profile, updateProfile } = useCreatorProfile();

  const [displayName, setDisplayName] = useState(profile.displayName);
  // bio is the backend field; tagline is the display alias — keep them in sync
  const [bio, setBio] = useState(profile.bio || profile.tagline || "");
  const [websiteUrl, setWebsiteUrl] = useState(profile.websiteUrl || "");
  const [location, setLocation] = useState(profile.location || "");
  const [avatarUri, setAvatarUri] = useState(profile.avatarUri);

  const [saving, setSaving] = useState(false);

  const handlePickAvatar = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Photo access needed",
          "Allow photo library access to update your profile picture.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 1,
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        setAvatarUri(result.assets[0].uri);
      }
    } catch (_error) {
      Alert.alert(
        "Upload failed",
        "We could not read the selected image. Try a different photo from your library.",
      );
    }
  };

  const handleSave = async () => {
    if (saving) return;

    const trimmedName = displayName.trim() || profile.displayName;
    const trimmedBio = bio.trim();
    const trimmedWebsite = websiteUrl.trim();
    const trimmedLocation = location.trim();

    try {
      setSaving(true);

      await api.put("/api/profiles/", {
        displayName: trimmedName,
        bio: trimmedBio,
        websiteUrl: trimmedWebsite,
        location: trimmedLocation,
      });

      // Sync the local context so the profile screen reflects changes immediately
      // without needing another network round-trip.
      updateProfile({
        displayName: trimmedName,
        bio: trimmedBio,
        tagline: trimmedBio,      // tagline mirrors bio for display
        websiteUrl: trimmedWebsite,
        location: trimmedLocation,
        avatarUri,                 // local optimistic update for avatar
      });

      Alert.alert("Saved", "Your profile has been updated.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err) {
      Alert.alert(
        "Save failed",
        err?.message || "Something went wrong. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.backgroundLayer} pointerEvents="none">
        <LinearGradient
          colors={["#0b101f", "#0d1126"]}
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
        <View style={styles.topRow}>
          <Pressable onPress={() => router.back()} disabled={saving}>
            <Ionicons name="chevron-back" size={24} color="#f6f8ff" />
          </Pressable>
        </View>

        <View style={styles.heroCard}>
          <LinearGradient
            colors={["#1d61e7", "#0d1126"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.heroOverlay} pointerEvents="none" />

          <View style={styles.heroContent}>
            <Image
              source={toImageSource(avatarUri)}
              style={styles.avatar}
              contentFit="cover"
            />
            <Text style={styles.heroName}>
              {displayName || profile.displayName}
            </Text>
            <Text style={styles.heroTagline}>{bio || profile.tagline}</Text>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.fieldLabel}>Display name</Text>
          <TextInput
            style={styles.textField}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Your display name"
            placeholderTextColor="#718099"
            editable={!saving}
          />

          <Text style={styles.fieldLabel}>Bio</Text>
          <TextInput
            style={[styles.textField, styles.multilineField]}
            value={bio}
            onChangeText={setBio}
            placeholder="Tell people about yourself"
            placeholderTextColor="#718099"
            multiline
            editable={!saving}
          />

          <Text style={styles.fieldLabel}>Website URL</Text>
          <TextInput
            style={styles.textField}
            value={websiteUrl}
            onChangeText={setWebsiteUrl}
            placeholder="https://yoursite.com"
            placeholderTextColor="#718099"
            autoCapitalize="none"
            keyboardType="url"
            editable={!saving}
          />

          <Text style={styles.fieldLabel}>Location</Text>
          <TextInput
            style={styles.textField}
            value={location}
            onChangeText={setLocation}
            placeholder="City, Country"
            placeholderTextColor="#718099"
            editable={!saving}
          />

          <Pressable
            style={[styles.avatarButton, saving && styles.disabledButton]}
            onPress={handlePickAvatar}
            disabled={saving}
          >
            <Ionicons name="camera-outline" size={18} color="#f6f8ff" />
            <Text style={styles.avatarButtonText}>Change profile picture</Text>
          </Pressable>
        </View>

        <View style={styles.footerActions}>
          <Pressable
            style={[styles.secondaryButton, saving && styles.disabledButton]}
            onPress={() => router.back()}
            disabled={saving}
          >
            <Text style={styles.secondaryButtonText}>Cancel</Text>
          </Pressable>
          <Pressable
            style={[styles.primaryButton, saving && styles.primaryButtonSaving]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#f6f8ff" />
            ) : (
              <Text style={styles.primaryButtonText}>Save changes</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const MemoizedCreatorEditProfileScreen = memo(CreatorEditProfileScreen);
export default MemoizedCreatorEditProfileScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0b101f",
  },
  backgroundLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 14,
  },
  scrollContent: {
    paddingBottom: 34,
  },
  topRow: {
    marginBottom: 16,
  },
  heroCard: {
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    marginBottom: 18,
    position: "relative",
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(11, 16, 31, 0.18)",
  },
  heroContent: {
    alignItems: "center",
    paddingVertical: 24,
    paddingHorizontal: 18,
  },
  avatar: {
    width: 102,
    height: 102,
    borderRadius: 51,
    borderWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.3)",
    marginBottom: 14,
  },
  heroName: {
    color: "#f6f8ff",
    fontSize: 22,
    fontWeight: "800",
  },
  heroTagline: {
    color: "#dbe5ff",
    fontSize: 13,
    textAlign: "center",
    marginTop: 6,
  },
  sectionCard: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
    marginBottom: 14,
  },
  fieldLabel: {
    color: "#dfe7ff",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 10,
    marginBottom: 6,
  },
  textField: {
    backgroundColor: "#0f1117",
    borderColor: "#303649",
    borderWidth: 1,
    borderRadius: 14,
    color: "#f6f8ff",
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  multilineField: {
    minHeight: 90,
    textAlignVertical: "top",
  },
  avatarButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 14,
    backgroundColor: "#1d61e7",
    borderRadius: 14,
    paddingVertical: 13,
  },
  avatarButtonText: {
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "700",
  },
  disabledButton: {
    opacity: 0.5,
  },
  footerActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  secondaryButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: "rgba(223, 231, 255, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(223, 231, 255, 0.12)",
  },
  secondaryButtonText: {
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "700",
  },
  primaryButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: "#1d61e7",
    minHeight: 48,
  },
  primaryButtonSaving: {
    opacity: 0.75,
  },
  primaryButtonText: {
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "800",
  },
});
