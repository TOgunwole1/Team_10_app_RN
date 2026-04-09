import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { memo, useRef } from "react";
import {
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import {
    HelperText,
    TextInput as PaperTextInput,
    useTheme,
} from "react-native-paper";
import { getAndroidIconName } from "../../utils/iconMapping";

function InputField({
  autoCapitalize = "none",
  autoComplete,
  helperText,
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
  const inputRef = useRef(null);
  const theme = useTheme();

  const handlePress = () => {
    inputRef.current?.focus();
  };

  if (Platform.OS === "android") {
    const androidIconName = getAndroidIconName(icon);

    return (
      <View style={styles.wrap}>
        <PaperTextInput
          ref={inputRef}
          mode="outlined"
          label={placeholder}
          value={value}
          onChangeText={onChangeText}
          onBlur={onBlur}
          placeholder={placeholder}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          showSoftInputOnFocus
          secureTextEntry={secureTextEntry}
          textColor={theme.colors.onSurface}
          outlineColor={theme.colors.outline}
          activeOutlineColor={theme.colors.primary}
          error={Boolean(error)}
          left={
            androidIconName ? (
              <PaperTextInput.Icon
                icon={() => (
                  <MaterialIcons
                    name={androidIconName}
                    size={18}
                    color={theme.colors.onSurfaceVariant}
                  />
                )}
              />
            ) : null
          }
          right={
            showSecureToggle ? (
              <PaperTextInput.Icon
                icon={() => (
                  <MaterialIcons
                    name={secureTextEntry ? "visibility-off" : "visibility"}
                    size={18}
                    color={theme.colors.onSurfaceVariant}
                  />
                )}
                onPress={onToggleSecure}
                forceTextInputFocus={false}
              />
            ) : null
          }
        />
        <HelperText
          type={error ? "error" : "info"}
          visible={Boolean(error || helperText)}
        >
          {error || helperText || ""}
        </HelperText>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <Pressable onPress={handlePress} style={styles.inputContainer}>
        <BlurView
          intensity={36}
          tint="dark"
          style={styles.blurOverlay}
          pointerEvents="none"
        />
        {icon ? (
          <View style={styles.leftIconRail}>
            <Ionicons name={icon} size={18} color="#93a4c4" />
          </View>
        ) : null}
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          onBlur={onBlur}
          placeholder={placeholder}
          placeholderTextColor="#7f8ba3"
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          showSoftInputOnFocus={true}
          secureTextEntry={secureTextEntry}
          style={[styles.input, icon ? styles.inputWithIcon : null]}
          selectionColor="#7299ff"
          editable={true}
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
      </Pressable>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  blurOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 18,
    zIndex: 0,
    pointerEvents: "none",
  },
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
    zIndex: 2,
  },
  input: {
    color: "#f2f6ff",
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    height: "100%",
    paddingVertical: 0,
    paddingHorizontal: 14,
    zIndex: 1,
  },
  inputWithIcon: {
    paddingLeft: 8,
  },
  inputContainer: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderColor: "rgba(255,255,255,0.16)",
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "center",
    height: 56,
    overflow: "hidden",
  },
  leftIconRail: {
    alignItems: "center",
    justifyContent: "center",
    height: 56,
    width: 40,
    zIndex: 2,
  },
  wrap: {
    marginBottom: 14,
  },
});

const MemoizedInputField = memo(InputField);
export default MemoizedInputField;
