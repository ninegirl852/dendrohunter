(function (root) {
  const DB_NAME = "dendro_tree_watch";
  const DB_VERSION = 1;
  const STORE = "records";
  const SEED_KEY = "dendro_tree_watch_seeded";
  const MINE_KEY = "dendro_tree_watch_mine";
  const SEED_VERSION = "1";
  const PHOTO_EDGE = 1280;
  const PHOTO_MAX_BYTES = 450 * 1024;
  const SOURCE_MAX_BYTES = 8 * 1024 * 1024;
  const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
  const PROTECTED_KEYS = [
    "dendro_hunter_save",
    "dendro_hunter_puzzle",
    "dendro_school_rewards",
    "dendro_stories_demo_seeded",
    "dendro_home_lang"
  ];

  const SEEDS = [
    {
      id: "watch-seed-bauhinia",
      kind: "scenery",
      title: "維多利亞公園花徑上的洋紫荊",
      location: "維多利亞公園",
      tree_name: "洋紫荊",
      content: "午後沿着花徑走，洋紫荊的花開得很齊。粉紅的花瓣落在石階上，旁邊的人停下來拍照。我把這一季的顏色記下來，留給之後再來的時候比較。",
      observed_on: "2026-12-08",
      contributor_role: "居民",
      contributor_name: "阿玲",
      status: "approved",
      illustration: "scenery",
      created_at: "2026-12-08T04:00:00.000Z"
    },
    {
      id: "watch-seed-shade",
      kind: "scenery",
      title: "九龍公園午後的樹蔭",
      location: "九龍公園",
      tree_name: "細葉榕",
      content: "週末的九龍公園很靜。細葉榕把石椅遮住大半，孩子在旁邊的空地上跑。我沒有走近圍欄外的斜坡，只在步道上把樹冠和光影拍下來。",
      observed_on: "2026-12-12",
      contributor_role: "街坊",
      contributor_name: "志明",
      status: "approved",
      illustration: "scenery",
      created_at: "2026-12-12T06:30:00.000Z"
    },
    {
      id: "watch-seed-branch",
      kind: "problem",
      title: "香港公園小徑旁的枯枝",
      location: "香港公園",
      tree_name: "",
      problem_type: "枯枝或折斷樹枝",
      content: "小徑旁邊有一截枯枝垂在樹冠邊緣，看起來已經乾了。我站在步道上遠遠記下位置，沒有走近，也沒有伸手去拉。希望管理這座公園的部門可以再看一看。",
      observed_on: "2026-12-14",
      contributor_role: "教師",
      contributor_name: "陳老師",
      status: "approved",
      illustration: "problem",
      created_at: "2026-12-14T02:10:00.000Z"
    }
  ];

  function config() {
    return root.DENDRO_TREE_WATCH_CONFIG || {};
  }

  function isRemoteReady() {
    const cfg = config();
    return Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
  }

  function openDb() {
    return new Promise(function (resolve, reject) {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = function () {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" });
      };
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function () { reject(request.error || new Error("未能打開此裝置的觀察資料。")); };
    });
  }

  function requestToPromise(request) {
    return new Promise(function (resolve, reject) {
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function () { reject(request.error || new Error("觀察資料讀寫失敗。")); };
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
        tx.onerror = function () { reject(tx.error || new Error("觀察資料讀寫失敗。")); };
        tx.onabort = function () { reject(tx.error || new Error("觀察資料讀寫失敗。")); };
      });
      return result;
    } finally {
      db.close();
    }
  }

  function storageError(error) {
    const name = error && error.name;
    if (name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED") {
      return new Error("此裝置儲存空間不足，投稿未能保存。請刪減照片後再試。");
    }
    return error instanceof Error ? error : new Error("觀察資料讀寫失敗。");
  }

  function readMine() {
    try {
      const parsed = JSON.parse(localStorage.getItem(MINE_KEY) || "[]");
      return Array.isArray(parsed) ? parsed.filter(function (id) { return typeof id === "string"; }) : [];
    } catch (error) {
      return [];
    }
  }

  function writeMine(ids) {
    try {
      localStorage.setItem(MINE_KEY, JSON.stringify(ids));
    } catch (error) {
      throw storageError(error);
    }
  }

  function cloneSeed(seed) {
    return {
      id: seed.id,
      kind: seed.kind,
      title: seed.title,
      location: seed.location,
      tree_name: seed.tree_name || "",
      content: seed.content,
      problem_type: seed.problem_type || "",
      observed_on: seed.observed_on,
      contributor_role: seed.contributor_role,
      contributor_name: seed.contributor_name,
      status: seed.status,
      illustration: seed.illustration,
      photos: [],
      lat: null,
      lng: null,
      gps_source: "",
      seeded: true,
      created_at: seed.created_at,
      updated_at: seed.created_at
    };
  }

  async function getAllLocal() {
    return withStore("readonly", function (store) {
      return requestToPromise(store.getAll());
    });
  }

  async function ensureSeeded() {
    const existing = await getAllLocal();
    let seeded = "";
    try { seeded = localStorage.getItem(SEED_KEY) || ""; } catch (error) { seeded = ""; }
    if (seeded === SEED_VERSION) return existing;
    await withStore("readwrite", function (store) {
      existing.forEach(function (record) {
        if (record && record.seeded) store.delete(record.id);
      });
      SEEDS.forEach(function (seed) { store.put(cloneSeed(seed)); });
      return Promise.resolve();
    });
    try { localStorage.setItem(SEED_KEY, SEED_VERSION); } catch (error) { /* private mode */ }
    return getAllLocal();
  }

  function newId() {
    if (root.crypto && crypto.randomUUID) return "watch-" + crypto.randomUUID();
    return "watch-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  }

  function coarsen(value) {
    if (typeof value !== "number" || !Number.isFinite(value)) return null;
    return Math.round(value * 1000) / 1000;
  }

  function hasReliableGps(record) {
    return Boolean(record && record.gps_source === "user" && typeof record.lat === "number" && typeof record.lng === "number" && Number.isFinite(record.lat) && Number.isFinite(record.lng));
  }

  function publicRecord(record) {
    if (!record) return null;
    const copy = Object.assign({}, record);
    if (hasReliableGps(record)) {
      copy.lat = coarsen(record.lat);
      copy.lng = coarsen(record.lng);
      copy.gps_public = true;
    } else {
      copy.lat = null;
      copy.lng = null;
      copy.gps_public = false;
    }
    return copy;
  }

  function blobToDataUrl(blob) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result || "")); };
      reader.onerror = function () { reject(new Error("未能讀取照片。")); };
      reader.readAsDataURL(blob);
    });
  }

  function canvasToBlob(canvas, type, quality) {
    return new Promise(function (resolve) {
      canvas.toBlob(function (blob) { resolve(blob); }, type, quality);
    });
  }

  async function compressPhoto(file) {
    if (!file) return null;
    if (PHOTO_TYPES.indexOf(file.type) === -1) throw new Error("照片只接受 JPG、PNG 或 WebP。");
    if (file.size > SOURCE_MAX_BYTES) throw new Error("單張照片不可超過 8 MB。");
    const url = URL.createObjectURL(file);
    try {
      const image = await new Promise(function (resolve, reject) {
        const img = new Image();
        img.onload = function () { resolve(img); };
        img.onerror = function () { reject(new Error("未能讀取照片。")); };
        img.src = url;
      });
      const scale = Math.min(1, PHOTO_EDGE / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      let blob = await canvasToBlob(canvas, "image/webp", 0.82);
      if (!blob || blob.type !== "image/webp") blob = await canvasToBlob(canvas, "image/jpeg", 0.82);
      if (blob && blob.size > PHOTO_MAX_BYTES) {
        const tighter = blob.type === "image/webp"
          ? await canvasToBlob(canvas, "image/webp", 0.68)
          : await canvasToBlob(canvas, "image/jpeg", 0.68);
        if (tighter) blob = tighter;
      }
      if (!blob) throw new Error("未能壓縮照片。");
      if (blob.size > PHOTO_MAX_BYTES * 2) throw new Error("照片壓縮後仍然太大，請改用較小的相片。");
      return blob;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function submitLocal(input) {
    await ensureSeeded();
    const photos = [];
    for (let i = 0; i < (input.photos || []).length; i += 1) {
      photos.push(await blobToDataUrl(input.photos[i]));
    }
    const now = new Date().toISOString();
    const record = {
      id: newId(),
      kind: input.kind,
      title: input.title || "",
      location: input.location,
      tree_name: input.tree_name || "",
      content: input.content,
      problem_type: input.problem_type || "",
      observed_on: input.observed_on,
      contributor_role: input.contributor_role || "",
      contributor_name: input.contributor_name || "",
      status: "pending",
      illustration: "",
      photos: photos,
      lat: hasReliableGps(input) ? input.lat : null,
      lng: hasReliableGps(input) ? input.lng : null,
      gps_source: hasReliableGps(input) ? "user" : "",
      seeded: false,
      created_at: now,
      updated_at: now
    };
    try {
      await withStore("readwrite", function (store) {
        return requestToPromise(store.put(record));
      });
      const mine = readMine();
      if (mine.indexOf(record.id) === -1) mine.push(record.id);
      writeMine(mine);
    } catch (error) {
      throw storageError(error);
    }
    return record;
  }

  async function listByStatus(status) {
    if (isRemoteReady()) throw new Error("雲端資料庫尚未接上這個示範頁。");
    const rows = await ensureSeeded();
    return rows.filter(function (record) { return record.status === status; })
      .sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
  }

  async function listApprovedPublic() {
    const rows = await listByStatus("approved");
    return rows.map(publicRecord);
  }

  async function getRecord(id) {
    await ensureSeeded();
    return withStore("readonly", function (store) {
      return requestToPromise(store.get(id));
    });
  }

  async function getPublicRecord(id) {
    const record = await getRecord(id);
    if (!record || record.status !== "approved") return null;
    return publicRecord(record);
  }

  async function listMine() {
    await ensureSeeded();
    const ids = readMine();
    const rows = [];
    for (let i = 0; i < ids.length; i += 1) {
      const record = await getRecord(ids[i]);
      if (record && !record.seeded) rows.push(record);
    }
    return rows.sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
  }

  async function setStatus(id, status) {
    const current = await getRecord(id);
    if (!current) throw new Error("找不到這則觀察。");
    const next = Object.assign({}, current, { status: status, updated_at: new Date().toISOString() });
    try {
      await withStore("readwrite", function (store) {
        return requestToPromise(store.put(next));
      });
    } catch (error) {
      throw storageError(error);
    }
    return next;
  }

  function photoUrl(record, index) {
    if (!record) return "";
    if (record.photos && record.photos[index]) return record.photos[index];
    if (record.illustration === "problem") return "./assets/images/watch-problem.svg";
    if (record.illustration === "scenery" || record.kind === "scenery") return "./assets/images/watch-scenery.svg";
    return "";
  }

  root.DendroTreeWatchStore = {
    DB_NAME: DB_NAME,
    SEED_KEY: SEED_KEY,
    MINE_KEY: MINE_KEY,
    PROTECTED_KEYS: PROTECTED_KEYS,
    isRemoteReady: isRemoteReady,
    ensureSeeded: ensureSeeded,
    compressPhoto: compressPhoto,
    submit: submitLocal,
    listByStatus: listByStatus,
    listApprovedPublic: listApprovedPublic,
    getRecord: getRecord,
    getPublicRecord: getPublicRecord,
    listMine: listMine,
    approve: function (id) { return setStatus(id, "approved"); },
    reject: function (id) { return setStatus(id, "rejected"); },
    photoUrl: photoUrl,
    hasReliableGps: hasReliableGps,
    coarsen: coarsen
  };
})(window);
