import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { memo, useMemo } from "react";
import {
    Alert,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import BottomNav from "../../components/BottomNav";

const faqItems = [
  {
    id: "faq-1",
    question: "How do I list a new game?",
    answer:
      "Go to the creator hub, tap New listing, and complete the four-step flow (basics, media, pricing, review).",
  },
  {
    id: "faq-2",
    question: "Where can I track revenue and views?",
    answer:
      "Open the Analytics tab in the creator hub to see 30-day revenue, views, and refund signals.",
  },
  {
    id: "faq-3",
    question: "How do I get support?",
    answer:
      "Use the AI helper chatbot below for instant answers or contact the team via the in-app help form (coming soon).",
  },
];

const FAQItem = memo(function FAQItem({ item }) {
  return (
    <View style={styles.faqCard}>
      <View style={styles.faqHeader}>
        <MaterialIcons name="help-outline" size={18} color="#dfe7ff" />
        <Text style={styles.faqQuestion}>{item.question}</Text>
      </View>
      <Text style={styles.faqAnswer}>{item.answer}</Text>
    </View>
  );
});

export default function HelpScreen() {
  const router = useRouter();
  const { role } = useLocalSearchParams();
  const lastUpdated = useMemo(() => "March 31, 2026", []);

  const handleChatbotPress = () => {
    Alert.alert(
      "AI helper",
      "The AI chatbot is trained on IGM business system content. We'll wire up chat in the next step.",
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.backgroundLayer} pointerEvents="none">
        <LinearGradient
          colors={["#0b101f", "#0d1126"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
      </View>
      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.headerRow}>
            <Pressable style={styles.iconButton} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={18} color="#dfe7ff" />
            </Pressable>
            <View style={styles.headerTextCol}>
              <Text style={styles.title}>Help centre</Text>
              <Text style={styles.subtitle}>FAQs and customer service</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>FAQs</Text>
            <View style={styles.sectionBody}>
              {faqItems.map((item) => (
                <FAQItem key={item.id} item={item} />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <View style={[styles.sectionBody, styles.chatCard]}>
              <View style={styles.chatRow}>
                <Ionicons name="sparkles-outline" size={18} color="#8ad4a3" />
                <Text style={styles.chatTitle}>AI helper chatbot</Text>
              </View>
              <Text style={styles.chatDescription}>
                Trained on IGM business system content and backed by Gemini. Ask
                about listings, revenue policies, payouts, search, or
                troubleshooting. Chat experience coming up next.
              </Text>
              <Pressable
                style={styles.chatButton}
                onPress={() => router.push("/help/chat")}
              >
                <Ionicons
                  name="chatbubbles-outline"
                  size={16}
                  color="#0b1022"
                />
                <Text style={styles.chatButtonText}>Open AI helper</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </View>
      <BottomNav activeTab="help" role={role} />
    </SafeAreaView>
  );
}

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
  },
  scrollContent: {
    paddingBottom: 80,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 6,
  },
  iconButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    borderRadius: 12,
    backgroundColor: "rgba(223,231,255,0.08)",
  },
  headerTextCol: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: "#f6f8ff",
    fontSize: 20,
    fontWeight: "800",
  },
  subtitle: {
    color: "#cbd4f1",
    fontSize: 13,
    fontWeight: "700",
  },
  updatedText: {
    color: "#8a97af",
    fontSize: 11,
    fontWeight: "700",
  },
  section: {
    marginTop: 18,
    paddingHorizontal: 18,
  },
  sectionTitle: {
    color: "#f3f6ff",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 8,
  },
  sectionBody: {
    backgroundColor: "#11172b",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    padding: 14,
    gap: 12,
  },
  faqCard: {
    backgroundColor: "rgba(223,231,255,0.04)",
    borderRadius: 12,
    padding: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: "rgba(223,231,255,0.08)",
  },
  faqHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  faqQuestion: {
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "800",
  },
  faqAnswer: {
    color: "#cbd4f1",
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "700",
  },
  chatCard: {
    gap: 10,
  },
  chatRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  chatTitle: {
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "800",
  },
  chatDescription: {
    color: "#cbd4f1",
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "700",
  },
  chatButton: {
    marginTop: 4,
    alignSelf: "flex-start",
    backgroundColor: "#1D61E7",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  chatButtonText: {
    color: "#0b1022",
    fontSize: 13,
    fontWeight: "800",
  },
});
