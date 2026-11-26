// Helpers for trailers hosted on YouTube. Discover's video player (expo-video)
// can only play direct video files, so YouTube links are shown with YouTube's
// embedded player instead (see src/components/YouTubePlayer).

const ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

/** Returns the 11-character YouTube video id for a YouTube URL, or null. */
export function getYouTubeId(url) {
  if (!url || typeof url !== "string") return null;
  let parsed;
  try {
    parsed = new URL(url.trim());
  } catch {
    return null;
  }
  const host = parsed.hostname.replace(/^www\.|^m\./, "");
  let id = null;

  if (host === "youtu.be") {
    id = parsed.pathname.split("/")[1];
  } else if (host === "youtube.com" || host === "youtube-nocookie.com" || host === "music.youtube.com") {
    if (parsed.pathname === "/watch") {
      id = parsed.searchParams.get("v");
    } else {
      // /embed/<id>, /shorts/<id>, /live/<id>, /v/<id>
      const [, kind, value] = parsed.pathname.split("/");
      if (["embed", "shorts", "live", "v"].includes(kind)) id = value;
    }
  }

  return id && ID_PATTERN.test(id) ? id : null;
}

export function isYouTubeUrl(url) {
  return getYouTubeId(url) !== null;
}

/** Thumbnail image for a YouTube video (shown before/around the player). */
export function getYouTubeThumbnail(id) {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

/**
 * Embed URL for a muted, looping, control-less autoplay player that accepts
 * play/pause/mute commands via postMessage (enablejsapi=1).
 */
export function getYouTubeEmbedUrl(id, origin) {
  const params = new URLSearchParams({
    autoplay: "1",
    mute: "1", // browsers only allow autoplay when muted; unmuted via command
    controls: "0",
    loop: "1",
    playlist: id, // required for loop=1 on a single video
    playsinline: "1",
    modestbranding: "1",
    rel: "0",
    enablejsapi: "1",
  });
  if (origin) params.set("origin", origin);
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

/** postMessage payload for the YouTube IFrame API. */
export function youTubeCommand(func, args = []) {
  return JSON.stringify({ event: "command", func, args });
}
