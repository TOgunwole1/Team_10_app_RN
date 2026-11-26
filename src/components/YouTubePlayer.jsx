import { useEffect, useMemo, useRef } from "react";
import { Image, StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";
import { API_BASE_URL } from "../utils/api";
import { getYouTubeEmbedUrl, getYouTubeThumbnail } from "../utils/youtube";

/**
 * iOS / Android: YouTube embed inside a WebView. Only the active feed item
 * mounts the WebView; others show the thumbnail. Touches pass through to
 * Discover's gestures (pointerEvents="none"); playback is driven by posting
 * IFrame API commands into the page.
 */
export default function YouTubePlayer({ videoId, active, muted, paused, style }) {
  const webRef = useRef(null);

  // YouTube rejects embeds without a referrer/origin, so the page gets a real
  // https base URL (the API server's).
  const html = useMemo(() => {
    const src = getYouTubeEmbedUrl(videoId, API_BASE_URL);
    return `<!doctype html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>html,body{margin:0;height:100%;background:#000;overflow:hidden}
iframe{position:absolute;inset:0;width:100%;height:100%;border:0}</style>
</head><body>
<iframe id="yt" src="${src}" allow="autoplay; encrypted-media" allowfullscreen></iframe>
<script>
  window.ytCommand = function (func) {
    var f = document.getElementById('yt');
    if (f && f.contentWindow) f.contentWindow.postMessage(JSON.stringify({event:'command',func:func,args:[]}), '*');
  };
</script>
</body></html>`;
  }, [videoId]);

  const sync = () => {
    const run = (func) =>
      webRef.current?.injectJavaScript(
        `window.ytCommand && window.ytCommand(${JSON.stringify(func)}); true;`,
      );
    run(muted ? "mute" : "unMute");
    run(paused ? "pauseVideo" : "playVideo");
  };

  useEffect(() => {
    if (active) sync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, muted, paused]);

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

  return (
    <View style={[styles.root, style]} pointerEvents="none">
      {thumbnail}
      <WebView
        ref={webRef}
        source={{ html, baseUrl: API_BASE_URL }}
        style={styles.web}
        originWhitelist={["*"]}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        javaScriptEnabled
        scrollEnabled={false}
        bounces={false}
        onLoadEnd={() => {
          sync();
          setTimeout(sync, 800);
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
  web: {
    flex: 1,
    backgroundColor: "transparent",
  },
});
