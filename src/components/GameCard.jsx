import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { memo, useCallback, useMemo, useRef } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function GameCard({
  game,
  onPress,
  variant = "grid",
  showCategory = true,
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const { width } = useWindowDimensions();
  const isFeatured = useMemo(() => variant === "featured", [variant]);

  const cardWidth = useMemo(() => (isFeatured ? 290 : (width - 52) / 2), [isFeatured, width]);

  const animateTo = useCallback((scaleTo, opacityTo) => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        damping: 18,
        mass: 0.8,
        stiffness: 280,
        toValue: scaleTo,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        duration: 140,
        toValue: opacityTo,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacityAnim, scaleAnim]);

  const handlePressIn = useCallback(() => animateTo(0.98, 0.92), [animateTo]);
  const handlePressOut = useCallback(() => animateTo(1, 1), [animateTo]);

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.card,
        isFeatured ? styles.featuredCard : styles.gridCard,
        { opacity: opacityAnim, transform: [{ scale: scaleAnim }], width: cardWidth },
      ]}
    >
      <Image
        source={game.image}
        style={[styles.image, isFeatured ? styles.featuredImage : styles.gridImage]}
        contentFit="cover"
        cachePolicy="memory-disk"
        transition={250}
      />
      <LinearGradient
        colors={["transparent", "rgba(15,17,23,0.7)", "rgba(15,17,23,0.96)"]}
        style={styles.overlay}
      />
      <View style={styles.textWrap}>
        {showCategory ? <Text style={styles.category}>{game.category}</Text> : null}
        <Text numberOfLines={1} style={styles.title}>
          {game.title}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.meta}>{game.price}</Text>
          <Text style={styles.meta}>{"  "}{"\u2605"} {game.rating}</Text>
        </View>
      </View>
    </AnimatedPressable>
  );
}
const MemoizedGameCard = memo(GameCard);
export default MemoizedGameCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#171b25",
    borderRadius: 20,
    marginBottom: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.36,
    shadowRadius: 16,
  },
  category: {
    color: "#8ea0be",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 2,
  },
  featuredCard: {
    borderRadius: 24,
    marginRight: 14,
  },
  featuredImage: {
    height: 176,
  },
  gridCard: {
    borderRadius: 18,
  },
  gridImage: {
    height: 140,
  },
  image: {
    width: "100%",
  },
  meta: {
    color: "#d4dcf0",
    fontSize: 12,
    fontWeight: "600",
  },
  metaRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  textWrap: {
    bottom: 0,
    left: 0,
    padding: 12,
    position: "absolute",
    right: 0,
  },
  title: {
    color: "#f3f6ff",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
});
