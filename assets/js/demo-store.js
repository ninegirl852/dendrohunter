(function (root) {
  const DB_NAME = "dendro_stories_demo";
  const DB_VERSION = 1;
  const STORE = "stories";
  const SEED_KEY = "dendro_stories_demo_seeded";
  const GAME_KEYS = ["dendro_hunter_save", "dendro_hunter_puzzle"];
  const PHOTO_EDGE = 1280;
  const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

  const SEEDS = [
    {
      id: "demo-pending-elder",
      title: "示範投稿：樹蔭下的舊長椅",
      content: "這是一則預設的示範投稿，不是真實居民故事。人物、地點和情節都是虛構的。\n\n故事假設一位長者記得公園長椅旁有一棵大樹，夏天時樹蔭剛好蓋住整張椅子。這段文字只用來示範審核區怎樣顯示長者身份的投稿。",
      tree_name: "示範樹種：大葉樹",
      tree_key: "",
      location: "示範地點：虛構的社區小公園",
      contributor_name: "示範長者",
      contributor_role: "長者",
      story_type: "童年回憶",
      status: "pending",
      created_at: "2026-12-10T00:00:00.000Z"
    },
    {
      id: "demo-pending-student-interview",
      title: "示範投稿：學生整理的樹木筆記",
      content: "這是一則預設的示範投稿，用來示範「學生代受訪者整理故事」。內容完全虛構，沒有真實訪問，也沒有真實姓名。\n\n故事假設學生把一段關於落葉的課堂筆記整理成短文。它不會當成已收集的社區回憶。",
      tree_name: "示範樹種：紅葉樹",
      tree_key: "",
      location: "示範地點：虛構校園旁的樹蔭",
      contributor_name: "示範學生整理",
      contributor_role: "學生代受訪者整理故事",
      story_type: "社區歷史",
      status: "pending",
      created_at: "2026-12-11T00:00:00.000Z"
    },
    {
      id: "demo-pending-resident",
      title: "示範投稿：回家路上的樹",
      content: "這是一則預設的示範投稿，不是真實街坊投稿。情節是虛構的。\n\n故事假設一位居民把每天經過的一棵樹當成回家的記號。這則內容只用來示範居民身份的待審投稿。",
      tree_name: "示範樹種：圓葉樹",
      tree_key: "香港公園|洋紫荊",
      location: "香港公園",
      contributor_name: "示範街坊",
      contributor_role: "居民／街坊",
      story_type: "個人經歷",
      status: "pending",
      created_at: "2026-12-12T00:00:00.000Z"
    },
    {
      id: "demo-pending-student",
      title: "示範投稿：自然課的葉片觀察",
      content: "這是一則預設的示範投稿，內容完全虛構。\n\n故事假設一班學生在自然課上記下葉片顏色怎樣改變。他們沒有訪問任何人。這則內容只用來示範學生身份的待審投稿。",
      tree_name: "示範樹種：觀察樹",
      tree_key: "",
      location: "示範地點：虛構校園花圃",
      contributor_name: "示範學生",
      contributor_role: "學生",
      story_type: "樹木觀察",
      status: "pending",
      created_at: "2026-12-13T00:00:00.000Z"
    }
  ];

  function openDb() {
    return new Promise(function (resolve, reject) {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = function () {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: "id" });
        }
      };
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function () { reject(request.error || new Error("未能打開此裝置的示範資料庫。")); };
    });
  }

  function requestToPromise(request) {
    return new Promise(function (resolve, reject) {
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function () { reject(request.error || new Error("示範資料讀寫失敗。")); };
    });
  }

  async function withStore(mode, work) {
    const db = await openDb();
    try {
      const tx = db.transaction(STORE, mode);
      const store = tx.objectStore(STORE);
      const result = await work(store);
      await new Promise(function (resolve, reject) {
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error || new Error("示範資料讀寫失敗。")); };
        tx.onabort = function () { reject(tx.error || new Error("示範資料讀寫失敗。")); };
      });
      return result;
    } finally {
      db.close();
    }
  }

  function cloneSeed(seed) {
    return {
      id: seed.id,
      title: seed.title,
      content: seed.content,
      tree_name: seed.tree_name,
      tree_key: seed.tree_key,
      location: seed.location,
      contributor_name: seed.contributor_name,
      contributor_role: seed.contributor_role,
      story_type: seed.story_type,
      youtube_url: "",
      youtube_video_id: "",
      video_type: "",
      status: "pending",
      localDemo: true,
      seeded: true,
      photo_blob: null,
      created_at: seed.created_at,
      updated_at: seed.created_at
    };
  }

  async function getAll() {
    return withStore("readonly", function (store) {
      return requestToPromise(store.getAll());
    });
  }

  async function ensureSeeded() {
    const existing = await getAll();
    if (localStorage.getItem(SEED_KEY) === "1" && existing.length) return existing;
    if (localStorage.getItem(SEED_KEY) === "1" && !existing.length) return existing;
    if (!existing.length) {
      await withStore("readwrite", function (store) {
        SEEDS.forEach(function (seed) { store.put(cloneSeed(seed)); });
        return Promise.resolve();
      });
    }
    localStorage.setItem(SEED_KEY, "1");
    return getAll();
  }

  function newId() {
    if (root.crypto && crypto.randomUUID) return "local-" + crypto.randomUUID();
    return "local-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  }

  async function addPending(story, photoBlob) {
    await ensureSeeded();
    const record = {
      id: newId(),
      title: story.title,
      content: story.content,
      tree_name: story.tree_name,
      tree_key: story.tree_key || "",
      location: story.location,
      contributor_name: story.contributor_name,
      contributor_role: story.contributor_role,
      story_type: story.story_type,
      youtube_url: story.youtube_url || "",
      youtube_video_id: story.youtube_video_id || "",
      video_type: story.video_type || "",
      status: "pending",
      localDemo: true,
      seeded: false,
      photo_blob: photoBlob || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    await withStore("readwrite", function (store) {
      return requestToPromise(store.put(record));
    });
    return record;
  }

  async function getStory(id) {
    await ensureSeeded();
    return withStore("readonly", function (store) {
      return requestToPromise(store.get(id));
    });
  }

  async function listByStatus(status) {
    const rows = await ensureSeeded();
    return rows.filter(function (story) { return story.status === status; })
      .sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
  }

  async function updateStory(id, patch) {
    const current = await getStory(id);
    if (!current) throw new Error("找不到這則示範投稿。");
    const next = Object.assign({}, current, patch, { updated_at: new Date().toISOString() });
    await withStore("readwrite", function (store) {
      return requestToPromise(store.put(next));
    });
    return next;
  }

  async function deleteStory(id) {
    await withStore("readwrite", function (store) {
      return requestToPromise(store.delete(id));
    });
  }

  async function resetDemo() {
    const preserved = {};
    GAME_KEYS.forEach(function (key) {
      preserved[key] = localStorage.getItem(key);
    });
    await withStore("readwrite", function (store) {
      return requestToPromise(store.clear());
    });
    localStorage.removeItem(SEED_KEY);
    await withStore("readwrite", function (store) {
      SEEDS.forEach(function (seed) { store.put(cloneSeed(seed)); });
      return Promise.resolve();
    });
    localStorage.setItem(SEED_KEY, "1");
    GAME_KEYS.forEach(function (key) {
      if (preserved[key] == null) localStorage.removeItem(key);
      else localStorage.setItem(key, preserved[key]);
    });
  }

  function compressPhoto(file) {
    if (!file) return Promise.resolve(null);
    if (PHOTO_TYPES.indexOf(file.type) === -1) {
      return Promise.reject(new Error("照片只接受 JPG、PNG 或 WebP。"));
    }
    if (file.size > 2 * 1024 * 1024) {
      return Promise.reject(new Error("照片不可超過 2 MB。"));
    }
    return new Promise(function (resolve, reject) {
      const url = URL.createObjectURL(file);
      const image = new Image();
      image.onload = function () {
        const scale = Math.min(1, PHOTO_EDGE / Math.max(image.naturalWidth, image.naturalHeight));
        const width = Math.max(1, Math.round(image.naturalWidth * scale));
        const height = Math.max(1, Math.round(image.naturalHeight * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, width, height);
        canvas.toBlob(function (blob) {
          URL.revokeObjectURL(url);
          if (!blob) reject(new Error("未能壓縮照片。"));
          else resolve(blob);
        }, "image/jpeg", 0.82);
      };
      image.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error("未能讀取照片。"));
      };
      image.src = url;
    });
  }

  function photoUrl(story) {
    if (!story || !story.photo_blob) return "";
    return URL.createObjectURL(story.photo_blob);
  }

  root.DendroDemoStore = {
    DB_NAME: DB_NAME,
    SEED_KEY: SEED_KEY,
    ensureSeeded: ensureSeeded,
    addPending: addPending,
    getStory: getStory,
    listByStatus: listByStatus,
    updateStory: updateStory,
    deleteStory: deleteStory,
    resetDemo: resetDemo,
    compressPhoto: compressPhoto,
    photoUrl: photoUrl
  };
})(window);
