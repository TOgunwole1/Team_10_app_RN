import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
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

function getDisplayPrice(price) {
  if (price === "$0.00") return "DEMO";
  return price;
}

function GameCard({ game, onPress, variant = "grid", showCategory = true }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const { width } = useWindowDimensions();
  const isFeatured = useMemo(() => variant === "featured", [variant]);
  const accent = game.accent || ["#4f5edb", "#7c4dff"];

  const cardWidth = useMemo(
    () => (isFeatured ? 290 : (width - 52) / 2),
    [isFeatured, width],
  );

  const animateTo = useCallback(
    (scaleTo, opacityTo) => {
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
    },
    [opacityAnim, scaleAnim],
  );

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
        {
          opacity: opacityAnim,
          transform: [{ scale: scaleAnim }],
          width: cardWidth,
        },
      ]}
    >
      <View style={styles.accentBorder}>
        <LinearGradient
          colors={accent}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.accentGradient}
        >
          <View style={styles.cardBody}>
            <Image
              source={game.image}
              style={[
                styles.image,
                isFeatured ? styles.featuredImage : styles.gridImage,
              ]}
              contentFit="cover"
              cachePolicy="memory-disk"
              transition={250}
            />
            <LinearGradient
              colors={[
                "transparent",
                "rgba(11,12,18,0.4)",
                "rgba(11,12,18,0.9)",
              ]}
              style={styles.overlay}
            />
            <View style={styles.textWrap}>
              <View style={styles.badgeRow}>
                {showCategory ? (
                  <Text style={styles.badge}>{game.category}</Text>
                ) : null}
                <Text style={styles.rating}>{game.rating}★</Text>
              </View>
              <Text numberOfLines={1} style={styles.title}>
                {game.title}
              </Text>
              <View style={styles.metaRow}>
                <Text style={styles.price}>{getDisplayPrice(game.price)}</Text>
                <View style={styles.ctaPill}>
                  <Text style={styles.ctaText}>View</Text>
                </View>
              </View>
            </View>
          </View>
        </LinearGradient>
      </View>
    </AnimatedPressable>
  );
}
const MemoizedGameCard = memo(GameCard);
export default MemoizedGameCard;

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    marginBottom: 14,
    overflow: "hidden",
  },
  accentBorder: {
    borderRadius: 22,
    padding: 1,
  },
  accentGradient: {
    borderRadius: 20,
  },
  cardBody: {
    backgroundColor: "#0d1220",
    borderColor: "rgba(255,255,255,0.04)",
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
  },
  badge: {
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 10,
    color: "#dce6ff",
    fontSize: 11,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    marginBottom: 6,
  },
  featuredCard: {
    borderRadius: 24,
    marginRight: 14,
  },
  featuredImage: {
    height: 186,
  },
  gridCard: {
    borderRadius: 18,
  },
  gridImage: {
    height: 150,
  },
  image: {
    width: "100%",
  },
  metaRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  price: {
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "800",
  },
  rating: {
    color: "#f6d878",
    fontSize: 12,
    fontWeight: "800",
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
    fontWeight: "800",
    marginBottom: 6,
  },
  ctaPill: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderColor: "rgba(255,255,255,0.15)",
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  ctaText: {
    color: "#e9efff",
    fontSize: 12,
    fontWeight: "700",
  },
});
