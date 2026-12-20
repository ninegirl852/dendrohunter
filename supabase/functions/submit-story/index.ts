const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

const ROLES = ["居民／街坊", "長者", "學生", "學生代受訪者整理故事", "其他"];
const STORY_TYPES = ["童年回憶", "社區歷史", "個人經歷", "樹木觀察", "環境保育故事", "其他社區故事"];
const VIDEO_TYPES = ["人物訪問／街坊分享", "社區回憶／歷史故事", "樹木介紹／自然觀察", "其他"];
const PHOTO_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp"
};

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

function clean(value: unknown) {
  return String(value ?? "").trim();
}

function lengthOk(value: string, min: number, max: number) {
  return value.length >= min && value.length <= max;
}

async function verifyTurnstile(token: string, ip: string | null) {
  const secret = Deno.env.get("TURNSTILE_SECRET_KEY") || "";
  if (!secret) return false;
  const body = new URLSearchParams();
  body.set("secret", secret);
  body.set("response", token);
  if (ip) body.set("remoteip", ip);
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body
  });
  const result = await response.json();
  return Boolean(result && result.success);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { ok: false, error: "只接受投稿。" });

  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!supabaseUrl || !serviceKey) return json(500, { ok: false, error: "投稿功能設定中" });

  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return json(400, { ok: false, error: "投稿格式不正確。" });
  }

  const token = clean(payload.turnstileToken);
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for");
  if (!token || !(await verifyTurnstile(token, ip))) {
    return json(400, { ok: false, error: "人機驗證未通過，請再試一次。" });
  }

  const title = clean(payload.title);
  const content = clean(payload.content);
  const treeName = clean(payload.tree_name);
  const location = clean(payload.location);
  const contributorName = clean(payload.contributor_name);
  const role = clean(payload.contributor_role);
  const storyType = clean(payload.story_type);
  const treeKey = clean(payload.tree_key);
  const youtubeUrl = clean(payload.youtube_url);
  const youtubeId = clean(payload.youtube_video_id);
  const videoType = clean(payload.video_type);

  if (!lengthOk(title, 2, 80)) return json(400, { ok: false, error: "故事標題長度不正確。" });
  if (!lengthOk(content, 20, 4000)) return json(400, { ok: false, error: "故事內容長度不正確。" });
  if (!lengthOk(treeName, 1, 40)) return json(400, { ok: false, error: "請填寫相關樹木。" });
  if (!lengthOk(location, 1, 80)) return json(400, { ok: false, error: "請填寫故事地點。" });
  if (!lengthOk(contributorName, 1, 30)) return json(400, { ok: false, error: "請填寫顯示名稱。" });
  if (!ROLES.includes(role) || !STORY_TYPES.includes(storyType)) {
    return json(400, { ok: false, error: "投稿身份或故事類型不正確。" });
  }
  if ((youtubeUrl && !/^[A-Za-z0-9_-]{11}$/.test(youtubeId)) || (!youtubeUrl && youtubeId)) {
    return json(400, { ok: false, error: "YouTube 影片資料不正確。" });
  }
  if (youtubeUrl) {
    let youtubeHost = "";
    try {
      youtubeHost = new URL(youtubeUrl).hostname.replace(/^www\./, "").toLowerCase();
    } catch {
      return json(400, { ok: false, error: "YouTube 影片資料不正確。" });
    }
    const allowedHosts = ["youtube.com", "m.youtube.com", "youtu.be", "youtube-nocookie.com", "music.youtube.com"];
    if (!allowedHosts.includes(youtubeHost) || youtubeUrl.indexOf(youtubeId) === -1) {
      return json(400, { ok: false, error: "YouTube 影片資料不正確。" });
    }
  }
  if (videoType && !VIDEO_TYPES.includes(videoType)) {
    return json(400, { ok: false, error: "影片類型不正確。" });
  }

  const photo = payload.photo as { type?: string; data?: string } | null;
  let photoBytes: Uint8Array | null = null;
  let photoExt = "";
  let photoType = "";
  if (photo && photo.data) {
    photoType = clean(photo.type);
    photoExt = PHOTO_TYPES[photoType] || "";
    if (!photoExt) return json(400, { ok: false, error: "照片只接受 JPG、PNG 或 WebP。" });
    const binary = atob(photo.data);
    if (binary.length > 2 * 1024 * 1024) return json(400, { ok: false, error: "照片不可超過 2 MB。" });
    photoBytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  }

  const insertResponse = await fetch(supabaseUrl + "/rest/v1/stories", {
    method: "POST",
    headers: {
      apikey: serviceKey,
      Authorization: "Bearer " + serviceKey,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    },
    body: JSON.stringify({
      title,
      content,
      tree_name: treeName,
      tree_key: treeKey || null,
      location,
      contributor_name: contributorName,
      contributor_role: role,
      story_type: storyType,
      youtube_url: youtubeUrl || null,
      youtube_video_id: youtubeId || null,
      video_type: videoType || null,
      status: "pending"
    })
  });
  if (!insertResponse.ok) return json(500, { ok: false, error: "投稿未能儲存。" });
  const rows = await insertResponse.json();
  const story = rows[0];
  if (!story || !story.id) return json(500, { ok: false, error: "投稿未能儲存。" });

  if (photoBytes) {
    const photoPath = "pending/" + story.id + "/photo." + photoExt;
    const upload = await fetch(supabaseUrl + "/storage/v1/object/story-photos/" + photoPath, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: "Bearer " + serviceKey,
        "Content-Type": photoType
      },
      body: photoBytes
    });
    if (!upload.ok) {
      await fetch(supabaseUrl + "/rest/v1/stories?id=eq." + story.id, {
        method: "DELETE",
        headers: { apikey: serviceKey, Authorization: "Bearer " + serviceKey }
      });
      return json(500, { ok: false, error: "照片未能上載。" });
    }
    const patch = await fetch(supabaseUrl + "/rest/v1/stories?id=eq." + story.id, {
      method: "PATCH",
      headers: {
        apikey: serviceKey,
        Authorization: "Bearer " + serviceKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ photo_path: photoPath })
    });
    if (!patch.ok) return json(500, { ok: false, error: "照片未能儲存。" });
  }

  return json(200, { ok: true, id: story.id });
});
