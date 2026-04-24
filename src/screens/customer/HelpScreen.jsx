import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { memo, useMemo } from "react";
import {
    Alert,
  Platform,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { Appbar, Button, Card, useTheme } from "react-native-paper";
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
  const theme = useTheme();
  const { role = "Customer" } = useLocalSearchParams();
  const lastUpdated = useMemo(() => "March 31, 2026", []);

  const handleChatbotPress = () => {
    Alert.alert(
      "AI helper",
      "The AI chatbot is trained on IGM business system content. We'll wire up chat in the next step.",
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {Platform.OS === "android" ? (
        <Appbar.Header elevated style={[styles.androidAppbar, { backgroundColor: theme.colors.surface }]}>
          <Appbar.Content
            title="Help centre"
            subtitle="FAQs and customer service"
            titleStyle={styles.androidAppbarTitle}
            subtitleStyle={styles.androidAppbarSubtitle}
          />
          <Appbar.Action icon="auto-awesome" onPress={() => router.push("/help/chat")} />
        </Appbar.Header>
      ) : null}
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
          {Platform.OS !== "android" ? (
            <View style={styles.headerRow}>
              <View style={styles.headerTextCol}>
                <Text style={styles.title}>Help centre</Text>
                <Text style={styles.subtitle}>FAQs and customer service</Text>
              </View>
            </View>
          ) : null}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>FAQs</Text>
            {Platform.OS === "android" ? (
              <Card mode="elevated" style={styles.androidCard}>
                <Card.Content>
                  {faqItems.map((item) => (
                    <Card key={item.id} mode="outlined" style={styles.androidFaqCard}>
                      <Card.Content>
                        <View style={styles.faqHeader}>
                          <MaterialIcons name="help-outline" size={18} color="#dfe7ff" />
                          <Text style={styles.faqQuestion}>{item.question}</Text>
                        </View>
                        <Text style={styles.faqAnswer}>{item.answer}</Text>
                      </Card.Content>
                    </Card>
                  ))}
                </Card.Content>
              </Card>
            ) : (
              <View style={styles.sectionBody}>
                {faqItems.map((item) => (
                  <FAQItem key={item.id} item={item} />
                ))}
              </View>
            )}
          </View>

          <View style={styles.section}>
            {Platform.OS === "android" ? (
              <Card mode="elevated" style={styles.androidCard}>
                <Card.Title
                  title="AI helper chatbot"
                  subtitle="Trained on IGM business system content"
                  titleVariant="titleMedium"
                  subtitleVariant="bodyMedium"
                />
                <Card.Content>
                  <Text style={styles.chatDescription}>
                    Ask about listings, revenue policies, payouts, search, or
                    troubleshooting. Chat experience coming up next.
                  </Text>
                </Card.Content>
                <Card.Actions>
                  <Button mode="contained" icon="chat" onPress={() => router.push("/help/chat")}>
                    Open AI helper
                  </Button>
                </Card.Actions>
              </Card>
            ) : (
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
                  <Ionicons name="chatbubbles-outline" size={16} color="#fff" />
                  <Text style={styles.chatButtonText}>Open AI helper</Text>
                </Pressable>
              </View>
            )}
          </View>
        </ScrollView>
      </View>

      {/* Bottom Navigation - Fixed absolute positioning */}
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
  androidAppbar: {
    backgroundColor: "transparent",
  },
  androidAppbarTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  androidAppbarSubtitle: {
    fontSize: 12,
    fontWeight: "600",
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
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 6,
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
    color: "#fff",
    fontSize: 13,
    fontWeight: "800",
  },
  androidCard: {
    backgroundColor: "#11172b",
  },
  androidFaqCard: {
    marginBottom: 10,
    backgroundColor: "#0f162a",
  },
});
