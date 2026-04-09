const ANDROID_ICON_MAP = {
  "arrow-back": "arrow-back",
  "briefcase-outline": "work-outline",
  "camera-outline": "camera-alt",
  "card-outline": "credit-card",
  "chatbubble-ellipses-outline": "chat-bubble-outline",
  "chatbubbles-outline": "chat-bubble-outline",
  "checkmark-circle": "check-circle",
  checkmark: "check",
  close: "close",
  "chevron-down": "keyboard-arrow-down",
  "chevron-forward": "chevron-right",
  "chevron-up": "keyboard-arrow-up",
  "eye-off-outline": "visibility-off",
  "eye-outline": "visibility",
  "help-circle-outline": "help-outline",
  "images-outline": "photo-library",
  "information-circle-outline": "info-outline",
  "lock-closed-outline": "lock-outline",
  "mail-outline": "mail-outline",
  "notifications-outline": "notifications-none",
  "person-circle-outline": "person-outline",
  "person-outline": "person-outline",
  send: "send",
  sparkles: "auto-awesome",
  "sparkles-outline": "auto-awesome",
  "shield-checkmark-outline": "verified-user",
  "shopping-bag": "shopping-bag",
  "shopping-bag-outline": "shopping-bag",
};

export function getAndroidIconName(iconName, fallback = "help-outline") {
  if (!iconName) {
    return fallback;
  }

  return ANDROID_ICON_MAP[iconName] || iconName || fallback;
}
