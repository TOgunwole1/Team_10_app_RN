import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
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
import { useAuth } from "../../context/AuthContext";
import { API_BASE_URL, api, tokenStore } from "../../utils/api";

// Upload a Blob/File to a presigned S3 PUT URL with progress reporting.
// Uses XMLHttpRequest because fetch does not expose upload progress in RN.
function putToPresignedUrl(url, body, contentType, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", contentType);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(e.loaded / e.total);
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(`S3 PUT failed (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.send(body);
  });
}

// Legacy multipart POST fallback used by the local storage driver.
// Posts to the new /upload endpoint tied to a specific trailer id.
function postMultipart(url, token, video, onProgress) {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("video", {
      uri: video.uri,
      name: video.fileName || `trailer-${Date.now()}.mp4`,
      type: video.mimeType || "video/mp4",
    });
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total);
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText));
        } catch (_) {
          resolve({});
        }
      } else {
        reject(new Error(`Upload failed (${xhr.status})`));
      }
    };
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.send(form);
  });
}

export default function UploadTrailerScreen() {
  const router = useRouter();
  const { gameId: gameIdParam } = useLocalSearchParams();
  const { isAuthenticated, user } = useAuth();
  const [games, setGames] = useState([]);
  const [gameId, setGameId] = useState(gameIdParam || null);
  const [title, setTitle] = useState("");
  const [video, setVideo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }
    (async () => {
      try {
        const data = await api.get(`/api/games?creatorId=${user.id}`);
        setGames(data?.games || []);
        if (!gameId && data?.games?.length) setGameId(data.games[0].id);
      } catch (err) {
        console.warn("load games failed", err.message);
      }
    })();
  }, [isAuthenticated, user, router, gameId]);

  const pickVideo = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission required", "Grant access to your library to pick a video.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 0.8,
      videoMaxDuration: 60,
    });
    if (!result.canceled && result.assets?.[0]) {
      setVideo(result.assets[0]);
    }
  };

  const runUpload = async () => {
    const token = await tokenStore.getAccess();
    const contentType = video.mimeType || "video/mp4";

    // 1. init -> trailer row + (maybe) presigned URL
    const init = await api.post(`/api/games/${gameId}/trailers/init`, {
      contentType,
      contentLength: video.fileSize || video.size,
      title: title || undefined,
    });

    const { trailerId, driver, uploadUrl, localUploadUrl } = init;

    // 2. upload bytes
    if (driver === "s3" && uploadUrl) {
      // Direct-to-S3 PUT. Fetch the picked file as a blob first.
      const res = await fetch(video.uri);
      const blob = await res.blob();
      await putToPresignedUrl(uploadUrl, blob, contentType, setProgress);
    } else {
      // Local driver fallback — POST multipart to our own endpoint.
      const url = `${API_BASE_URL}${localUploadUrl}`;
      await postMultipart(url, token, video, setProgress);
    }

    // 3. complete -> enqueue transcode
    await api.post(`/api/games/${gameId}/trailers/${trailerId}/complete`, {});
    return trailerId;
  };

  const upload = async () => {
    if (!gameId) return Alert.alert("Pick a game", "Create a game first.");
    if (!video) return Alert.alert("Pick a video", "Select a trailer file.");

    try {
      setSubmitting(true);
      setProgress(0);
      await runUpload();
      Alert.alert("Trailer uploaded", "It will appear on the FYP once processing finishes.");
      setVideo(null);
      setTitle("");
      setProgress(0);
      router.replace("/fyp");
    } catch (err) {
      Alert.alert("Upload failed", err.message, [
        { text: "Cancel", style: "cancel" },
        { text: "Retry", onPress: () => upload() },
      ]);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Upload Trailer</Text>

        <Text style={styles.label}>Game</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.gameRow}>
          {games.length === 0 ? (
            <Text style={styles.helper}>Create a game first under Creator → Library</Text>
          ) : (
            games.map((g) => (
              <Pressable
                key={g.id}
                onPress={() => setGameId(g.id)}
                style={[styles.gameChip, gameId === g.id && styles.gameChipActive]}
              >
                <Text style={[styles.gameChipText, gameId === g.id && styles.gameChipTextActive]}>
                  {g.title}
                </Text>
              </Pressable>
            ))
          )}
        </ScrollView>

        <Text style={styles.label}>Title (optional)</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Launch trailer"
          placeholderTextColor="#697089"
        />

        <Pressable style={styles.pickButton} onPress={pickVideo}>
          <Ionicons name="videocam-outline" color="#edf3ff" size={22} />
          <Text style={styles.pickText}>{video ? "Change video" : "Pick a video"}</Text>
        </Pressable>

        {video ? (
          <Text style={styles.helper}>
            Selected: {video.fileName || "video"}
            {video.duration ? ` · ${Math.round(video.duration / 1000)}s` : ""}
          </Text>
        ) : null}

        {submitting ? (
          <View style={styles.progressWrap}>
            <View style={[styles.progressBar, { width: `${Math.round(progress * 100)}%` }]} />
            <Text style={styles.progressText}>{Math.round(progress * 100)}%</Text>
          </View>
        ) : null}

        <Pressable
          style={[styles.submit, (submitting || !video) && styles.submitDisabled]}
          onPress={upload}
          disabled={submitting || !video}
        >
          {submitting ? (
            <ActivityIndicator color="#0d1120" />
          ) : (
            <Text style={styles.submitText}>Upload</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0d1120" },
  content: { padding: 20, gap: 14 },
  heading: { color: "#fff", fontSize: 24, fontWeight: "800", marginBottom: 8 },
  label: { color: "#cdd5ff", fontSize: 13, marginTop: 8 },
  gameRow: { flexDirection: "row", gap: 8, marginVertical: 4 },
  gameChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#1a1f3a",
    marginRight: 8,
  },
  gameChipActive: { backgroundColor: "#4f7cff" },
  gameChipText: { color: "#cdd5ff", fontSize: 13 },
  gameChipTextActive: { color: "#fff", fontWeight: "700" },
  input: {
    backgroundColor: "#1a1f3a",
    color: "#fff",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  pickButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#1a1f3a",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginTop: 6,
  },
  pickText: { color: "#edf3ff", fontSize: 15, fontWeight: "600" },
  helper: { color: "#9aa3c7", fontSize: 12 },
  progressWrap: {
    marginTop: 14,
    height: 10,
    backgroundColor: "#1a1f3a",
    borderRadius: 999,
    overflow: "hidden",
    position: "relative",
    justifyContent: "center",
  },
  progressBar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "#4f7cff",
  },
  progressText: {
    alignSelf: "center",
    color: "#edf3ff",
    fontSize: 10,
    fontWeight: "700",
  },
  submit: {
    marginTop: 20,
    backgroundColor: "#fff",
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: "center",
  },
  submitDisabled: { opacity: 0.5 },
  submitText: { color: "#0d1120", fontSize: 16, fontWeight: "800" },
});
