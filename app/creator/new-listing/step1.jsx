import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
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
import StepHeader from "../../../src/components/newListing/StepHeader";
import { commonStyles } from "../../../src/screens/creator/newListingStyles";

function NewListingStep1() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [tagline, setTagline] = useState("");
  const [genre, setGenre] = useState("");
  const [platforms, setPlatforms] = useState("");
  const [description, setDescription] = useState("");
  const stepNumber = useMemo(() => 1, []);

  function handleNext() {
    if (!title.trim()) {
      Alert.alert("Required", "Please enter a title before continuing.");
      return;
    }
    router.push({
      pathname: "/creator/new-listing/step2",
      params: { title, tagline, genre, platforms, description },
    });
  }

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
              <Ionicons name="time-outline" size={14} color="#dfe7ff" />
              <Text style={commonStyles.rangeText}>Draft autosaves</Text>
            </View>
          </View>

          <StepHeader activeStep={stepNumber} />

          <View style={commonStyles.card}>
            <View style={commonStyles.cardHeader}>
              <View>
                <Text style={commonStyles.title}>Listing basics</Text>
                <Text style={commonStyles.subtitle}>
                  Give shoppers a quick snapshot of your game.
                </Text>
              </View>
              <View style={commonStyles.pill}>
                <MaterialIcons name="description" size={14} color="#dfe7ff" />
                <Text style={commonStyles.pillText}>Required</Text>
              </View>
            </View>

            <View>
              <Text style={commonStyles.label}>Title</Text>
              <TextInput
                style={commonStyles.input}
                placeholder="Neon Valley Nights"
                placeholderTextColor="#9eb1d6"
                value={title}
                onChangeText={setTitle}
              />
            </View>

            <View>
              <Text style={commonStyles.label}>Tagline</Text>
              <TextInput
                style={commonStyles.input}
                placeholder="Co-op sci-fi roguelite with synthwave vibes"
                placeholderTextColor="#9eb1d6"
                value={tagline}
                onChangeText={setTagline}
              />
            </View>

            <View style={styles.rowGap}>
              <View style={{ flex: 1 }}>
                <Text style={commonStyles.label}>Genre</Text>
                <TextInput
                  style={commonStyles.input}
                  placeholder="Action / Roguelite"
                  placeholderTextColor="#9eb1d6"
                  value={genre}
                  onChangeText={setGenre}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={commonStyles.label}>Platforms</Text>
                <TextInput
                  style={commonStyles.input}
                  placeholder="PC, Steam Deck"
                  placeholderTextColor="#9eb1d6"
                  value={platforms}
                  onChangeText={setPlatforms}
                />
              </View>
            </View>

            <View>
              <Text style={commonStyles.label}>Short description</Text>
              <TextInput
                style={[commonStyles.input, styles.multiline]}
                multiline
                numberOfLines={4}
                placeholder="Drop a concise, compelling pitch for players."
                placeholderTextColor="#9eb1d6"
                value={description}
                onChangeText={setDescription}
                textAlignVertical="top"
              />
            </View>
          </View>
        </ScrollView>

        <View style={commonStyles.footerActions}>
          <Pressable
            style={[commonStyles.primaryButton, { width: "100%" }]}
            onPress={handleNext}
          >
            <Text style={commonStyles.primaryButtonText}>Next: Media</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  rowGap: {
    flexDirection: "row",
    gap: 12,
  },
  multiline: {
    minHeight: 110,
  },
});

export default NewListingStep1;
