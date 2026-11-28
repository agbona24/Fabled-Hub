// Videos are hosted elsewhere (YouTube, TikTok…) and only their link is saved,
// so they take no space on this site.
export type Video =
  | { kind: "player"; provider: string; src: string }
  | { kind: "file"; provider: "Video"; src: string };

const onSite = (host: string, site: string) => host === site || host.endsWith(`.${site}`);

// Returns how to play a link, or null if it is not a supported video link.
// Player addresses are rebuilt from the video's ID, never copied from the link.
export function parseVideo(link: string): Video | null {
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(link) ? link : `https://${link}`);
  } catch {
    return null;
  }
  if (url.username || url.password) return null;
  const host = url.hostname.toLowerCase();
  const path = url.pathname;

  if (onSite(host, "youtube.com") || host === "youtu.be") {
    const id = host === "youtu.be" ? path.split("/")[1] : path === "/watch" ? url.searchParams.get("v") : path.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1];
    return id && /^[\w-]{11}$/.test(id) ? { kind: "player", provider: "YouTube", src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0` } : null;
  }
  if (onSite(host, "tiktok.com")) {
    const id = path.match(/\/video\/(\d{10,25})/)?.[1];
    return id ? { kind: "player", provider: "TikTok", src: `https://www.tiktok.com/player/v1/${id}?autoplay=1&rel=0` } : null;
  }
  if (onSite(host, "instagram.com")) {
    const id = path.match(/\/(?:reel|reels|p|tv)\/([\w-]{5,40})/)?.[1];
    return id ? { kind: "player", provider: "Instagram", src: `https://www.instagram.com/p/${id}/embed/` } : null;
  }
  if (onSite(host, "facebook.com") || host === "fb.watch") {
    if (path === "/") return null;
    return { kind: "player", provider: "Facebook", src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(`https://${host}${path}${url.search}`)}&show_text=false&autoplay=true` };
  }
  // A direct video file, for example from Cloudinary.
  if (/\.(mp4|webm)$/i.test(path)) {
    url.protocol = "https:";
    return { kind: "file", provider: "Video", src: url.href };
  }
  return null;
}
