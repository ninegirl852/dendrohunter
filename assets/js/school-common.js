(function (root) {
  const INFO_URL = "./hong-kong-park-tree-info.json";
  const INDEX_URL = "./assets/data/tree-index.json";
  const QA_URL = "./assets/data/xiaozi-qa.json";
  const QUIZ_URL = "./assets/data/tree-school-quiz.json";
  const REWARD_KEY = "dendro_school_rewards";
  const PRIORITY = ["洋紫荊", "榕樹(細葉榕)", "木棉", "樟", "鳳凰木", "黃槐決明(黃槐)"];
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
    readRewards: readRewards,
    saveQuizResult: saveQuizResult
  };
})(window);
