import { Ionicons } from "@expo/vector-icons";
import { useContext } from "react";
import { Dimensions, Modal, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Button, Dialog, Portal } from "react-native-paper";
import { CartContext } from "../context/CartContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function SuccessModal() {
  const { showNotification, hideNotification, notificationMessage } =
    useContext(CartContext);

  const handleContinue = () => {
    hideNotification();
  };

  if (Platform.OS === "android") {
    return (
      <Portal>
        <Dialog
          visible={showNotification}
          onDismiss={handleContinue}
          dismissable
          dismissableBackButton
        >
          <Dialog.Icon icon="check-circle" />
          <Dialog.Title>Thank You!</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.androidSubtitle}>
              {notificationMessage || "Your purchase was successful. Enjoy your game!"}
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button mode="contained" onPress={handleContinue}>
              Continue
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    );
  }

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={showNotification}
      onRequestClose={handleContinue}
    >
      {/* Dark overlay */}
      <View style={styles.overlay}>
        {/* Centered modal card */}
        <View style={styles.modalContainer}>
          {/* Green checkmark circle */}
          <View style={styles.checkmarkContainer}>
            <Ionicons name="checkmark" size={56} color="#fff" />
          </View>

          {/* Thank You Title */}
          <Text style={styles.title}>Thank You!</Text>

          {/* Subtitle message */}
          <Text style={styles.subtitle}>
            {notificationMessage || "Your purchase was successful. Enjoy your game!"}
          </Text>

          {/* Continue button */}
          <Pressable style={styles.continueButton} onPress={handleContinue}>
            <Text style={styles.continueButtonText}>Continue</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  androidSubtitle: {
    color: "#cbd4f1",
    fontSize: 14,
    lineHeight: 20,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: SCREEN_WIDTH - 40,
    backgroundColor: "#1a1f2e",
    borderRadius: 24,
    paddingVertical: 32,
    paddingHorizontal: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  checkmarkContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#00d44b",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#f6f8ff",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: "500",
    color: "#7b8d9d",
    textAlign: "center",
    marginBottom: 28,
    lineHeight: 20,
  },
  continueButton: {
    width: "100%",
    backgroundColor: "#1D61E7",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  continueButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
