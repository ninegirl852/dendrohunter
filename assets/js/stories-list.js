(function () {
  const S = window.DendroStories;
  const grid = document.getElementById("story-grid");
  const empty = document.getElementById("story-empty");
  const banner = document.getElementById("setup-banner");
  const search = document.getElementById("story-search");
  const treeFilter = document.getElementById("filter-tree");
  const locationFilter = document.getElementById("filter-location");
  const typeFilter = document.getElementById("filter-type");
  let stories = [];
  let showingDemo = false;

  function fillSelect(select, values, allLabel) {
    S.clear(select);
    const all = document.createElement("option");
    all.value = "";
    all.textContent = allLabel;
    select.appendChild(all);
    values.forEach(function (value) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });
  }

  function unique(list, key) {
    return Array.from(new Set(list.map(function (item) { return item[key]; }).filter(Boolean))).sort();
  }

  function matches(story) {
    const q = search.value.trim().toLowerCase();
    const hay = [story.title, story.content, story.tree_name, story.location, story.contributor_name].join(" ").toLowerCase();
    if (q && hay.indexOf(q) === -1) return false;
    if (treeFilter.value && story.tree_name !== treeFilter.value) return false;
    if (locationFilter.value && story.location !== locationFilter.value) return false;
    if (typeFilter.value && story.story_type !== typeFilter.value) return false;
    return true;
  }

  function render() {
    const visible = stories.filter(matches);
    S.clear(grid);
    empty.hidden = visible.length > 0;
    visible.forEach(function (story) {
      const card = document.createElement("a");
      card.className = "story-card";
      card.href = "./story.html?id=" + encodeURIComponent(story.id);
      const photo = S.publicPhotoUrl(story);
      if (photo) {
        const img = document.createElement("img");
        img.src = photo;
        img.alt = "";
        card.appendChild(img);
      } else {
        const cover = document.createElement("div");
        cover.className = "story-cover";
        cover.setAttribute("aria-hidden", "true");
        card.appendChild(cover);
      }
      const body = document.createElement("div");
      body.className = "story-card-body";
      if (story.demo || story.localDemo) {
        const badge = document.createElement("span");
        badge.className = "demo-badge";
        badge.textContent = story.localDemo ? "示範模式" : "示範";
        body.appendChild(badge);
      }
      const title = document.createElement("h2");
      S.text(title, story.title);
      const summary = document.createElement("p");
      S.text(summary, S.excerpt(story.content, 72));
      const meta = document.createElement("p");
      meta.className = "story-meta";
      S.text(meta, [story.tree_name, story.location, story.contributor_name, story.contributor_role, S.formatDate(story.created_at)].filter(Boolean).join(" · "));
      body.appendChild(title);
      body.appendChild(summary);
      body.appendChild(meta);
      if (story.youtube_video_id) {
        const video = document.createElement("span");
        video.className = "video-badge";
        video.textContent = "附有影片";
        body.appendChild(video);
      }
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  async function load() {
    if (S.isDemoMode()) {
      banner.hidden = false;
      S.text(banner, "示範模式：投稿只儲存在此裝置");
    } else if (!S.isConfigured()) {
      banner.hidden = false;
      S.text(banner, "投稿功能設定中。現在可以先閱讀清楚標示的示範故事。");
    } else {
      banner.hidden = true;
    }
    let approved = [];
    if (S.isDemoMode() && window.DendroDemoStore) {
      try {
        approved = (await window.DendroDemoStore.listByStatus("approved")).map(function (story) {
          story.photo_url = window.DendroDemoStore.photoUrl(story);
          return story;
        });
      } catch (error) {
        approved = [];
      }
    } else if (S.config().supabaseUrl && S.config().supabaseAnonKey) {
      try {
        approved = await S.fetchApprovedStories();
      } catch (error) {
        approved = [];
      }
    }
    if (approved.length) {
      stories = approved;
      showingDemo = false;
    } else {
      stories = (window.DENDRO_DEMO_STORIES || []).slice();
      showingDemo = true;
    }
    fillSelect(treeFilter, unique(stories, "tree_name"), "全部樹木");
    fillSelect(locationFilter, unique(stories, "location"), "全部地點");
    fillSelect(typeFilter, S.STORY_TYPES, "全部類型");
    S.text(empty, showingDemo ? "沒有符合的示範故事。" : "沒有符合的故事。");
    render();
  }

  [search, treeFilter, locationFilter, typeFilter].forEach(function (node) {
    node.addEventListener("input", render);
    node.addEventListener("change", render);
  });
  load();
})();
