import { Ionicons } from "@expo/vector-icons";
import NetInfo from "@react-native-community/netinfo";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { VideoView } from "expo-video";
import { FlashList } from "@shopify/flash-list";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AccessibilityInfo,
  ActivityIndicator,
  Dimensions,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import BottomNav from "../../components/BottomNav";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../utils/api";
import { useImpressionQueue } from "./useImpressionQueue";
import { useVideoPool } from "./useVideoPool";

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");
const PAGE_LIMIT = 10;

export default function FYPScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const role = typeof params?.role === "string" ? params.role : "customer";
  const queryClient = useQueryClient();
  const { isAuthenticated, loading: authLoading } = useAuth();

  const [tab] = useState("fyp");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [muted, setMuted] = useState(true); // autoplay muted by default
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  // --- React Query infinite feed ------------------------------------------------
  const feedQuery = useInfiniteQuery({
    queryKey: ["feed", tab],
    initialPageParam: undefined,
    queryFn: async ({ pageParam }) => {
      const qs = new URLSearchParams();
      qs.set("limit", String(PAGE_LIMIT));
      qs.set("tab", tab);
      if (pageParam) qs.set("cursor", pageParam);
      return api.get(`/api/feed?${qs.toString()}`);
    },
    getNextPageParam: (last) => last?.nextCursor ?? undefined,
    enabled: !!isAuthenticated,
    staleTime: 30_000,
  });

  // Flat feed — append never replace; useInfiniteQuery gives us pages in order.
  const feed = useMemo(() => {
    const pages = feedQuery.data?.pages || [];
    const out = [];
    const seen = new Set();
    for (const p of pages) {
      for (const item of p?.feed || []) {
        if (item?.id && !seen.has(item.id)) {
          seen.add(item.id);
          out.push(item);
        }
      }
    }
    return out;
  }, [feedQuery.data]);

  // --- Auth gate ---------------------------------------------------------------
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [authLoading, isAuthenticated, router]);

  // --- Reduce motion + NetInfo -------------------------------------------------
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then((v) => mounted && setReduceMotion(!!v))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.(
      "reduceMotionChanged",
      (v) => mounted && setReduceMotion(!!v)
    );
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setIsOffline(!(state.isConnected && state.isInternetReachable !== false));
    });
    return () => unsub();
  }, []);

  // --- Video pool --------------------------------------------------------------
  const { getPlayerForIndex, pauseAll } = useVideoPool({
    feed,
    currentIndex,
    muted,
  });

  // Pause-all when paused flag is set.
  useEffect(() => {
    if (paused) pauseAll();
  }, [paused, pauseAll]);

  // --- Impression telemetry ----------------------------------------------------
  const impressions = useImpressionQueue({ surface: "fyp", muted });
  useEffect(() => {
    if (feed[currentIndex]) impressions.onItemVisible(feed[currentIndex]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, feed.length]);

  useFocusEffect(
    useCallback(() => {
      return () => {
        impressions.flush();
        pauseAll();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  );

  // --- Interactions ------------------------------------------------------------
  const recordInteraction = useCallback(async (payload) => {
    try {
      await api.post("/api/feed/interactions", {
        idempotencyKey: `${payload.trailerId}-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}`,
        ...payload,
      });
    } catch (err) {
      console.warn("interaction failed", err?.message || err);
    }
  }, []);

  const setViewerStateOptimistic = useCallback(
    (trailerId, patch) => {
      queryClient.setQueryData(["feed", tab], (old) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((p) => ({
            ...p,
            feed: (p.feed || []).map((it) =>
              it.id === trailerId
                ? { ...it, viewerState: { ...(it.viewerState || {}), ...patch } }
                : it
            ),
          })),
        };
      });
    },
    [queryClient, tab]
  );

  const toggleLike = useCallback(
    async (item, liked) => {
      setViewerStateOptimistic(item.id, { liked });
      await recordInteraction({ trailerId: item.id, liked });
    },
    [recordInteraction, setViewerStateOptimistic]
  );

  const toggleSave = useCallback(
    async (item, saved) => {
      setViewerStateOptimistic(item.id, { saved });
      await recordInteraction({ trailerId: item.id, saved });
    },
    [recordInteraction, setViewerStateOptimistic]
  );

  const onShare = useCallback(
    async (item) => {
      try {
        await Share.share({
          message: `Check out ${item.game?.title || item.title} on IGM`,
        });
        await recordInteraction({ trailerId: item.id, shared: true });
      } catch {}
    },
    [recordInteraction]
  );

  const onViewGame = useCallback(
    (item) => {
      pauseAll();
      if (item?.game?.id) router.push(`/game-description?id=${item.game.id}`);
    },
    [pauseAll, router]
  );

  // --- FlashList viewability + pagination --------------------------------------
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (!viewableItems || !viewableItems.length) return;
    const next = viewableItems[0]?.index;
    if (typeof next === "number") setCurrentIndex(next);
  }).current;
  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 80 }).current;

  useEffect(() => {
    if (
      feed.length > 0 &&
      currentIndex >= feed.length - 3 &&
      feedQuery.hasNextPage &&
      !feedQuery.isFetchingNextPage
    ) {
      feedQuery.fetchNextPage();
    }
  }, [currentIndex, feed.length, feedQuery]);

  // --- Render ------------------------------------------------------------------
  const renderItem = useCallback(
    ({ item, index }) => (
      <FeedItem
        item={item}
        index={index}
        currentIndex={currentIndex}
        player={getPlayerForIndex(index)}
        muted={muted}
        paused={paused && index === currentIndex}
        reduceMotion={reduceMotion}
        onToggleMute={() => setMuted((m) => !m)}
        onTogglePause={setPaused}
        onLike={toggleLike}
        onSave={toggleSave}
        onShare={onShare}
        onViewGame={onViewGame}
      />
    ),
    [
      currentIndex,
      getPlayerForIndex,
      muted,
      paused,
      reduceMotion,
      toggleLike,
      toggleSave,
      onShare,
      onViewGame,
    ]
  );

  if (authLoading || (feedQuery.isLoading && !feed.length)) {
    return <SkeletonScreen />;
  }

  if (feedQuery.isError && !feed.length) {
    return (
      <SafeAreaView style={styles.loading}>
        <Text style={styles.empty}>Couldn&apos;t load the feed.</Text>
        <Pressable
          onPress={() => feedQuery.refetch()}
          style={styles.retryBtn}
          accessibilityRole="button"
          accessibilityLabel="Retry"
          hitSlop={12}
        >
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  if (!feed.length) {
    return (
      <SafeAreaView style={styles.loading}>
        <Text style={styles.empty}>No trailers yet — check back soon.</Text>
        <Pressable
          onPress={() => feedQuery.refetch()}
          style={styles.retryBtn}
          accessibilityRole="button"
          accessibilityLabel="Retry"
          hitSlop={12}
        >
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <FlashList
        data={feed}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        estimatedItemSize={SCREEN_HEIGHT}
        snapToInterval={SCREEN_HEIGHT}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        onEndReachedThreshold={0.5}
        onEndReached={() => {
          if (feedQuery.hasNextPage && !feedQuery.isFetchingNextPage) {
            feedQuery.fetchNextPage();
          }
        }}
      />
      {isOffline ? (
        <View style={styles.offlineToast} pointerEvents="none">
          <Ionicons name="cloud-offline-outline" size={16} color="#fff" />
          <Text style={styles.offlineText}>You&apos;re offline</Text>
        </View>
      ) : null}
      <BottomNav activeTab="fyp" role={role} />
    </GestureHandlerRootView>
  );
}

// ---------------------------------------------------------------------------
// FeedItem
// ---------------------------------------------------------------------------

function FeedItem({
  item,
  index,
  currentIndex,
  player,
  muted,
  paused,
  reduceMotion,
  onToggleMute,
  onTogglePause,
  onLike,
  onSave,
  onShare,
  onViewGame,
}) {
  const isActive = index === currentIndex;
  const liked = !!item.viewerState?.liked;
  const saved = !!item.viewerState?.saved;

  // Heart burst animation
  const heartScale = useSharedValue(0);
  const heartOpacity = useSharedValue(0);
  const heartStyle = useAnimatedStyle(() => ({
    opacity: heartOpacity.value,
    transform: [{ scale: heartScale.value }],
  }));

  const triggerLike = useCallback(() => {
    onLike(item, true);
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch {}
    if (!reduceMotion) {
      heartOpacity.value = withSequence(
        withTiming(1, { duration: 80 }),
        withTiming(0, { duration: 420 })
      );
      heartScale.value = withSequence(
        withTiming(1.2, { duration: 120 }),
        withTiming(0.8, { duration: 380 })
      );
    }
  }, [onLike, item, reduceMotion, heartOpacity, heartScale]);

  // Gesture layer: single tap → mute, double tap → like, long press → pause
  const singleTap = Gesture.Tap()
    .maxDuration(250)
    .numberOfTaps(1)
    .onEnd(() => {
      runOnJS(onToggleMute)();
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .maxDelay(250)
    .onEnd(() => {
      runOnJS(triggerLike)();
    });

  const longPress = Gesture.LongPress()
    .minDuration(350)
    .onStart(() => {
      runOnJS(onTogglePause)(true);
    })
    .onEnd(() => {
      runOnJS(onTogglePause)(false);
    })
    .onFinalize(() => {
      runOnJS(onTogglePause)(false);
    });

  const composed = Gesture.Exclusive(doubleTap, singleTap);
  const withLongPress = Gesture.Simultaneous(composed, longPress);

  return (
    <View style={styles.page}>
      <GestureDetector gesture={withLongPress}>
        <View style={StyleSheet.absoluteFill}>
          {player ? (
            <VideoView
              player={player}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              nativeControls={false}
              allowsPictureInPicture={false}
            />
          ) : (
            <View style={[StyleSheet.absoluteFill, styles.fallback]}>
              <Text style={styles.fallbackText}>{item.game?.title || item.title}</Text>
            </View>
          )}
          {paused && isActive ? (
            <View style={styles.pausedOverlay} pointerEvents="none">
              <Ionicons name="pause" size={64} color="rgba(255,255,255,0.9)" />
            </View>
          ) : null}
          <Animated.View
            pointerEvents="none"
            style={[styles.heartBurst, heartStyle]}
          >
            <Ionicons name="heart" size={140} color="#ff4d6d" />
          </Animated.View>
        </View>
      </GestureDetector>

      <View style={styles.overlay} pointerEvents="box-none">
        <View style={styles.meta} pointerEvents="box-none">
          <Text style={styles.gameTitle} numberOfLines={2}>
            {item.game?.title || item.title}
          </Text>
          {item.game?.creator?.username ? (
            <Text style={styles.creator}>@{item.game.creator.username}</Text>
          ) : null}
          {item.game?.genre ? <Text style={styles.genre}>{item.game.genre}</Text> : null}
        </View>

        <View style={styles.actions} pointerEvents="box-none">
          <Pressable
            onPress={() => onViewGame(item)}
            style={styles.viewGameBtn}
            accessibilityRole="button"
            accessibilityLabel={`View game ${item.game?.title || item.title}`}
            hitSlop={12}
          >
            <Ionicons name="game-controller-outline" size={16} color="#fff" />
            <Text style={styles.viewGameText}>View Game</Text>
          </Pressable>

          <ActionButton
            icon={liked ? "heart" : "heart-outline"}
            color={liked ? "#ff4d6d" : "#fff"}
            label="Like"
            selected={liked}
            onPress={() => onLike(item, !liked)}
          />
          <ActionButton
            icon={saved ? "bookmark" : "bookmark-outline"}
            color={saved ? "#ffd166" : "#fff"}
            label="Save"
            selected={saved}
            onPress={() => onSave(item, !saved)}
          />
          <ActionButton
            icon="share-social-outline"
            color="#fff"
            label="Share"
            onPress={() => onShare(item)}
          />
          <ActionButton
            icon={muted ? "volume-mute-outline" : "volume-high-outline"}
            color="#fff"
            label={muted ? "Unmute" : "Mute"}
            onPress={onToggleMute}
          />
        </View>
      </View>
    </View>
  );
}

function ActionButton({ icon, color, label, selected, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={styles.actionBtn}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!selected }}
      hitSlop={12}
    >
      <Ionicons name={icon} color={color} size={32} />
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

function SkeletonScreen() {
  return (
    <SafeAreaView style={styles.loading}>
      <View style={styles.skelVideo} />
      <ActivityIndicator color="#fff" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
  page: { width: SCREEN_WIDTH, height: SCREEN_HEIGHT, backgroundColor: "#000" },
  fallback: { alignItems: "center", justifyContent: "center", backgroundColor: "#1a1d2e" },
  fallbackText: { color: "#fff", fontSize: 22, fontWeight: "700" },
  overlay: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    padding: 20,
    paddingBottom: 90,
  },
  meta: { flex: 1, marginRight: 12 },
  gameTitle: { color: "#fff", fontSize: 22, fontWeight: "800" },
  creator: { color: "#cdd5ff", fontSize: 14, marginTop: 4 },
  genre: { color: "#9aa3c7", fontSize: 12, marginTop: 4 },
  actions: { alignItems: "center", gap: 18 },
  actionBtn: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    minWidth: 44,
  },
  actionLabel: { color: "#fff", fontSize: 11, marginTop: 4 },
  viewGameBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "rgba(42,49,88,0.9)",
    minHeight: 44,
    marginBottom: 4,
  },
  viewGameText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  loading: {
    flex: 1,
    backgroundColor: "#0d1120",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  skelVideo: {
    width: SCREEN_WIDTH * 0.8,
    height: SCREEN_HEIGHT * 0.5,
    borderRadius: 16,
    backgroundColor: "#1a1d2e",
  },
  empty: { color: "#cdd5ff", fontSize: 16 },
  retryBtn: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: "#2a3158",
    minHeight: 44,
    minWidth: 120,
    alignItems: "center",
    justifyContent: "center",
  },
  retryText: { color: "#fff", fontWeight: "600" },
  pausedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  heartBurst: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  offlineToast: {
    position: "absolute",
    top: 48,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(20,20,24,0.92)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  offlineText: { color: "#fff", fontSize: 12, fontWeight: "600" },
});
