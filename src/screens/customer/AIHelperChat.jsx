import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { aiHelperKnowledge } from "../../../assets/training_docs/ai_helper_knowledge";

const QuickAnswer = ({ item, onSelect }) => (
  <Pressable style={styles.qaCard} onPress={() => onSelect(item)}>
    <View style={styles.qaHeader}>
      <Ionicons name="chatbubble-ellipses-outline" size={16} color="#dfe7ff" />
      <Text style={styles.qaQuestion}>{item.q}</Text>
    </View>
    <Text style={styles.qaAnswer} numberOfLines={2}>
      {item.a}
    </Text>
  </Pressable>
);

export default function AIHelperChat() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I'm the AI helper. Ask about login, registration, purchase, listings, or moderation, and I'll reply using our training docs plus Gemini.",
    },
  ]);

  const knowledgeSummary = useMemo(() => {
    const roles = Object.entries(aiHelperKnowledge.roles)
      .map(([role, desc]) => `${role}: ${desc}`)
      .join(" | ");
    const flows = Object.values(aiHelperKnowledge.flows)
      .slice(0, 4)
      .join(" | ");
    return `Roles → ${roles}. Core flows → ${flows}. Source → IGM training docs + Gemini for general reasoning.`;
  }, []);

  const findLocalAnswer = (question) => {
    const query = question.toLowerCase();
    const match =
      aiHelperKnowledge.quickAnswers.find((qa) =>
        qa.q.toLowerCase().includes(query),
      ) ||
      aiHelperKnowledge.quickAnswers.find((qa) =>
        qa.a.toLowerCase().includes(query),
      );
    if (match) return match.a;
    return "I couldn't find an exact match in the training docs. Ask about login, registration, purchase, listing, or admin moderation.";
  };

  const getGeminiAnswer = async (question, history) => {
    const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("Missing Gemini API key (EXPO_PUBLIC_GEMINI_API_KEY)");
    }

    const historyText = history
      .map((m) => `${m.role.toUpperCase()}: ${m.text}`)
      .join("\n");

    const prompt = [
      "You are the IGM AI helper.",
      "Use the provided knowledge first, then general reasoning.",
      knowledgeSummary,
      "Recent conversation:",
      historyText,
      `User question: ${question}`,
      "Answer clearly and concisely.",
    ].join("\n");

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 256,
          },
        }),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "Gemini request failed");
    }

    const data = await response.json();
    const candidate = data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text)
      .join(" ");
    if (!candidate) {
      throw new Error("Empty Gemini response");
    }
    return candidate.trim();
  };

  const handleQuick = (item) => {
    setMessages((prev) => [
      ...prev,
      { role: "user", text: item.q },
      { role: "assistant", text: item.a },
    ]);
  };

  const handleAsk = async () => {
    const question = input.trim();
    if (!question || isSending) return;

    const nextMessages = [...messages, { role: "user", text: question }];
    setMessages(nextMessages);
    setInput("");
    setIsSending(true);

    try {
      const answer = await getGeminiAnswer(question, nextMessages);
      setMessages((prev) => [...prev, { role: "assistant", text: answer }]);
    } catch (error) {
      const fallback = findLocalAnswer(question);
      setMessages((prev) => [...prev, { role: "assistant", text: fallback }]);
    } finally {
      setIsSending(false);
    }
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
              <Text style={styles.title}>AI helper</Text>
              <Text style={styles.subtitle}>
                Instant answers from IGM knowledge + Gemini
              </Text>
            </View>
            <Ionicons name="sparkles" size={18} color="#8ad4a3" />
          </View>

          <View style={styles.banner}>
            <Text style={styles.bannerTitle}>What it knows</Text>
            <Text style={styles.bannerText}>
              Roles: customers, creators, admins. Flows: registration,
              login/reset, purchase, listing, moderation.
            </Text>
            <Text style={styles.bannerText}>{knowledgeSummary}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Suggested questions</Text>
            <View style={styles.qaGrid}>
              {aiHelperKnowledge.quickAnswers.map((item) => (
                <QuickAnswer key={item.q} item={item} onSelect={handleQuick} />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Chat</Text>
            <View style={styles.chatThread}>
              {messages.map((msg, idx) => (
                <View
                  key={`${msg.role}-${idx}`}
                  style={[
                    styles.bubble,
                    msg.role === "user"
                      ? styles.userBubble
                      : styles.assistantBubble,
                  ]}
                >
                  <Text
                    style={
                      msg.role === "user"
                        ? styles.userText
                        : styles.assistantText
                    }
                  >
                    {msg.text}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ask something else</Text>
            <View style={styles.inputRow}>
              <Ionicons name="chatbubbles-outline" size={18} color="#dfe7ff" />
              <TextInput
                style={styles.input}
                placeholder="Ask about login, purchase, listing, admin, or support..."
                placeholderTextColor="#7e8ca8"
                value={input}
                onChangeText={setInput}
                onSubmitEditing={handleAsk}
                returnKeyType="send"
              />
              <Pressable
                style={[
                  styles.sendButton,
                  isSending && styles.sendButtonDisabled,
                ]}
                onPress={handleAsk}
                disabled={isSending}
              >
                <Ionicons name="send" size={16} color="#0b1022" />
              </Pressable>
            </View>
            <Text style={styles.disclaimer}>
              Powered by Gemini with the IGM training docs for context. If
              Gemini is unavailable, answers fall back to the embedded knowledge
              base.
            </Text>
          </View>
        </ScrollView>
      </View>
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
    paddingBottom: 100,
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
  banner: {
    marginHorizontal: 18,
    marginTop: 10,
    backgroundColor: "#11172b",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    padding: 14,
    gap: 6,
  },
  bannerTitle: {
    color: "#f3f6ff",
    fontSize: 15,
    fontWeight: "800",
  },
  bannerText: {
    color: "#cbd4f1",
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "700",
  },
  section: {
    marginTop: 18,
    paddingHorizontal: 18,
    gap: 10,
  },
  sectionTitle: {
    color: "#f3f6ff",
    fontSize: 16,
    fontWeight: "800",
  },
  qaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  qaCard: {
    backgroundColor: "rgba(223,231,255,0.04)",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "rgba(223,231,255,0.08)",
    width: "48%",
    gap: 6,
  },
  qaHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  qaQuestion: {
    color: "#f6f8ff",
    fontSize: 13,
    fontWeight: "800",
  },
  qaAnswer: {
    color: "#cbd4f1",
    fontSize: 12,
    lineHeight: 17,
    fontWeight: "700",
  },
  chatThread: {
    backgroundColor: "#0f162a",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    padding: 12,
    gap: 10,
  },
  bubble: {
    maxWidth: "90%",
    padding: 12,
    borderRadius: 14,
  },
  userBubble: {
    alignSelf: "flex-end",
    backgroundColor: "#1D61E7",
  },
  assistantBubble: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(223,231,255,0.08)",
  },
  userText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "800",
  },
  assistantText: {
    color: "#f6f8ff",
    fontSize: 13,
    fontWeight: "700",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(223,231,255,0.06)",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "rgba(223,231,255,0.12)",
  },
  input: {
    flex: 1,
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "700",
  },
  sendButton: {
    backgroundColor: "#8ad4a3",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  disclaimer: {
    marginTop: 8,
    color: "#8a97af",
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "700",
  },
});
