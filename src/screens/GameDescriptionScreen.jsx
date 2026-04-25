import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";

import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { memo, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Animated,
    FlatList,
    Linking,
    Platform,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import FavoriteIcon from "../components/FavoriteIcon";
import { CartContext } from "../context/CartContext";
import { allGames, featuredGames, getLocalImagePath } from "../data/mockData";
import { api } from "../utils/api";

function getDisplayPrice(price) {
  if (price === "$0.00") return "DEMO";
  return price;
}

// Pre-built lookup map avoids re-scanning arrays every render
const allGamesList = [...featuredGames, ...allGames];
const gameMap = new Map(allGamesList.map((g) => [g.id, g]));

const DEFAULT_DETAILS = {
  description:
    "Immerse yourself in an unforgettable adventure. This indie masterpiece combines stunning visuals with compelling storytelling. Experience a world filled with mystery, danger, and wonder.",
  longDescription:
    "A critically acclaimed indie game that pushes the boundaries of what's possible in game design. With over 50 hours of gameplay, challenging puzzles, and a branching narrative with multiple endings, this game offers incredible replay value.",
  platform: "Windows, macOS, Linux",
  releaseDate: "March 15, 2024",
  developer: "Indie Studio Games",
  publisher: "Independent",
  features: [
    "50+ hours of gameplay",
    "Multiple endings",
    "Challenging puzzles",
    "Stunning visuals",
    "Original soundtrack",
    "Multiplayer modes",
  ],
  reviews: [
    {
      id: "review-1",
      author: "GameMaster_92",
      date: "15 March 2024",
      rating: 5,
      text: "Absolutely exceptional! One of the best indie games I've ever played.",
    },
    {
      id: "review-2",
      author: "CasualGamer",
      date: "12 March 2024",
      rating: 4,
      text: "Really enjoyed it, took me 40+ hours to complete. Highly recommend!",
    },
    {
      id: "review-3",
      author: "PixelArtLover",
      date: "10 March 2024",
      rating: 5,
      text: "The art direction is phenomenal. A true gem in the indie scene.",
    },
  ],
};

function getGameDetails(gameId) {
  const game = gameMap.get(gameId);
  if (!game) return null;

  return {
    ...DEFAULT_DETAILS,
    ...game,
    screenshots: [
      game.image,
      getLocalImagePath(game.id, "screenshot1") || game.image,
      getLocalImagePath(game.id, "screenshot2") || game.image,
      getLocalImagePath(game.id, "screenshot3") || game.image,
    ],
  };
}

function ReviewCard({ review }) {
  return (
    <View style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <View>
          <Text style={styles.reviewAuthor}>{review.author}</Text>
          <Text style={styles.reviewDate}>{review.date}</Text>
        </View>
        <View style={styles.ratingBadge}>
          <Text style={styles.ratingText}>{review.rating}★</Text>
        </View>
      </View>
      <Text style={styles.reviewText}>{review.text}</Text>
    </View>
  );
}

function ScreenshotThumbnail({ image, onPress }) {
  return (
    <Pressable onPress={onPress} style={styles.screenshotThumbnail}>
      <Image
        source={image}
        style={styles.screenshotImage}
        contentFit="cover"
        cachePolicy="memory-disk"
      />
    </Pressable>
  );
}

function GameDescriptionScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const { addToCart } = useContext(CartContext);

  const gameId = Array.isArray(params.gameId)
    ? params.gameId[0]
    : params.gameId;
  const role = Array.isArray(params.role) ? params.role[0] : params.role;
  const normalizedRole = String(role || "").toLowerCase();
  const game = useMemo(() => getGameDetails(gameId), [gameId]);
  const [selectedScreenshot, setSelectedScreenshot] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [gameStatus, setGameStatus] = useState("pending"); // "pending" | "published" | "archived" | "draft"
  const [apiGame, setApiGame] = useState(null);
  const [apiLoading, setApiLoading] = useState(!!gameId);
  const [isModerating, setIsModerating] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Merge: API data takes precedence over mock data where available.
  const resolvedGame = useMemo(() => {
    if (!apiGame) return game;
    if (!game) {
      // API-only game (no mock data match) — merge with defaults so the UI has all required fields.
      return {
        ...DEFAULT_DETAILS,
        ...apiGame,
        id: apiGame.id,
        title: apiGame.title ?? "Untitled",
        price: apiGame.price != null ? `$${Number(apiGame.price).toFixed(2)}` : "$0.00",
        image: apiGame.coverImageUrl ? { uri: apiGame.coverImageUrl } : null,
        screenshots: apiGame.coverImageUrl
          ? [{ uri: apiGame.coverImageUrl }]
          : [],
      };
    }
    return {
      ...game,
      title: apiGame.title ?? game.title,
      description: apiGame.description ?? game.description,
      genre: apiGame.genre ?? game.genre,
      price: apiGame.price != null ? `$${Number(apiGame.price).toFixed(2)}` : game.price,
      coverImageUrl: apiGame.coverImageUrl ?? null,
      status: apiGame.status ?? game.status,
      creator: apiGame.creator ?? null,
      trailers: apiGame.trailers ?? [],
    };
  }, [game, apiGame]);

  // Fetch real game data from backend on mount when we have an id.
  useEffect(() => {
    if (!gameId) return;
    let cancelled = false;
    setApiLoading(true);
    api
      .get(`/api/games/${gameId}`)
      .then((resp) => {
        if (cancelled) return;
        // API returns { game: {...} } — unwrap it
        const data = resp?.game ?? resp;
        setApiGame(data);
        if (data.status) {
          if (data.status === "published") {
            setGameStatus("approved");
          } else if (data.status === "archived") {
            setGameStatus("rejected");
          } else {
            setGameStatus("pending");
          }
        }
      })
      .catch(() => {
        // Silently fall back to mock data — no network disruption shown to user.
      })
      .finally(() => {
        if (!cancelled) setApiLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [gameId]);

  // Fade in when game data is ready
  useEffect(() => {
    if (resolvedGame && !apiLoading) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [resolvedGame, apiLoading, fadeAnim]);

  useEffect(() => {
    if (!actionMessage) return;
    const timer = setTimeout(() => {
      setActionMessage("");
    }, 2200);
    return () => clearTimeout(timer);
  }, [actionMessage]);

  const handleAddToCart = useCallback(() => {
    if (resolvedGame) {
      addToCart({
        id: resolvedGame.id,
        title: resolvedGame.title,
        price: parseFloat(String(resolvedGame.price).replace("$", "")),
        image: resolvedGame.coverImageUrl || resolvedGame.image,
        platform: resolvedGame.platform,
      });
      setActionMessage(`${resolvedGame.title} added to cart.`);
    }
  }, [resolvedGame, addToCart]);

  const handleTryIt = useCallback(() => {
    if (!resolvedGame) return;

    addToCart({
      id: `${resolvedGame.id}-demo`,
      title: `${resolvedGame.title} (Demo - Short Version)`,
      price: 0,
      image: resolvedGame.coverImageUrl || resolvedGame.image,
      platform: "Demo",
      discountPercent: 0,
    });

    setActionMessage(`DEMO added: ${resolvedGame.title} short version.`);
  }, [resolvedGame, addToCart]);

  const handleToggleFavorite = useCallback(() => {
    setIsFavorite((prev) => !prev);
  }, []);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleOpenTrailer = useCallback(async () => {
    // Prefer the first trailer from the API, fall back to the mock trailerUrl.
    const trailerUrl =
      resolvedGame?.trailers?.[0]?.url ?? resolvedGame?.trailerUrl;
    if (!trailerUrl) return;

    const supported = await Linking.canOpenURL(trailerUrl);
    if (supported) {
      await Linking.openURL(trailerUrl);
    }
  }, [resolvedGame]);

  const handleToggleReviews = useCallback(() => {
    setShowAllReviews((prev) => !prev);
  }, []);

  const handleApprove = useCallback(() => {
    Alert.alert(
      "Approve Game",
      `Approve "${resolvedGame?.title}" for the marketplace?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Approve",
          style: "default",
          onPress: async () => {
            if (!gameId) {
              setGameStatus("approved");
              return;
            }
            setIsModerating(true);
            try {
              await api.put(`/api/games/${gameId}`, { status: "published" });
              setGameStatus("approved");
            } catch (err) {
              Alert.alert(
                "Approval Failed",
                err?.message || "Could not approve the game. Please try again.",
              );
            } finally {
              setIsModerating(false);
            }
          },
        },
      ],
    );
  }, [resolvedGame, gameId]);

  const handleReject = useCallback(() => {
    Alert.alert(
      "Reject Game",
      `Reject "${resolvedGame?.title}" and remove it from review?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reject",
          style: "destructive",
          onPress: async () => {
            if (!gameId) {
              setGameStatus("rejected");
              return;
            }
            setIsModerating(true);
            try {
              await api.put(`/api/games/${gameId}`, { status: "archived" });
              setGameStatus("rejected");
            } catch (err) {
              Alert.alert(
                "Rejection Failed",
                err?.message || "Could not reject the game. Please try again.",
              );
            } finally {
              setIsModerating(false);
            }
          },
        },
      ],
    );
  }, [resolvedGame, gameId]);

  if (!resolvedGame || apiLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          {apiLoading ? (
            <ActivityIndicator size="large" color="#1d61e7" />
          ) : (
            <>
              <Text style={styles.errorText}>Game not found</Text>
              <Pressable style={styles.backButton} onPress={handleBack}>
                <Ionicons name="arrow-back" size={24} color="#f6f7fb" />
              </Pressable>
            </>
          )}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          {/* Only show favorite icon; back button handled globally */}
          <View style={{ flex: 1, flexDirection: "row", justifyContent: "flex-end" }}>
            <Pressable onPress={handleToggleFavorite} hitSlop={8}>
              <FavoriteIcon
                filled={isFavorite}
                size={28}
                color={isFavorite ? "#ff6b6b" : "#f6f7fb"}
              />
            </Pressable>
          </View>
        </View>

        {/* Hero Image with Gradient Overlay */}
        <View style={styles.heroContainer}>
          <Image
            source={resolvedGame.coverImageUrl || resolvedGame.image}
            style={styles.heroImage}
            contentFit="cover"
            cachePolicy="memory-disk"
          />
          <LinearGradient
            colors={[
              "transparent",
              "rgba(13,17,32,0.6)",
              "rgba(13,17,32,0.95)",
            ]}
            style={styles.heroGradient}
          />
          <Text
            style={[
              styles.priceText,
              {
                position: "absolute",
                top: 16,
                right: 16,
                backgroundColor: "transparent",
                paddingHorizontal: 0,
                paddingVertical: 0,
              },
            ]}
          >
            {getDisplayPrice(resolvedGame.price)}
          </Text>
        </View>

        {/* Title & Rating */}
        <View style={styles.titleSection}>
          <View>
            <Text style={styles.gameTitle}>{resolvedGame.title}</Text>
            <Text style={styles.gameCategory}>
              {resolvedGame.genre ?? resolvedGame.category}
            </Text>
          </View>
          <View style={styles.ratingBox}>
            <Ionicons name="star" size={18} color="#ffc107" />
            <Text style={styles.ratingValue}>{resolvedGame.rating}</Text>
          </View>
        </View>

        {/* Description */}
        <View style={styles.descriptionSection}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.description}>{resolvedGame.description}</Text>
          <Text style={styles.longDescription}>{resolvedGame.longDescription}</Text>
        </View>

        {/* Quick Info */}
        <View style={styles.infoGrid}>
          <View style={styles.infoCard}>
            <Ionicons name="laptop" size={20} color="#1d61e7" />
            <Text style={styles.infoLabel}>Platform</Text>
            <Text style={styles.infoValue}>{resolvedGame.platform}</Text>
          </View>
          <View style={styles.infoCard}>
            <Ionicons name="calendar" size={20} color="#1d61e7" />
            <Text style={styles.infoLabel}>Release</Text>
            <Text style={styles.infoValue}>{resolvedGame.releaseDate}</Text>
          </View>
          <View style={styles.infoCard}>
            <Ionicons name="person" size={20} color="#1d61e7" />
            <Text style={styles.infoLabel}>Developer</Text>
            <Text style={styles.infoValue}>
              {resolvedGame.creator?.username ?? resolvedGame.developer}
            </Text>
          </View>
        </View>

        {/* Screenshots */}
        <View style={styles.screenshotsSection}>
          <Text style={styles.sectionTitle}>Screenshots</Text>
          <Image
            source={resolvedGame.screenshots[selectedScreenshot]}
            style={styles.screenshotMain}
            contentFit="cover"
            cachePolicy="memory-disk"
          />
          <FlatList
            data={resolvedGame.screenshots}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.screenshotsList}
            keyExtractor={(_, index) => `screenshot-${index}`}
            renderItem={({ item, index }) => (
              <ScreenshotThumbnail
                image={item}
                onPress={() => setSelectedScreenshot(index)}
              />
            )}
            scrollEnabled={true}
          />
        </View>

        {/* Reviews */}
        <View style={styles.reviewsSection}>
          <View style={styles.reviewsHeader}>
            <Text style={styles.sectionTitle}>Player Reviews</Text>
            <Pressable onPress={handleToggleReviews} hitSlop={8}>
              <Text style={styles.seeAllLink}>
                {showAllReviews ? "Show less" : "See all"}
              </Text>
            </Pressable>
          </View>
          {(showAllReviews ? resolvedGame.reviews : resolvedGame.reviews.slice(0, 2)).map(
            (review) => (
              <ReviewCard key={review.id} review={review} />
            ),
          )}
        </View>

        {/* Add to Cart Button - Only for customers */}
        {normalizedRole !== "creator" && (
          <>
            <View style={styles.actionButtonsRow}>
              <Pressable
                style={[
                  styles.addToCartButton,
                  {
                    justifyContent: "center",
                    alignItems: "center",
                    paddingVertical: 14,
                  },
                ]}
                onPress={handleAddToCart}
                android_ripple={{ color: "rgba(255, 255, 255, 0.1)" }}
              >
                {Platform.OS === "ios" ? (
                  <Image
                    source={require("../../assets/images/plus-ios.svg")}
                    style={{ width: 28, height: 28 }}
                  />
                ) : (
                  <MaterialCommunityIcons name="plus" size={28} color="#fff" />
                )}
              </Pressable>

              <Pressable
                style={styles.tryButton}
                onPress={handleTryIt}
                android_ripple={{ color: "rgba(255, 255, 255, 0.08)" }}
              >
                <Text style={styles.tryButtonText}>Try it!</Text>
              </Pressable>

              <Pressable
                style={styles.tryButton}
                onPress={handleOpenTrailer}
                android_ripple={{ color: "rgba(255, 255, 255, 0.08)" }}
              >
                <Ionicons name="logo-youtube" size={20} color="#f6f7fb" />
                <Text style={styles.tryButtonText}>Trailer</Text>
              </Pressable>
            </View>
            {!!actionMessage && (
              <Text style={styles.actionMessageText}>{actionMessage}</Text>
            )}

            {normalizedRole === "admin" && (
              <View>
                {gameStatus !== "pending" ? (
                  <View style={styles.moderationStatusRow}>
                    <Ionicons
                      name={gameStatus === "approved" ? "checkmark-circle" : "close-circle"}
                      size={18}
                      color={gameStatus === "approved" ? "#72f1bc" : "#ff8fa3"}
                    />
                    <Text
                      style={[
                        styles.moderationStatusText,
                        gameStatus === "approved"
                          ? styles.moderationStatusApproved
                          : styles.moderationStatusRejected,
                      ]}
                    >
                      {gameStatus === "approved" ? "Approved" : "Rejected"}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.moderationButtonsRow}>
                    <Pressable
                      style={[
                        styles.moderationRejectButton,
                        isModerating && { opacity: 0.5 },
                      ]}
                      onPress={handleReject}
                      disabled={isModerating}
                    >
                      <Ionicons name="close" size={16} color="#ffd2d8" />
                      <Text style={styles.moderationRejectText}>
                        {isModerating ? "Working..." : "Reject"}
                      </Text>
                    </Pressable>

                    <Pressable
                      style={[
                        styles.moderationApproveButton,
                        isModerating && { opacity: 0.5 },
                      ]}
                      onPress={handleApprove}
                      disabled={isModerating}
                    >
                      <Ionicons name="checkmark" size={16} color="#d4ffe7" />
                      <Text style={styles.moderationApproveText}>
                        {isModerating ? "Working..." : "Approve"}
                      </Text>
                    </Pressable>
                  </View>
                )}
              </View>
            )}

            <View style={{ height: 100 }} />
          </>
        )}
        {normalizedRole === "creator" && <View style={{ height: 100 }} />}
      </ScrollView>
      </Animated.View>
    </SafeAreaView>
  );
}

