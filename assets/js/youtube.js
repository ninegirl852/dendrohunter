(function (root) {
  const ID_RE = /^[A-Za-z0-9_-]{11}$/;

  function parseYouTube(raw) {
    const text = String(raw || "").trim();
    if (!text) return { ok: true, empty: true, url: "", videoId: "" };
    let parsed;
    try {
      parsed = new URL(text);
    } catch (error) {
      return { ok: false, error: "YouTube 網址格式不正確。" };
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return { ok: false, error: "YouTube 網址必須以 https:// 開頭。" };
    }
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    let videoId = "";
    if (host === "youtu.be") {
      videoId = parsed.pathname.split("/").filter(Boolean)[0] || "";
    } else if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com" || host === "music.youtube.com") {
      const parts = parsed.pathname.split("/").filter(Boolean);
      if (parts[0] === "watch") videoId = parsed.searchParams.get("v") || "";
      else if (parts[0] === "shorts" || parts[0] === "embed" || parts[0] === "live") videoId = parts[1] || "";
      else if (parsed.searchParams.get("v")) videoId = parsed.searchParams.get("v") || "";
    } else {
      return { ok: false, error: "請貼上 YouTube 影片網址，例如一般影片、youtu.be 或 Shorts。" };
    }
    videoId = String(videoId).split("?")[0].split("&")[0];
    if (!ID_RE.test(videoId)) {
      return { ok: false, error: "找不到有效的 YouTube 影片編號，請檢查網址。" };
    }
    return { ok: true, empty: false, url: text, videoId: videoId };
  }

  function embedUrl(videoId) {
    if (!ID_RE.test(String(videoId || ""))) return "";
    return "https://www.youtube-nocookie.com/embed/" + videoId;
  }

  root.DendroYouTube = { parseYouTube: parseYouTube, embedUrl: embedUrl };
})(window);
