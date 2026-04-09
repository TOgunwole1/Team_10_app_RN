import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
    Platform,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import {
    Appbar,
    Button,
    Card,
    Chip,
    HelperText,
    TextInput as PaperTextInput,
    useTheme,
} from "react-native-paper";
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

const AndroidQuickAnswer = ({ item, onSelect }) => (
  <Card
    mode="outlined"
    style={styles.androidQuickAnswerCard}
    onPress={() => onSelect(item)}
  >
    <Card.Content>
      <Text style={styles.androidQuickAnswerLabel}>Suggested</Text>
      <Text style={styles.androidQuickAnswerTitle} numberOfLines={2}>
        {item.q}
      </Text>
      <Text style={styles.androidQuickAnswerBody} numberOfLines={2}>
        {item.a}
      </Text>
    </Card.Content>
  </Card>
);

const AndroidMessageBubble = ({ message }) => (
  <View
    style={[
      styles.androidBubble,
      message.role === "user"
        ? styles.androidUserBubble
        : styles.androidAssistantBubble,
    ]}
  >
    <Text
      style={
        message.role === "user"
          ? styles.androidUserText
          : styles.androidAssistantText
      }
    >
      {message.text}
    </Text>
  </View>
);

export default function AIHelperChat() {
  const router = useRouter();
  const theme = useTheme();
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I'm the AI helper. Ask about login, registration, purchase, listings, or moderation, and I'll reply using our training docs.",
    },
  ]);

  const knowledgeSummary = useMemo(() => {
    const roles = Object.entries(aiHelperKnowledge.roles)
      .map(([role, desc]) => `${role}: ${desc}`)
      .join(" | ");
    const flows = Object.values(aiHelperKnowledge.flows)
      .slice(0, 4)
      .join(" | ");
    return `Roles → ${roles}. Core flows → ${flows}. Source → IGM training docs.`;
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
    return match?.a || null;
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

    const localAnswer = findLocalAnswer(question);
    if (localAnswer) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: localAnswer },
      ]);
      return;
    }

    setIsSending(true);
    const answer = findLocalAnswer(question);
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        text:
          answer ||
          "I can answer from the built-in training docs. Try asking about login, registration, purchase, listing, or moderation.",
      },
    ]);
    setIsSending(false);
  };

  if (Platform.OS === "android") {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: theme.colors.background }]}
        edges={["top", "bottom"]}
      >
        <Appbar.Header
          elevated
          style={[
            styles.androidAppbar,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <Appbar.BackAction onPress={() => router.back()} />
          <Appbar.Content
            title="AI helper"
            subtitle="Instant answers from IGM knowledge"
            titleStyle={styles.androidAppbarTitle}
            subtitleStyle={styles.androidAppbarSubtitle}
          />
          <Appbar.Action icon="auto-awesome" onPress={() => {}} />
        </Appbar.Header>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.androidScrollContent}
        >
          <Card mode="elevated" style={styles.androidBannerCard}>
            <Card.Title
              title="What it knows"
              subtitle="Roles, flows, and support content"
              titleVariant="titleMedium"
              subtitleVariant="bodyMedium"
            />
            <Card.Content>
              <Text style={styles.androidBannerText}>
                Roles: customers, creators, admins. Flows: registration,
                login/reset, purchase, listing, moderation.
              </Text>
              <Text style={styles.androidBannerText}>{knowledgeSummary}</Text>
            </Card.Content>
            <Card.Actions>
              <Button
                mode="contained-tonal"
                onPress={() => handleQuick(aiHelperKnowledge.quickAnswers[0])}
              >
                Try a sample
              </Button>
            </Card.Actions>
          </Card>

          <View style={styles.androidChipRow}>
            {aiHelperKnowledge.quickAnswers.slice(0, 3).map((item) => (
              <Chip
                key={item.q}
                mode="outlined"
                onPress={() => handleQuick(item)}
              >
                {item.q}
              </Chip>
            ))}
          </View>

          <Text style={styles.androidSectionTitle}>Suggested questions</Text>
          <View style={styles.androidChipGrid}>
            {aiHelperKnowledge.quickAnswers.map((item) => (
              <AndroidQuickAnswer
                key={item.q}
                item={item}
                onSelect={handleQuick}
              />
            ))}
          </View>

          <Text style={styles.androidSectionTitle}>Chat</Text>
          <Card mode="outlined" style={styles.androidThreadCard}>
            <Card.Content>
              <View style={styles.androidThreadStack}>
                {messages.map((message, idx) => (
                  <AndroidMessageBubble
                    key={`${message.role}-${idx}`}
                    message={message}
                  />
                ))}
              </View>
            </Card.Content>
          </Card>

          <View style={styles.androidInputWrap}>
            <PaperTextInput
              mode="outlined"
              label="Ask something else"
              placeholder="Ask about login, purchase, listing, admin, or support..."
              value={input}
              onChangeText={setInput}
              onSubmitEditing={handleAsk}
              returnKeyType="send"
              right={
                <PaperTextInput.Icon
                  icon="send"
                  onPress={handleAsk}
                  disabled={isSending}
                  forceTextInputFocus={false}
                />
              }
            />
          </View>

          <HelperText type="info" visible>
            Powered by the IGM training docs. Answers are fully local and do not
            require an external AI key.
          </HelperText>
        </ScrollView>
      </SafeAreaView>
    );
  }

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
                Instant answers from IGM knowledge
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
              Powered by the IGM training docs. Answers are fully local and do
              not require an external AI key.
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
    backgroundColor: "transparent",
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
  androidAppbar: {
    elevation: 0,
  },
  androidAppbarTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  androidAppbarSubtitle: {
    fontSize: 12,
    fontWeight: "600",
  },
  androidScrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 28,
    gap: 14,
  },
  androidBannerCard: {
    marginBottom: 4,
  },
  androidBannerText: {
    color: "#c4c9d6",
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 8,
  },
  androidChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  androidSectionTitle: {
    color: "#f3f6ff",
    fontSize: 16,
    fontWeight: "800",
    marginTop: 2,
  },
  androidChipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  androidQuickAnswerCard: {
    width: "48%",
  },
  androidQuickAnswerLabel: {
    color: "#8fb9ff",
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  androidQuickAnswerTitle: {
    color: "#f6f8ff",
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 18,
    marginBottom: 6,
  },
  androidQuickAnswerBody: {
    color: "#c4c9d6",
    fontSize: 12,
    lineHeight: 17,
  },
  androidThreadCard: {
    marginTop: 2,
  },
  androidThreadStack: {
    gap: 10,
  },
  androidBubble: {
    maxWidth: "92%",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
  },
  androidUserBubble: {
    alignSelf: "flex-end",
    backgroundColor: "#1D61E7",
  },
  androidAssistantBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#1A2332",
  },
  androidUserText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  androidAssistantText: {
    color: "#E3E1EC",
    fontSize: 13,
    fontWeight: "700",
  },
  androidInputWrap: {
    marginTop: 2,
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
