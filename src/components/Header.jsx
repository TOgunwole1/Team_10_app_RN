import { Image } from "expo-image";
import { memo } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import { Appbar, useTheme } from "react-native-paper";
import { useCreatorProfile } from "../context/CreatorProfileContext";
import { uiImages } from "../data/mockData";
import Logo from "./Logo";

const toImageSource = (value) =>
  typeof value === "string" ? { uri: value } : value;

function Header({ onProfilePress }) {
  const theme = useTheme();
  const { profile } = useCreatorProfile();

  if (Platform.OS === "android") {
    return (
      <Appbar.Header
        elevated
        style={[
          styles.androidAppbar,
          { backgroundColor: theme.colors.surface },
        ]}
      >
        <Appbar.Content
          title="IGM"
          subtitle="Indie Game Marketplace"
          titleStyle={styles.androidTitle}
          subtitleStyle={styles.androidSubtitle}
        />
        {onProfilePress ? (
          <Appbar.Action icon="account-circle" onPress={onProfilePress} />
        ) : null}
      </Appbar.Header>
    );
  }

  return (
    <View style={styles.container}>
      <Logo size="medium" />
      <Pressable
        style={styles.profileWrap}
        onPress={onProfilePress}
        disabled={!onProfilePress}
        hitSlop={8}
      >
        <Image
          source={toImageSource(profile?.avatarUri || uiImages.profileAvatar)}
          style={styles.profileImage}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
        />
        <View style={styles.onlineDot} />
      </Pressable>
    </View>
  );
}
const MemoizedHeader = memo(Header);
export default MemoizedHeader;

const styles = StyleSheet.create({
  androidAppbar: {
    elevation: 0,
    justifyContent: "space-between",
  },
  androidBrandWrap: {
    flex: 1,
    paddingLeft: 8,
  },
  container: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  onlineDot: {
    backgroundColor: "#4de787",
    borderColor: "#0f1117",
    borderRadius: 6,
    borderWidth: 2,
    bottom: 0,
    height: 12,
    position: "absolute",
    right: 0,
    width: 12,
  },
  profileImage: {
    borderRadius: 22,
    height: 44,
    width: 44,
  },
  profileWrap: {
    position: "relative",
  },
});
