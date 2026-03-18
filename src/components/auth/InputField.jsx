import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { memo } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

function InputField({
  autoCapitalize = "none",
  autoComplete,
  error,
  icon,
  keyboardType = "default",
  onBlur,
  onChangeText,
  onToggleSecure,
  placeholder,
  secureTextEntry = false,
  showSecureToggle = false,
  value,
}) {
  return (
    <View style={styles.wrap}>
      <BlurView intensity={36} tint="dark" style={styles.inputContainer}>
        {icon ? <Ionicons name={icon} size={18} color="#93a4c4" style={styles.leftIcon} /> : null}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onBlur={onBlur}
          placeholder={placeholder}
          placeholderTextColor="#7f8ba3"
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          secureTextEntry={secureTextEntry}
          style={styles.input}
          selectionColor="#7299ff"
        />
        {showSecureToggle ? (
          <Pressable onPress={onToggleSecure} style={styles.eyeButton}>
            <Ionicons
              name={secureTextEntry ? "eye-off-outline" : "eye-outline"}
              size={18}
              color="#9fb0d0"
            />
          </Pressable>
        ) : null}
      </BlurView>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  errorText: {
    color: "#ff8b9b",
    fontSize: 12,
    marginTop: 6,
    paddingLeft: 2,
  },
  eyeButton: {
    alignItems: "center",
    height: 32,
    justifyContent: "center",
    width: 32,
  },
  input: {
    color: "#f2f6ff",
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    height: "100%",
    paddingVertical: 0,
  },
  inputContainer: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderColor: "rgba(255,255,255,0.16)",
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: "row",
    height: 56,
    overflow: "hidden",
    paddingHorizontal: 14,
  },
  leftIcon: {
    marginRight: 10,
  },
  wrap: {
    marginBottom: 14,
  },
});

const MemoizedInputField = memo(InputField);
export default MemoizedInputField;
