(function () {
  const S = window.DendroStories;
  const banner = document.getElementById("setup-banner");
  const loginPanel = document.getElementById("login-panel");
  const adminPanel = document.getElementById("admin-panel");
  const status = document.getElementById("admin-status");
  const list = document.getElementById("admin-list");
  let client = null;

  function show(message) {
    S.text(status, message || "");
  }

  async function ensureAdmin() {
    const sessionResult = await client.auth.getSession();
    const session = sessionResult.data && sessionResult.data.session;
    if (!session) return false;
    const check = await client.from("admin_users").select("user_id").eq("user_id", session.user.id).maybeSingle();
    return Boolean(check.data && check.data.user_id);
  }

  function field(labelText, value) {
    const wrap = document.createElement("p");
    wrap.className = "story-meta";
    S.text(wrap, labelText + value);
    return wrap;
  }

  async function loadPending() {
    S.clear(list);
    const result = await client.from("stories").select("*").eq("status", "pending").order("created_at", { ascending: false });
    if (result.error) {
      show("未能讀取待審投稿。");
      return;
    }
    if (!result.data.length) {
      show("目前沒有待審投稿。");
      return;
    }
    show("");
    result.data.forEach(function (story) {
      const item = document.createElement("article");
      item.className = "admin-item";
      const title = document.createElement("h2");
      S.text(title, story.title);
      item.appendChild(title);
      item.appendChild(field("樹木：", story.tree_name));
      item.appendChild(field("地點：", story.location));
      item.appendChild(field("投稿者：", story.contributor_name + " · " + story.contributor_role));
      const body = document.createElement("textarea");
      body.value = story.content;
      body.setAttribute("aria-label", "故事內容");
      item.appendChild(body);
      const titleInput = document.createElement("input");
      titleInput.value = story.title;
      titleInput.setAttribute("aria-label", "故事標題");
      item.appendChild(titleInput);
      if (story.photo_path) {
        const photoNote = document.createElement("p");
        photoNote.className = "story-meta";
        S.text(photoNote, "照片路徑：" + story.photo_path);
        item.appendChild(photoNote);
        client.storage.from("story-photos").createSignedUrl(story.photo_path, 120).then(function (signed) {
          if (!signed.data || !signed.data.signedUrl) return;
          const img = document.createElement("img");
          img.className = "story-photo";
          img.src = signed.data.signedUrl;
          img.alt = "待審照片";
          item.appendChild(img);
        });
      }
      if (story.youtube_url) item.appendChild(field("YouTube：", story.youtube_url));
      const actions = document.createElement("div");
      actions.className = "admin-actions";
      const save = document.createElement("button");
      save.type = "button";
      save.className = "btn btn-secondary";
      save.textContent = "儲存文字";
      save.addEventListener("click", async function () {
        const update = await client.from("stories").update({
          title: titleInput.value.trim(),
          content: body.value.trim()
        }).eq("id", story.id);
        show(update.error ? "未能儲存文字。" : "已儲存文字。");
      });
      const approve = document.createElement("button");
      approve.type = "button";
      approve.className = "btn btn-primary";
      approve.textContent = "通過";
      approve.addEventListener("click", async function () {
        let photoPath = story.photo_path;
        if (photoPath && photoPath.indexOf("pending/") === 0) {
          const nextPath = "approved/" + story.id + "/" + photoPath.split("/").pop();
          const moved = await client.storage.from("story-photos").move(photoPath, nextPath);
          if (moved.error) {
            show("未能公開照片，故事尚未通過。");
            return;
          }
          photoPath = nextPath;
        }
        const update = await client.from("stories").update({
          status: "approved",
          title: titleInput.value.trim(),
          content: body.value.trim(),
          photo_path: photoPath
        }).eq("id", story.id);
        if (update.error) show("未能通過這則投稿。");
        else loadPending();
      });
      const reject = document.createElement("button");
      reject.type = "button";
      reject.className = "btn btn-secondary";
      reject.textContent = "拒絕";
      reject.addEventListener("click", async function () {
        const update = await client.from("stories").update({ status: "rejected" }).eq("id", story.id);
        if (update.error) show("未能拒絕這則投稿。");
        else loadPending();
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "btn btn-danger";
      remove.textContent = "刪除";
      remove.addEventListener("click", async function () {
        if (story.photo_path) await client.storage.from("story-photos").remove([story.photo_path]);
        const deleted = await client.from("stories").delete().eq("id", story.id);
        if (deleted.error) show("未能刪除這則投稿。");
        else loadPending();
      });
      actions.appendChild(save);
      actions.appendChild(approve);
      actions.appendChild(reject);
      actions.appendChild(remove);
      item.appendChild(actions);
      list.appendChild(item);
    });
  }

  async function enterAdmin() {
    const allowed = await ensureAdmin();
    if (!allowed) {
      loginPanel.hidden = false;
      adminPanel.hidden = true;
      show("這個帳戶沒有管理員權限。");
      await client.auth.signOut();
      return;
    }
    loginPanel.hidden = true;
    adminPanel.hidden = false;
    await loadPending();
  }

  document.getElementById("login-panel").addEventListener("submit", async function (event) {
    event.preventDefault();
    if (!client) return;
    const email = document.getElementById("admin-email").value.trim();
    const password = document.getElementById("admin-password").value;
    const result = await client.auth.signInWithPassword({ email: email, password: password });
    if (result.error) {
      show("登入失敗。請檢查電郵和密碼。");
      return;
    }
    await enterAdmin();
  });

  document.getElementById("logout-btn").addEventListener("click", async function () {
    if (client) await client.auth.signOut();
    adminPanel.hidden = true;
    loginPanel.hidden = false;
    show("已登出。");
  });

  function renderLocalStory(story) {
    const item = document.createElement("article");
    item.className = "admin-item";
    const badge = document.createElement("span");
    badge.className = "demo-badge";
    badge.textContent = "示範模式";
    item.appendChild(badge);
    const title = document.createElement("h2");
    S.text(title, story.title);
    item.appendChild(title);
    item.appendChild(field("樹木：", story.tree_name));
    item.appendChild(field("地點：", story.location));
    item.appendChild(field("投稿者：", story.contributor_name + " · " + story.contributor_role));
    const titleInput = document.createElement("input");
    titleInput.value = story.title;
    titleInput.setAttribute("aria-label", "故事標題");
    item.appendChild(titleInput);
    const body = document.createElement("textarea");
    body.value = story.content;
    body.setAttribute("aria-label", "故事內容");
    item.appendChild(body);
    if (story.photo_blob) {
      const img = document.createElement("img");
      img.className = "story-photo";
      img.src = window.DendroDemoStore.photoUrl(story);
      img.alt = "待審照片";
      item.appendChild(img);
    }
    if (story.youtube_url) item.appendChild(field("YouTube：", story.youtube_url));
    const actions = document.createElement("div");
    actions.className = "admin-actions";
    const save = document.createElement("button");
    save.type = "button";
    save.className = "btn btn-secondary";
    save.textContent = "儲存文字";
    save.addEventListener("click", async function () {
      try {
        await window.DendroDemoStore.updateStory(story.id, {
          title: titleInput.value.trim(),
          content: body.value.trim()
        });
        show("已儲存文字。這只改動此裝置上的示範資料。");
      } catch (error) {
        show("未能儲存文字。");
      }
    });
    const approve = document.createElement("button");
    approve.type = "button";
    approve.className = "btn btn-primary";
    approve.textContent = "通過";
    approve.addEventListener("click", async function () {
      try {
        await window.DendroDemoStore.updateStory(story.id, {
          status: "approved",
          title: titleInput.value.trim(),
          content: body.value.trim()
        });
        await loadLocalPending();
      } catch (error) {
        show("未能通過這則示範投稿。");
      }
    });
    const reject = document.createElement("button");
    reject.type = "button";
    reject.className = "btn btn-secondary";
    reject.textContent = "拒絕";
    reject.addEventListener("click", async function () {
      try {
        await window.DendroDemoStore.updateStory(story.id, { status: "rejected" });
        await loadLocalPending();
      } catch (error) {
        show("未能拒絕這則示範投稿。");
      }
    });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "btn btn-danger";
    remove.textContent = "刪除";
    remove.addEventListener("click", async function () {
      try {
        await window.DendroDemoStore.deleteStory(story.id);
        await loadLocalPending();
      } catch (error) {
        show("未能刪除這則示範投稿。");
      }
    });
    actions.appendChild(save);
    actions.appendChild(approve);
    actions.appendChild(reject);
    actions.appendChild(remove);
    item.appendChild(actions);
    return item;
  }

  async function loadLocalPending() {
    S.clear(list);
    const pending = await window.DendroDemoStore.listByStatus("pending");
    if (!pending.length) {
      show("目前沒有待審的示範投稿。");
      return;
    }
    show("");
    pending.forEach(function (story) {
      list.appendChild(renderLocalStory(story));
    });
  }

  async function startDemo() {
    banner.hidden = false;
    S.text(banner, "示範模式：投稿只儲存在此裝置");
    S.text(document.getElementById("admin-lead"), "這是模擬審核，沒有真正的登入保護。資料只存在此裝置，不會送到網上。");
    document.getElementById("demo-admin-note").hidden = false;
    document.getElementById("logout-btn").hidden = true;
    document.getElementById("reset-demo-btn").hidden = false;
    loginPanel.hidden = true;
    adminPanel.hidden = false;
    document.getElementById("reset-demo-btn").addEventListener("click", async function () {
      const ok = window.confirm("這會清除此裝置上的示範投稿，並還原預設待審故事。遊戲進度不會受影響。");
      if (!ok) return;
      try {
        await window.DendroDemoStore.resetDemo();
        await loadLocalPending();
        show("已重設示範資料。");
      } catch (error) {
        show("未能重設示範資料。");
      }
    });
    try {
      await loadLocalPending();
    } catch (error) {
      show("未能讀取此裝置的示範投稿。");
    }
  }

  async function start() {
    if (S.isDemoMode()) {
      await startDemo();
      return;
    }
    const cfg = S.config();
    if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) {
      banner.hidden = false;
      S.text(banner, "投稿功能設定中");
      loginPanel.hidden = true;
      adminPanel.hidden = true;
      return;
    }
    banner.hidden = true;
    if (!window.supabase || !window.supabase.createClient) {
      await new Promise(function (resolve, reject) {
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
        script.onload = resolve;
        script.onerror = function () { reject(new Error("supabase")); };
        document.head.appendChild(script);
      }).catch(function () {});
    }
    if (!window.supabase || !window.supabase.createClient) {
      show("未能載入登入元件。");
      return;
    }
    client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
    const sessionResult = await client.auth.getSession();
    if (sessionResult.data && sessionResult.data.session) await enterAdmin();
  }

  start();
})();
