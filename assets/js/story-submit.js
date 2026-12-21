(function () {
  const S = window.DendroStories;
  const YT = window.DendroYouTube;
  const form = document.getElementById("story-form");
  const banner = document.getElementById("setup-banner");
  const status = document.getElementById("submit-status");
  const parkSelect = document.getElementById("park-select");
  const treeSelect = document.getElementById("tree-select");
  const treeOther = document.getElementById("tree-other");
  const treeOtherWrap = document.getElementById("tree-other-wrap");
  const locationOther = document.getElementById("location-other");
  const submitBtn = document.getElementById("submit-btn");
  let treeIndex = { parks: [] };

  function setError(id, message) {
    const node = document.getElementById(id);
    if (!node) return;
    node.hidden = !message;
    S.text(node, message || "");
  }

  function fillParks() {
    S.clear(parkSelect);
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "請選擇公園，或在下方自行輸入地點";
    parkSelect.appendChild(placeholder);
    treeIndex.parks.forEach(function (park) {
      const option = document.createElement("option");
      option.value = park.name;
      option.textContent = park.name;
      parkSelect.appendChild(option);
    });
  }

  function fillTrees() {
    const park = treeIndex.parks.find(function (item) { return item.name === parkSelect.value; });
    S.clear(treeSelect);
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = park ? "請選擇樹木" : "請先選擇公園，或選其他／未能確定";
    treeSelect.appendChild(placeholder);
    (park ? park.species : []).forEach(function (name) {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      treeSelect.appendChild(option);
    });
    const other = document.createElement("option");
    other.value = "__other__";
    other.textContent = "其他／未能確定";
    treeSelect.appendChild(other);
  }

  function selectedTreeName() {
    if (treeSelect.value === "__other__") return treeOther.value.trim();
    return treeSelect.value.trim();
  }

  function selectedLocation() {
    return locationOther.value.trim() || parkSelect.value.trim();
  }

  function readPhoto() {
    const input = document.getElementById("photo-input");
    const file = input.files && input.files[0];
    if (!file) return Promise.resolve(null);
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (allowed.indexOf(file.type) === -1) return Promise.reject(new Error("照片只接受 JPG、PNG 或 WebP。"));
    if (file.size > 2 * 1024 * 1024) return Promise.reject(new Error("照片不可超過 2 MB。"));
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function () {
        const result = String(reader.result || "");
        const comma = result.indexOf(",");
        resolve({ type: file.type, data: comma >= 0 ? result.slice(comma + 1) : "" });
      };
      reader.onerror = function () { reject(new Error("未能讀取照片。")); };
      reader.readAsDataURL(file);
    });
  }

  function validate() {
    let ok = true;
    const title = document.getElementById("title-input").value.trim();
    const content = document.getElementById("content-input").value.trim();
    const name = document.getElementById("name-input").value.trim();
    const treeName = selectedTreeName();
    const location = selectedLocation();
    const youtube = YT.parseYouTube(document.getElementById("youtube-input").value);
    setError("title-error", title.length < 2 || title.length > 80 ? "請填寫 2 至 80 字的故事標題。" : "");
    setError("tree-error", !treeName ? "請選擇相關樹木，或選「其他／未能確定」後自行填寫。" : "");
    setError("location-error", !location ? "請選擇公園，或自行輸入地點。" : "");
    setError("content-error", content.length < 20 || content.length > 4000 ? "故事內容請填寫 20 至 4000 字。" : "");
    setError("name-error", !name ? "請填寫顯示名稱，可用暱稱。" : "");
    setError("youtube-error", youtube.ok ? "" : youtube.error);
    const photoInput = document.getElementById("photo-input");
    const photoFile = photoInput.files && photoInput.files[0];
    let photoMessage = "";
    if (photoFile) {
      const allowed = ["image/jpeg", "image/png", "image/webp"];
      if (allowed.indexOf(photoFile.type) === -1) photoMessage = "照片只接受 JPG、PNG 或 WebP。";
      else if (photoFile.size > 2 * 1024 * 1024) photoMessage = "照片不可超過 2 MB。";
    }
    setError("photo-error", photoMessage);
    ["consent-rights", "consent-people", "consent-review", "consent-privacy"].forEach(function (id) {
      if (!document.getElementById(id).checked) ok = false;
    });
    setError("consent-error", ok ? "" : "請確認全部投稿同意事項。");
    if (title.length < 2 || title.length > 80) ok = false;
    if (!treeName || !location || !name) ok = false;
    if (content.length < 20 || content.length > 4000) ok = false;
    if (!youtube.ok) ok = false;
    if (photoMessage) ok = false;
    return ok;
  }

  async function loadIndex() {
    const response = await fetch("./assets/data/tree-index.json");
    if (!response.ok) throw new Error("tree index");
    treeIndex = await response.json();
    fillParks();
    fillTrees();
  }

  function setupTurnstile() {
    const box = document.getElementById("turnstile-box");
    if (!S.isConfigured()) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = function () {
      if (!window.turnstile) return;
      window.turnstile.render("#turnstile-widget", {
        sitekey: S.config().turnstileSiteKey
      });
    };
    document.head.appendChild(script);
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    S.text(status, "");
    if (!validate()) return;
    if (S.isDemoMode()) {
      submitBtn.disabled = true;
      try {
        if (!window.DendroDemoStore) throw new Error("未能使用此裝置的示範儲存。");
        const photoFile = document.getElementById("photo-input").files[0];
        const photoBlob = photoFile ? await window.DendroDemoStore.compressPhoto(photoFile) : null;
        const youtube = YT.parseYouTube(document.getElementById("youtube-input").value);
        const treeName = selectedTreeName();
        const park = parkSelect.value;
        await window.DendroDemoStore.addPending({
          title: document.getElementById("title-input").value.trim(),
          content: document.getElementById("content-input").value.trim(),
          tree_name: treeName,
          tree_key: park && treeSelect.value !== "__other__" ? park + "|" + treeName : "",
          location: selectedLocation(),
          contributor_name: document.getElementById("name-input").value.trim(),
          contributor_role: document.getElementById("role-select").value,
          story_type: document.getElementById("type-select").value,
          youtube_url: youtube.empty ? "" : youtube.url,
          youtube_video_id: youtube.empty ? "" : youtube.videoId,
          video_type: document.getElementById("video-type-select").value
        }, photoBlob);
        form.hidden = true;
        S.text(status, "謝謝你分享故事！（示範模式）投稿已送交此裝置的審核區。");
      } catch (error) {
        S.text(status, error.message || "投稿未能儲存在此裝置。");
        submitBtn.disabled = false;
      }
      return;
    }
    if (!S.isConfigured()) {
      S.text(status, "投稿功能設定中");
      return;
    }
    const tokenInput = document.querySelector("[name='cf-turnstile-response']");
    const token = tokenInput ? tokenInput.value : "";
    if (!token) {
      S.text(status, "請先完成人機驗證。");
      return;
    }
    submitBtn.disabled = true;
    try {
      const photo = await readPhoto();
      const youtube = YT.parseYouTube(document.getElementById("youtube-input").value);
      const treeName = selectedTreeName();
      const park = parkSelect.value;
      const payload = {
        title: document.getElementById("title-input").value.trim(),
        content: document.getElementById("content-input").value.trim(),
        tree_name: treeName,
        tree_key: park && treeSelect.value !== "__other__" ? park + "|" + treeName : "",
        location: selectedLocation(),
        contributor_name: document.getElementById("name-input").value.trim(),
        contributor_role: document.getElementById("role-select").value,
        story_type: document.getElementById("type-select").value,
        youtube_url: youtube.empty ? "" : youtube.url,
        youtube_video_id: youtube.empty ? "" : youtube.videoId,
        video_type: document.getElementById("video-type-select").value,
        turnstileToken: token,
        photo: photo
      };
      const cfg = S.config();
      const response = await fetch(cfg.supabaseUrl.replace(/\/$/, "") + "/functions/v1/submit-story", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: cfg.supabaseAnonKey,
          Authorization: "Bearer " + cfg.supabaseAnonKey
        },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(function () { return {}; });
      if (!response.ok || !result.ok) {
        throw new Error(result.error || "投稿未能送出，請稍後再試。");
      }
      form.hidden = true;
      S.text(status, "謝謝你分享故事！你的投稿已成功送交審核。");
    } catch (error) {
      S.text(status, error.message || "投稿未能送出，請稍後再試。");
      submitBtn.disabled = false;
    }
  });

  parkSelect.addEventListener("change", fillTrees);
  treeSelect.addEventListener("change", function () {
    treeOtherWrap.hidden = treeSelect.value !== "__other__";
  });

  if (S.isDemoMode()) {
    banner.hidden = false;
    S.text(banner, "示範模式：投稿只儲存在此裝置");
  } else if (!S.isConfigured()) {
    banner.hidden = false;
    S.text(banner, "投稿功能設定中");
  } else {
    banner.hidden = true;
  }

  loadIndex().catch(function () {
    S.text(status, "未能載入樹木清單。仍可選擇「其他／未能確定」。");
    fillTrees();
  });
  setupTurnstile();
})();
