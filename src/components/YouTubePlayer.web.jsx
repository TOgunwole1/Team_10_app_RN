import { useCallback, useEffect, useRef } from "react";
import { Image, StyleSheet, View } from "react-native";
import {
  getYouTubeEmbedUrl,
  getYouTubeThumbnail,
  youTubeCommand,
} from "../utils/youtube";

/**
 * Web: YouTube embed in an <iframe>. Only the active feed item mounts the
 * iframe; others show the thumbnail so we never run several players at once.
 * The iframe ignores pointer events so Discover's own gestures (tap to mute,
 * double-tap to like, swipe to scroll) keep working; playback is driven with
 * IFrame API commands instead.
 */
export default function YouTubePlayer({ videoId, active, muted, paused, style }) {
  const frameRef = useRef(null);

  const send = useCallback((func) => {
    try {
      frameRef.current?.contentWindow?.postMessage(youTubeCommand(func), "*");
    } catch {
      // player not ready yet
    }
  }, []);

  const syncState = useCallback(() => {
    send(muted ? "mute" : "unMute");
    send(paused ? "pauseVideo" : "playVideo");
  }, [send, muted, paused]);

  // Re-apply mute/pause whenever they change.
  useEffect(() => {
    if (active) syncState();
  }, [active, syncState]);

  const thumbnail = (
    <Image
      source={{ uri: getYouTubeThumbnail(videoId) }}
      style={StyleSheet.absoluteFill}
      resizeMode="cover"
    />
  );

  if (!active) {
    return <View style={[styles.root, style]}>{thumbnail}</View>;
  }

  const origin = typeof window !== "undefined" ? window.location.origin : undefined;

  return (
    <View style={[styles.root, style]}>
      {thumbnail}
      <iframe
        ref={frameRef}
        title="Trailer"
        src={getYouTubeEmbedUrl(videoId, origin)}
        allow="autoplay; encrypted-media; picture-in-picture"
        // The player needs a moment after load before it accepts commands.
        onLoad={() => {
          syncState();
          setTimeout(syncState, 800);
        }}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          border: 0,
          pointerEvents: "none",
          backgroundColor: "transparent",
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000",
    overflow: "hidden",
  },
});
