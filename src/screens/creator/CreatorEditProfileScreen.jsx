import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { memo, useState } from "react";
import {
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

const toImageSource = (value) =>
  typeof value === "string" ? { uri: value } : value;

function CreatorEditProfileScreen() {
  const router = useRouter();
  const { profile, updateProfile } = useCreatorProfile();
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [tagline, setTagline] = useState(profile.tagline);
  const [avatarUri, setAvatarUri] = useState(profile.avatarUri);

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

  const handleSave = () => {
    updateProfile({
      displayName: displayName.trim() || profile.displayName,
      tagline: tagline.trim() || profile.tagline,
      avatarUri,
    });

    router.back();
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
          <Pressable onPress={() => router.back()}>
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
            <Text style={styles.heroTagline}>{tagline || profile.tagline}</Text>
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
          />

          <Text style={styles.fieldLabel}>Description</Text>
          <TextInput
            style={[styles.textField, styles.multilineField]}
            value={tagline}
            onChangeText={setTagline}
            placeholder="Tell people about yourself"
            placeholderTextColor="#718099"
            multiline
          />

          <Pressable style={styles.avatarButton} onPress={handlePickAvatar}>
            <Ionicons name="camera-outline" size={18} color="#f6f8ff" />
            <Text style={styles.avatarButtonText}>Change profile picture</Text>
          </Pressable>
        </View>

        <View style={styles.footerActions}>
          <Pressable
            style={styles.secondaryButton}
            onPress={() => router.back()}
          >
            <Text style={styles.secondaryButtonText}>Cancel</Text>
          </Pressable>
          <Pressable style={styles.primaryButton} onPress={handleSave}>
            <Text style={styles.primaryButtonText}>Save changes</Text>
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
  },
  primaryButtonText: {
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "800",
  },
});
