(function (root) {
  const DB_NAME = "dendro_stories_demo";
  const DB_VERSION = 1;
  const STORE = "stories";
  const SEED_KEY = "dendro_stories_demo_seeded";
  const SEED_VERSION = "2";
  const SEED_IDS = ["demo-pending-elder", "demo-pending-student-interview", "demo-pending-resident", "demo-pending-student"];
  const GAME_KEYS = ["dendro_hunter_save", "dendro_hunter_puzzle"];
  const PHOTO_EDGE = 1280;
  const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

  const SEEDS = [
    {
      id: "demo-pending-elder",
      title: "木棉樹下的午後",
      content: "陳婆婆說，以前住在附近時，午後常到九龍公園走走。木棉樹下有一張石椅，夏天她會坐在樹蔭裡，看孩子在旁邊玩。\n\n她記得花開的時候，地上總有幾朵橙紅的木棉花。她會撿一朵回家，放在窗邊，過幾天才捨得丟掉。",
      tree_name: "木棉",
      tree_key: "九龍公園|木棉",
      location: "九龍公園",
      contributor_name: "陳婆婆",
      contributor_role: "長者",
      story_type: "個人經歷",
      status: "pending",
      created_at: "2026-12-10T00:00:00.000Z"
    },
    {
      id: "demo-pending-student-interview",
      title: "阿伯記得的鳳凰木",
      content: "阿晴把一次訪問整理成短文。受訪的街坊阿伯說，香港動植物公園裡有一棵鳳凰木，夏天開花時像一把大紅傘。\n\n他小時候會和朋友在樹下乘涼，比賽誰先找到落下來的豆莢。阿晴把這些話寫下來，希望之後可以再聽他多講一些公園裡的樹。",
      tree_name: "鳳凰木",
      tree_key: "香港動植物公園|鳳凰木",
      location: "香港動植物公園",
      contributor_name: "阿晴",
      contributor_role: "學生代受訪者整理故事",
      story_type: "社區歷史",
      status: "pending",
      created_at: "2026-12-11T00:00:00.000Z"
    },
    {
      id: "demo-pending-resident",
      title: "回家路上的細葉榕",
      content: "阿明每天經過香港公園，都會看見路口那棵細葉榕。樹冠很大，下雨時他會在樹下停一停，等雨小一點再走。\n\n他說這棵樹像一個記號，看見它就知道快到家了。週末有空，他也會帶家人來這裡坐一會兒。",
      tree_name: "榕樹(細葉榕)",
      tree_key: "香港公園|榕樹(細葉榕)",
      location: "香港公園",
      contributor_name: "阿明",
      contributor_role: "居民／街坊",
      story_type: "個人經歷",
      status: "pending",
      created_at: "2026-12-12T00:00:00.000Z"
    },
    {
      id: "demo-pending-student",
      title: "洋紫荊的葉子和花",
      content: "小晴在維多利亞公園做觀察筆記。她先看洋紫荊的葉子，兩邊像蝴蝶翅膀，再看看枝上還有沒有花。\n\n她把葉子的形狀畫下來，又寫下花瓣的顏色。老師說，下次可以比較同一棵樹在早上和下午的樣子。",
      tree_name: "洋紫荊",
      tree_key: "維多利亞公園|洋紫荊",
      location: "維多利亞公園",
      contributor_name: "小晴",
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

  function isSeedRecord(story) {
    return Boolean(story && (story.seeded || SEED_IDS.indexOf(story.id) !== -1));
  }

  async function ensureSeeded() {
    const existing = await getAll();
    if (localStorage.getItem(SEED_KEY) === SEED_VERSION) return existing;
    await withStore("readwrite", function (store) {
      existing.forEach(function (story) {
        if (isSeedRecord(story)) store.delete(story.id);
      });
      SEEDS.forEach(function (seed) { store.put(cloneSeed(seed)); });
      return Promise.resolve();
    });
    localStorage.setItem(SEED_KEY, SEED_VERSION);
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
    if (!current) throw new Error("找不到這則投稿。");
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
    localStorage.setItem(SEED_KEY, SEED_VERSION);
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
