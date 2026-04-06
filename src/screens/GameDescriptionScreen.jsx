import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Video } from "expo-av";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { memo, useCallback, useContext, useEffect, useState } from "react";
import {
  FlatList,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { CartContext } from "../context/CartContext";
import { allGames, featuredGames } from "../data/mockData";

// Mock detailed game data
const getGameDetails = (gameId) => {
  const allGamesList = [...featuredGames, ...allGames];
  const game = allGamesList.find((g) => g.id === gameId);

  if (!game) return null;

  // Special details for Ghost of Tsushima
  if (gameId === "featured-1") {
    return {
      ...game,
      description:
        "Rise up as Jin, a samurai warrior fighting to reclaim his home. Experience an epic journey through stunning Japanese landscapes filled with honor, tradition, and breathtaking combat.",
      longDescription:
        "In the late 1200s, the Mongol Empire has invaded Tsushima. As Lord Shimazu's samurai warrior, you must protect your people and your homeland. Balance the samurai code with unorthodox tactics to drive back the invasion. Explore a vast open world, master deadly swordsmanship, and uncover the mysteries of the Ghost.",
      platform: "PlayStation 4, PlayStation 5, PC",
      releaseDate: "July 17, 2020",
      developer: "Sucker Punch Productions",
      publisher: "Sony Interactive Entertainment",
      features: [
        "Sprawling open world",
        "Epic samurai combat",
        "Stealth gameplay options",
        "Stunning cinematic experience",
        "Photo mode with filters",
        "Multiple difficulty modes",
      ],
      reviews: [
        {
          id: "review-1",
          author: "SamuraiSlayer_88",
          date: "20 March 2024",
          rating: 5,
          text: "Absolutely phenomenal! The combat is fluid, the story is gripping, and the world is breathtaking. A masterpiece!",
        },
        {
          id: "review-2",
          author: "EpicGamer_42",
          date: "18 March 2024",
          rating: 5,
          text: "One of the best action games ever made. The samurai combat is incredibly satisfying and the story will grip you till the end.",
        },
        {
          id: "review-3",
          author: "HistoryNerd",
          date: "16 March 2024",
          rating: 5,
          text: "The setting, the atmosphere, the music - everything is perfect. A true work of art in gaming.",
        },
      ],
      screenshots: [
        game.image,
        "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80",
      ],
    };
  }

  // Default generic details for other games
  return {
    ...game,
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
    screenshots: [
      game.image,
      "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80",
    ],
  };
};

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
  const game = getGameDetails(gameId);
  const trailerUri = game?.trailerUrl;

  const [selectedScreenshot, setSelectedScreenshot] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isShowingVideo, setIsShowingVideo] = useState(false);
  const [actionMessage, setActionMessage] = useState("");

  useEffect(() => {
    if (!actionMessage) return;

    const timer = setTimeout(() => {
      setActionMessage("");
    }, 2200);

    return () => clearTimeout(timer);
  }, [actionMessage]);

  // Auto-transition between image (6.5s) and video (8s)
  useEffect(() => {
    if (!trailerUri) {
      setIsShowingVideo(false);
      return;
    }

    let timer;
    if (!isShowingVideo) {
      // Show image for 6.5 seconds then switch to video
      timer = setTimeout(() => {
        setIsShowingVideo(true);
      }, 6500);
    } else {
      // Show video for 8 seconds then switch back to image
      timer = setTimeout(() => {
        setIsShowingVideo(false);
      }, 8000);
    }
    return () => clearTimeout(timer);
  }, [isShowingVideo, trailerUri]);

  const handleAddToCart = useCallback(() => {
    if (game) {
      addToCart({
        id: game.id,
        title: game.title,
        price: parseFloat(game.price.replace("$", "")),
        image: game.image,
        platform: game.platform,
      });
      setActionMessage(`${game.title} added to cart.`);
    }
  }, [game, addToCart]);

  const handleTryIt = useCallback(() => {
    if (!game) return;

    addToCart({
      id: `${game.id}-demo`,
      title: `${game.title} (Demo - Short Version)`,
      price: 0,
      image: game.image,
      platform: "Demo",
      discountPercent: 0,
    });

    if (trailerUri) {
      setIsShowingVideo(true);
    }

    setActionMessage(`$0.00 demo added: ${game.title} short version.`);
  }, [game, addToCart, trailerUri]);

  const handleToggleFavorite = useCallback(() => {
    setIsFavorite((prev) => !prev);
  }, []);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  if (!game) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Game not found</Text>
          <Pressable style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color="#f6f7fb" />
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={handleBack} hitSlop={8}>
            <Ionicons name="arrow-back" size={28} color="#f6f7fb" />
          </Pressable>
          <Text style={styles.headerTitle} numberOfLines={2}>
            {game.title}
          </Text>
          <Pressable onPress={handleToggleFavorite} hitSlop={8}>
            <MaterialIcons
              name={isFavorite ? "favorite" : "favorite-outline"}
              size={28}
              color={isFavorite ? "#ff6b6b" : "#f6f7fb"}
            />
          </Pressable>
        </View>

        {/* Hero Image/Trailer with Gradient Overlay */}
        <View style={styles.heroContainer}>
          {!isShowingVideo || !trailerUri ? (
            <Image
              source={game.image}
              style={styles.heroImage}
              contentFit="cover"
              cachePolicy="memory-disk"
            />
          ) : (
            <Video
              source={{ uri: trailerUri }}
              style={styles.heroImage}
              resizeMode="cover"
              shouldPlay
              isLooping={false}
              onError={(error) => {
                console.log("Video error:", error);
                setIsShowingVideo(false);
              }}
            />
          )}
          <LinearGradient
            colors={[
              "transparent",
              "rgba(13,17,32,0.6)",
              "rgba(13,17,32,0.95)",
            ]}
            style={styles.heroGradient}
          />
          <View style={styles.priceTag}>
            <Text style={styles.priceText}>{game.price}</Text>
          </View>
        </View>

        {/* Title & Rating */}
        <View style={styles.titleSection}>
          <View>
            <Text style={styles.gameTitle}>{game.title}</Text>
            <Text style={styles.gameCategory}>{game.category}</Text>
          </View>
          <View style={styles.ratingBox}>
            <Ionicons name="star" size={18} color="#ffc107" />
            <Text style={styles.ratingValue}>{game.rating}</Text>
          </View>
        </View>

        {/* Description */}
        <View style={styles.descriptionSection}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.description}>{game.description}</Text>
          <Text style={styles.longDescription}>{game.longDescription}</Text>
        </View>

        {/* Quick Info */}
        <View style={styles.infoGrid}>
          <View style={styles.infoCard}>
            <Ionicons name="laptop" size={20} color="#1d61e7" />
            <Text style={styles.infoLabel}>Platform</Text>
            <Text style={styles.infoValue}>{game.platform}</Text>
          </View>
          <View style={styles.infoCard}>
            <Ionicons name="calendar" size={20} color="#1d61e7" />
            <Text style={styles.infoLabel}>Release</Text>
            <Text style={styles.infoValue}>{game.releaseDate}</Text>
          </View>
          <View style={styles.infoCard}>
            <Ionicons name="person" size={20} color="#1d61e7" />
            <Text style={styles.infoLabel}>Developer</Text>
            <Text style={styles.infoValue}>{game.developer}</Text>
          </View>
        </View>

        {/* Screenshots */}
        <View style={styles.screenshotsSection}>
          <Text style={styles.sectionTitle}>Screenshots</Text>
          <Image
            source={game.screenshots[selectedScreenshot]}
            style={styles.screenshotMain}
            contentFit="cover"
            cachePolicy="memory-disk"
          />
          <FlatList
            data={game.screenshots}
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
            <Pressable>
              <Text style={styles.seeAllLink}>See all</Text>
            </Pressable>
          </View>
          {game.reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </View>

        {/* Add to Cart Button - Only for customers */}
        {normalizedRole !== "creator" && (
          <>
            <View style={styles.actionButtonsRow}>
              <Pressable
                style={styles.addToCartButton}
                onPress={handleAddToCart}
                android_ripple={{ color: "rgba(255, 255, 255, 0.1)" }}
              >
                <LinearGradient
                  colors={["#1d61e7", "#0d4ed8"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.addToCartGradient}
                >
                  <Ionicons name="add-circle" size={20} color="#fff" />
                  <Text style={styles.addToCartText}>Add to Cart</Text>
                </LinearGradient>
              </Pressable>

              <Pressable
                style={styles.tryButton}
                onPress={handleTryIt}
                android_ripple={{ color: "rgba(255, 255, 255, 0.08)" }}
              >
                <Ionicons
                  name="play-circle-outline"
                  size={20}
                  color="#f6f7fb"
                />
                <Text style={styles.tryButtonText}>Try it</Text>
              </Pressable>
            </View>
            {!!actionMessage && (
              <Text style={styles.actionMessageText}>{actionMessage}</Text>
            )}
            <View style={{ height: 100 }} />
          </>
        )}
        {normalizedRole === "creator" && <View style={{ height: 100 }} />}
      </ScrollView>
    </SafeAreaView>
  );
}

const MemoizedGameDescriptionScreen = memo(GameDescriptionScreen);
export default MemoizedGameDescriptionScreen;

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
});
