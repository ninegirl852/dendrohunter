(function (root) {
  const INFO_URL = "./hong-kong-park-tree-info.json";
  const INDEX_URL = "./assets/data/tree-index.json";
  const QA_URL = "./assets/data/xiaozi-qa.json";
  const QUIZ_URL = "./assets/data/tree-school-quiz.json";
  const REWARD_KEY = "dendro_school_rewards";
  const PRIORITY = ["洋紫荊", "榕樹(細葉榕)", "木棉", "樟", "鳳凰木", "黃槐決明(黃槐)"];
  const TREE_PHOTOS = {
    "洋紫荊": "./assets/images/school-tree-bauhinia-x-blakeana.jpg",
    "榕樹(細葉榕)": "./assets/images/school-tree-ficus-microcarpa.jpg",
    "木棉": "./assets/images/school-tree-bombax-ceiba.jpg",
    "樟": "./assets/images/school-tree-cinnamomum-camphora.jpg",
    "鳳凰木": "./assets/images/school-tree-delonix-regia.jpg",
    "黃槐決明(黃槐)": "./assets/images/school-tree-senna-surattensis.jpg"
  };
  const PENDING = "待補充";

  function text(node, value) {
    if (node) node.textContent = value == null ? "" : String(value);
  }

  function shown(value) {
    const clean = String(value == null ? "" : value).trim();
    return clean || PENDING;
  }

  function isPending(species) {
    return ["scientific", "leaf", "flower", "fruit", "bark"].some(function (key) {
      return !String(species[key] || "").trim();
    }) || !(species.sources && species.sources.length);
  }

  async function loadJson(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error("未能載入 " + url);
    return response.json();
  }

  function canonical(info, name) {
    const raw = String(name || "").trim();
    if (!raw) return "";
    if (info.aliases && info.aliases[raw]) return info.aliases[raw];
    return raw;
  }

  function findSpecies(info, name) {
    const key = canonical(info, name);
    return (info.species || []).find(function (item) { return item.chinese === key; }) || null;
  }

  function mapName(info, species) {
    return species.chinese;
  }

  function hasMapSpecies(index, name) {
    return Boolean(index && Array.isArray(index.species) && index.species.indexOf(name) !== -1);
  }

  function treePhoto(name) {
    const src = TREE_PHOTOS[String(name || "").trim()];
    if (!src) return null;
    return { src: src, alt: String(name).trim() };
  }

  function fillTreeIllust(node, name) {
    if (!node) return;
    const photo = treePhoto(name);
    node.replaceChildren();
    if (!photo) {
      node.className = "tree-illust";
      node.setAttribute("aria-hidden", "true");
      return;
    }
    node.className = "tree-illust has-photo";
    node.removeAttribute("aria-hidden");
    const img = document.createElement("img");
    img.src = photo.src;
    img.alt = photo.alt;
    node.appendChild(img);
  }

  function readRewards() {
    try {
      const parsed = JSON.parse(localStorage.getItem(REWARD_KEY) || "null");
      if (!parsed || typeof parsed !== "object") return { badges: [], seeds: 0, bestScore: 0, lastScore: 0, attempts: 0, total: 0 };
      return {
        badges: Array.isArray(parsed.badges) ? parsed.badges : [],
        seeds: Number(parsed.seeds) || 0,
        bestScore: Number(parsed.bestScore) || 0,
        lastScore: Number(parsed.lastScore) || 0,
        attempts: Number(parsed.attempts) || 0,
        total: Number(parsed.total) || 0
      };
    } catch (error) {
      return { badges: [], seeds: 0, bestScore: 0, lastScore: 0, attempts: 0, total: 0 };
    }
  }

  function saveQuizResult(score, total) {
    const current = readRewards();
    const badges = current.badges.slice();
    if (badges.indexOf("樹木知識學員") === -1) badges.push("樹木知識學員");
    if (score === 3 && total === 3 && badges.indexOf("樹木觀察能手") === -1) badges.push("樹木觀察能手");
    const best = Math.max(current.bestScore, score);
    const next = {
      badges: badges,
      seeds: best,
      bestScore: best,
      lastScore: score,
      total: score > current.bestScore || !current.total ? total : current.total,
      attempts: current.attempts + 1,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(REWARD_KEY, JSON.stringify(next));
    return next;
  }

  root.DendroSchool = {
    INFO_URL: INFO_URL,
    INDEX_URL: INDEX_URL,
    QA_URL: QA_URL,
    QUIZ_URL: QUIZ_URL,
    REWARD_KEY: REWARD_KEY,
    PRIORITY: PRIORITY,
    PENDING: PENDING,
    text: text,
    shown: shown,
    isPending: isPending,
    loadJson: loadJson,
    canonical: canonical,
    findSpecies: findSpecies,
    mapName: mapName,
    hasMapSpecies: hasMapSpecies,
    treePhoto: treePhoto,
    fillTreeIllust: fillTreeIllust,
    readRewards: readRewards,
    saveQuizResult: saveQuizResult
  };
})(window);
