(function (root) {
  const ROLES = ["居民／街坊", "長者", "學生", "學生代受訪者整理故事", "其他"];
  const STORY_TYPES = ["童年回憶", "社區歷史", "個人經歷", "樹木觀察", "環境保育故事", "其他社區故事"];
  const VIDEO_TYPES = ["人物訪問／街坊分享", "社區回憶／歷史故事", "樹木介紹／自然觀察", "其他"];
  const LIMITS = {
    title: [2, 80],
    content: [20, 4000],
    tree_name: [1, 40],
    location: [1, 80],
    contributor_name: [1, 30]
  };

  function config() {
    return root.DENDRO_STORIES_CONFIG || {};
  }

  function isConfigured() {
    const cfg = config();
    return Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey && cfg.turnstileSiteKey);
  }

  function isDemoMode() {
    const cfg = config();
    return !(cfg.supabaseUrl && cfg.supabaseAnonKey);
  }

  function text(node, value) {
    if (node) node.textContent = value == null ? "" : String(value);
  }

  function clear(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("zh-HK", { year: "numeric", month: "long", day: "numeric" });
  }

  function excerpt(value, max) {
    const clean = String(value || "").replace(/\s+/g, " ").trim();
    if (clean.length <= max) return clean;
    return clean.slice(0, max) + "…";
  }

  function demoById(id) {
    return (root.DENDRO_DEMO_STORIES || []).find(function (story) { return story.id === id; }) || null;
  }

  function publicPhotoUrl(story) {
    if (!story) return "";
    if ((story.demo || story.localDemo) && story.photo_url) return story.photo_url;
    const cfg = config();
    if (!story.photo_path || !cfg.supabaseUrl) return "";
    if (story.photo_path.indexOf("approved/") !== 0) return "";
    return cfg.supabaseUrl.replace(/\/$/, "") + "/storage/v1/object/public/story-photos/" + story.photo_path;
  }

  async function fetchApprovedStories() {
    const cfg = config();
    if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) return [];
    const endpoint = cfg.supabaseUrl.replace(/\/$/, "") + "/rest/v1/stories?status=eq.approved&select=id,title,content,tree_name,tree_key,location,contributor_name,contributor_role,story_type,photo_path,youtube_url,youtube_video_id,video_type,created_at&order=created_at.desc";
    const response = await fetch(endpoint, {
      headers: {
        apikey: cfg.supabaseAnonKey,
        Authorization: "Bearer " + cfg.supabaseAnonKey
      }
    });
    if (!response.ok) throw new Error("未能讀取已公開故事");
    return response.json();
  }

  async function fetchApprovedStory(id) {
    const cfg = config();
    if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) return null;
    const endpoint = cfg.supabaseUrl.replace(/\/$/, "") + "/rest/v1/stories?id=eq." + encodeURIComponent(id) + "&status=eq.approved&select=id,title,content,tree_name,tree_key,location,contributor_name,contributor_role,story_type,photo_path,youtube_url,youtube_video_id,video_type,created_at";
    const response = await fetch(endpoint, {
      headers: {
        apikey: cfg.supabaseAnonKey,
        Authorization: "Bearer " + cfg.supabaseAnonKey
      }
    });
    if (!response.ok) throw new Error("未能讀取故事");
    const rows = await response.json();
    return rows[0] || null;
  }

  function parkFromStory(story) {
    if (!story) return "";
    if (story.tree_key && story.tree_key.indexOf("|") > 0) return story.tree_key.split("|")[0];
    return "";
  }

  root.DendroStories = {
    ROLES: ROLES,
    STORY_TYPES: STORY_TYPES,
    VIDEO_TYPES: VIDEO_TYPES,
    LIMITS: LIMITS,
    config: config,
    isConfigured: isConfigured,
    isDemoMode: isDemoMode,
    text: text,
    clear: clear,
    formatDate: formatDate,
    excerpt: excerpt,
    demoById: demoById,
    publicPhotoUrl: publicPhotoUrl,
    fetchApprovedStories: fetchApprovedStories,
    fetchApprovedStory: fetchApprovedStory,
    parkFromStory: parkFromStory
  };
})(window);
