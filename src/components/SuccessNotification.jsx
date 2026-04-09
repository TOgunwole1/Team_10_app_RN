import { Ionicons } from "@expo/vector-icons";
import { useEffect } from "react";
import { Animated, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Snackbar } from "react-native-paper";

export default function SuccessNotification({
  visible = false,
  onDismiss = () => {},
  message = "Order placed successfully!",
}) {
  const slideAnim = new Animated.Value(-100);

  useEffect(() => {
    if (visible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();

      // Auto dismiss after 4 seconds
      const timeout = setTimeout(() => {
        handleDismiss();
      }, 4000);

      return () => clearTimeout(timeout);
    }
  }, [visible]);

  const handleDismiss = () => {
    Animated.timing(slideAnim, {
      toValue: -100,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      onDismiss();
    });
  };

  if (Platform.OS === "android") {
    return (
      <Snackbar
        visible={visible}
        onDismiss={handleDismiss}
        duration={4000}
        action={{ label: "Dismiss", onPress: handleDismiss }}
        style={styles.androidSnackbar}
      >
        Thank You! {message}
      </Snackbar>
    );
  }

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <Pressable style={styles.notification} onPress={handleDismiss}>
        <View style={styles.contentContainer}>
          <View style={styles.iconContainer}>
            <Ionicons name="checkmark-circle" size={24} color="#fff" />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.title}>Thank You!</Text>
            <Text style={styles.message}>{message}</Text>
          </View>
        </View>
        <Pressable style={styles.closeButton} onPress={handleDismiss}>
          <Ionicons name="close" size={20} color="#f6f8ff" />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  androidSnackbar: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  notification: {
    backgroundColor: "#1D61E7",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  contentContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 2,
  },
  message: {
    fontSize: 13,
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.9)",
  },
  closeButton: {
    padding: 8,
    marginLeft: 12,
  },
});
