(function () {
  const S = window.DendroStories;
  const YT = window.DendroYouTube;
  const root = document.getElementById("story-detail");
  const missing = document.getElementById("story-missing");

  function addText(parent, tag, value, className) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    S.text(node, value);
    parent.appendChild(node);
    return node;
  }

  function render(story) {
    S.clear(root);
    root.hidden = false;
    missing.hidden = true;
    if (story.demo) addText(root, "p", "示範", "demo-badge");
    addText(root, "h1", story.title);
    addText(root, "p", [story.tree_name, story.location].filter(Boolean).join(" · "), "story-meta");
    addText(root, "p", [story.contributor_name, story.contributor_role, S.formatDate(story.created_at)].filter(Boolean).join(" · "), "story-meta");
    if (story.demo) {
      addText(root, "p", "這是示範故事，不是真實居民投稿，內容純屬虛構。", "status-line");
    }
    const photo = S.publicPhotoUrl(story);
    if (photo) {
      const img = document.createElement("img");
      img.className = "story-photo";
      img.src = photo;
      img.alt = story.demo ? "示範故事配圖" : "故事照片";
      root.appendChild(img);
    }
    addText(root, "p", story.content, "story-body");
    const embed = YT.embedUrl(story.youtube_video_id);
    if (embed) {
      const frame = document.createElement("div");
      frame.className = "video-frame";
      const iframe = document.createElement("iframe");
      iframe.src = embed;
      iframe.title = "YouTube 影片";
      iframe.allow = "accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      frame.appendChild(iframe);
      root.appendChild(frame);
    }
    const actions = document.createElement("div");
    actions.className = "section-actions";
    const back = document.createElement("a");
    back.className = "btn btn-secondary";
    back.href = "./stories.html";
    back.textContent = "返回故事列表";
    actions.appendChild(back);
    const park = story.demo ? (story.location === "香港公園" ? "香港公園" : "") : S.parkFromStory(story);
    if (park) {
      const map = document.createElement("a");
      map.className = "btn btn-primary";
      map.href = "./explorer.html?park=" + encodeURIComponent(park);
      map.textContent = "在地圖查看這個公園";
      actions.appendChild(map);
    }
    root.appendChild(actions);
  }

  async function load() {
    const id = new URLSearchParams(location.search).get("id") || "";
    const demo = S.demoById(id);
    if (demo) {
      let approved = [];
      if (S.config().supabaseUrl && S.config().supabaseAnonKey) {
        try { approved = await S.fetchApprovedStories(); } catch (error) { approved = []; }
      }
      if (approved.length) {
        root.hidden = true;
        missing.hidden = false;
        S.text(missing, "示範故事已隱藏。請返回故事列表閱讀已公開的故事。");
        return;
      }
      render(demo);
      return;
    }
    if (!id || !S.config().supabaseUrl || !S.config().supabaseAnonKey) {
      root.hidden = true;
      missing.hidden = false;
      S.text(missing, "找不到這個故事。");
      return;
    }
    try {
      const story = await S.fetchApprovedStory(id);
      if (!story) {
        root.hidden = true;
        missing.hidden = false;
        S.text(missing, "這個故事尚未公開，或並不存在。");
        return;
      }
      render(story);
    } catch (error) {
      root.hidden = true;
      missing.hidden = false;
      S.text(missing, "暫時未能讀取故事。");
    }
  }

  load();
})();
