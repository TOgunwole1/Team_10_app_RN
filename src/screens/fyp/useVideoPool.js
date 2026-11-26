import { useVideoPlayer } from "expo-video";
import { useEffect, useMemo, useRef } from "react";
import { API_BASE_URL } from "../../utils/api";
import { isYouTubeUrl } from "../../utils/youtube";

export function resolveMediaUrl(url) {
  if (!url) return null;
  if (url.startsWith("http")) return url;
  return `${API_BASE_URL}${url}`;
}

/**
 * 3-player pool keyed to (current-1, current, current+1).
 * On index change, rotates sources so only three VideoPlayer instances ever
 * exist. Only the current player plays; others are paused & muted.
 *
 * Returns:
 *   players: [prevPlayer, currentPlayer, nextPlayer]
 *   getPlayerForIndex(i): the pooled player bound to absolute feed index i,
 *                         or null if i is outside the window.
 *   setMuted(muted): mute/unmute the current player.
 */
export function useVideoPool({ feed, currentIndex, muted }) {
  // Create exactly three persistent players. useVideoPlayer hook with a
  // function initializer lets us mutate the source via replaceAsync later.
  const playerA = useVideoPlayer(null, (p) => {
    p.loop = true;
    p.muted = true;
  });
  const playerB = useVideoPlayer(null, (p) => {
    p.loop = true;
    p.muted = true;
  });
  const playerC = useVideoPlayer(null, (p) => {
    p.loop = true;
    p.muted = true;
  });

  const players = useMemo(() => [playerA, playerB, playerC], [playerA, playerB, playerC]);

  // Map absolute feed index -> pool slot index (0..2). The slot for the
  // current item is (currentIndex % 3); prev and next are adjacent mod 3.
  const slotFor = (absIdx) => ((absIdx % 3) + 3) % 3;

  // Track the last source loaded into each slot so we don't re-load.
  const loadedSourceBySlot = useRef(["", "", ""]);

  useEffect(() => {
    if (!feed || feed.length === 0) return;

    const targets = [
      { abs: currentIndex - 1, role: "prev" },
      { abs: currentIndex, role: "current" },
      { abs: currentIndex + 1, role: "next" },
    ];

    targets.forEach(({ abs, role }) => {
      if (abs < 0 || abs >= feed.length) return;
      const slot = slotFor(abs);
      const player = players[slot];
      if (!player) return;
      const item = feed[abs];
      // YouTube trailers are rendered by YouTubePlayer, not expo-video.
      if (isYouTubeUrl(item?.videoUrl)) return;
      const uri = resolveMediaUrl(item?.videoUrl);
      if (!uri) return;

      if (loadedSourceBySlot.current[slot] !== uri) {
        try {
          // expo-video: replaceAsync is preferred; fall back to replace.
          if (typeof player.replaceAsync === "function") {
            player.replaceAsync({ uri }).catch(() => {});
          } else if (typeof player.replace === "function") {
            player.replace({ uri });
          }
          loadedSourceBySlot.current[slot] = uri;
        } catch {
          // ignore
        }
      }

      try {
        if (role === "current") {
          player.muted = !!muted;
          player.play?.();
        } else {
          player.muted = true;
          player.pause?.();
        }
      } catch {
        // ignore transient player state errors
      }
    });

    // Any slot not targeted by prev/current/next should be paused.
    const activeSlots = new Set(
      targets
        .filter((t) => t.abs >= 0 && t.abs < feed.length)
        .map((t) => slotFor(t.abs))
    );
    players.forEach((p, i) => {
      if (!activeSlots.has(i)) {
        try {
          p.pause?.();
          p.muted = true;
        } catch {
          // ignore
        }
      }
    });
  }, [feed, currentIndex, muted, players]);

  const getPlayerForIndex = (absIdx) => {
    if (absIdx < currentIndex - 1 || absIdx > currentIndex + 1) return null;
    return players[slotFor(absIdx)] ?? null;
  };

  const pauseAll = () => {
    players.forEach((p) => {
      try { p.pause?.(); } catch {}
    });
  };

  return { players, getPlayerForIndex, pauseAll };
}