export default memo(GameDescriptionScreen);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0d1120",
  },
  scrollContent: {
    paddingBottom: 20,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    color: "#f6f7fb",
    fontSize: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginTop: 8,
  },
  headerTitle: {
    color: "#f6f7fb",
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
    marginHorizontal: 12,
  },
  heroContainer: {
    position: "relative",
    height: 280,
    marginBottom: 20,
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
  },
  heroGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  priceTag: {
    position: "absolute",
    top: 16,
    right: 16,
    backgroundColor: "rgba(29, 97, 231, 0.95)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  priceText: {
    color: "#f6f7fb",
    fontWeight: "700",
    fontSize: 18,
  },
  titleSection: {
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
    gap: 12,
  },
  gameTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#f6f7fb",
    marginBottom: 4,
  },
  gameCategory: {
    fontSize: 14,
    color: "#94a3c4",
    fontWeight: "500",
  },
  ratingBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 199, 0, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  ratingValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#ffc700",
  },
  descriptionSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  description: {
    fontSize: 14,
    color: "#d9e3ff",
    lineHeight: 20,
    marginBottom: 8,
  },
  longDescription: {
    fontSize: 13,
    color: "#94a3c4",
    lineHeight: 19,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#f6f7fb",
    marginBottom: 16,
  },
  infoGrid: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 24,
  },
  infoCard: {
    flex: 1,
    backgroundColor: "rgba(29, 97, 231, 0.1)",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  infoLabel: {
    fontSize: 11,
    color: "#94a3c4",
    marginTop: 8,
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 12,
    color: "#f6f7fb",
    marginTop: 4,
    fontWeight: "600",
    textAlign: "center",
  },
  screenshotsSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  screenshotMain: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    marginBottom: 12,
    overflow: "hidden",
  },
  screenshotsList: {
    gap: 10,
    paddingBottom: 4,
  },
  screenshotThumbnail: {
    width: 100,
    height: 100,
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "rgba(29, 97, 231, 0.3)",
  },
  screenshotImage: {
    width: "100%",
    height: "100%",
  },
  reviewsSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  reviewsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  seeAllLink: {
    fontSize: 14,
    color: "#1d61e7",
    fontWeight: "600",
  },
  reviewCard: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
  },
  reviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  reviewAuthor: {
    fontSize: 14,
    fontWeight: "600",
    color: "#f6f7fb",
  },
  reviewDate: {
    fontSize: 12,
    color: "#718099",
    marginTop: 2,
  },
  ratingBadge: {
    backgroundColor: "rgba(255, 199, 0, 0.15)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#ffc700",
  },
  reviewText: {
    fontSize: 13,
    color: "#d9e3ff",
    lineHeight: 19,
  },
  addToCartButton: {
    flex: 1,
    marginBottom: 40,
    borderRadius: 12,
    overflow: "hidden",
  },
  actionButtonsRow: {
    flexDirection: "row",
    gap: 10,
    marginHorizontal: 20,
    alignItems: "stretch",
  },
  addToCartGradient: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  addToCartText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#f6f7fb",
  },
  tryButton: {
    minWidth: 118,
    marginBottom: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.22)",
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  tryButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#f6f7fb",
  },
  actionMessageText: {
    marginHorizontal: 20,
    marginTop: -28,
    marginBottom: 14,
    color: "#b7c8ee",
    fontSize: 12,
    fontWeight: "600",
  },
  moderationButtonsRow: {
    flexDirection: "row",
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 16,
  },
  moderationRejectButton: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 7,
    backgroundColor: "rgba(181,49,79,0.22)",
    borderWidth: 1,
    borderColor: "rgba(181,49,79,0.42)",
  },
  moderationRejectText: {
    color: "#ffd2d8",
    fontWeight: "800",
  },
  moderationApproveButton: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 7,
    backgroundColor: "rgba(30,180,114,0.24)",
    borderWidth: 1,
    borderColor: "rgba(30,180,114,0.42)",
  },
  moderationApproveText: {
    color: "#d4ffe7",
    fontWeight: "800",
  },
  moderationStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  moderationStatusText: {
    fontSize: 14,
    fontWeight: "700",
  },
  moderationStatusApproved: {
    color: "#72f1bc",
  },
  moderationStatusRejected: {
    color: "#ff8fa3",
  },
});
