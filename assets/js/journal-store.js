(function (root) {
  const SAVE_KEY = "dendro_hunter_save";
  const QUEST_KEY = "dendro_journal_quests";
  const SCHOOL_KEY = "dendro_school_rewards";
  const STAGE_ICONS = ["🌱", "🌿", "🪴", "🌳", "🌲"];
  const STAGE_NAMES = ["幼苗", "小樹苗", "成長期", "大樹", "巨木"];

  const QUESTS = [
    { id: "tree-checkin", period: "daily", title: "為一棵樹打卡", detail: "在探索地圖靠近樹木 15 公尺內打卡。", target: 1, reward: 1, href: "./explorer.html" },
    { id: "school-quiz", period: "daily", title: "完成一次學堂問答", detail: "在 AI 樹木學堂做完一回知識挑戰。", target: 1, reward: 1, href: "./school-quiz.html" },
    { id: "watch-scenery", period: "daily", title: "分享一則公園美景", detail: "在公園靚相館送出一則公園美景。", target: 1, reward: 1, href: "./watch-share.html" },
    { id: "new-cards", period: "weekly", title: "收集 3 張新卡牌", detail: "本週新收集三種樹木卡牌。", target: 3, reward: 2, href: "./explorer.html" },
    { id: "watch-problem", period: "weekly", title: "回報一則樹木問題", detail: "在公園靚相館送出一則樹木問題。", target: 1, reward: 2, href: "./watch-report.html" },
    { id: "read-stories", period: "weekly", title: "閱讀 3 則榕樹頭講古", detail: "打開三則不同的社區故事。", target: 3, reward: 2, href: "./stories.html" }
  ];

  function hktDateKey(value) {
    const date = value instanceof Date ? value : new Date(value || Date.now());
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Hong_Kong",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(date);
  }

  function hktWeekKey(value) {
    const day = hktDateKey(value);
    if (!day) return "";
    const parts = day.split("-").map(Number);
    const utc = Date.UTC(parts[0], parts[1] - 1, parts[2]);
    const weekday = new Date(utc).getUTCDay();
    const mondayOffset = weekday === 0 ? -6 : 1 - weekday;
    const monday = new Date(utc + mondayOffset * 86400000);
    const year = monday.getUTCFullYear();
    const month = String(monday.getUTCMonth() + 1).padStart(2, "0");
    const date = String(monday.getUTCDate()).padStart(2, "0");
    return year + "-" + month + "-" + date;
  }

  function emptyQuests() {
    return { treeCheckins: [], storyReads: [], cardBaseline: null, claimed: {} };
  }

  function readQuests() {
    try {
      const parsed = JSON.parse(localStorage.getItem(QUEST_KEY) || "null");
      if (!parsed || typeof parsed !== "object") return emptyQuests();
      return {
        treeCheckins: Array.isArray(parsed.treeCheckins) ? parsed.treeCheckins : [],
        storyReads: Array.isArray(parsed.storyReads) ? parsed.storyReads : [],
        cardBaseline: parsed.cardBaseline && typeof parsed.cardBaseline === "object" ? parsed.cardBaseline : null,
        claimed: parsed.claimed && typeof parsed.claimed === "object" ? parsed.claimed : {}
      };
    } catch (error) {
      return emptyQuests();
    }
  }

  function writeQuests(state) {
    localStorage.setItem(QUEST_KEY, JSON.stringify(state));
  }

  function emptyPlayer() {
    return {
      fertilizer: 0,
      lastCheckinDate: null,
      streak: 0,
      totalCheckins: 0,
      collectedSpecies: [],
      treeLevels: {}
    };
  }

  function loadPlayer() {
    try {
      const saved = localStorage.getItem(SAVE_KEY);
      if (!saved) return emptyPlayer();
      const parsed = JSON.parse(saved);
      return {
        ...emptyPlayer(),
        ...parsed,
        fertilizer: Number(parsed.fertilizer) || 0,
        collectedSpecies: Array.isArray(parsed.collectedSpecies)
          ? parsed.collectedSpecies.filter(function (item) { return typeof item === "string"; })
          : [],
        treeLevels: parsed.treeLevels && typeof parsed.treeLevels === "object" ? parsed.treeLevels : {}
      };
    } catch (error) {
      return emptyPlayer();
    }
  }

  function savePlayer(data) {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  }

  function upgradeTree(data, species) {
    const level = data.treeLevels[species] || 1;
    if (level >= 5) return { ok: false, reason: "max" };
    if (data.fertilizer < 1) return { ok: false, reason: "fertilizer" };
    return {
      ok: true,
      stage: STAGE_NAMES[level],
      player: {
        ...data,
        fertilizer: data.fertilizer - 1,
        treeLevels: { ...data.treeLevels, [species]: level + 1 }
      }
    };
  }

  function readSchool() {
    try {
      const parsed = JSON.parse(localStorage.getItem(SCHOOL_KEY) || "null");
      if (!parsed || typeof parsed !== "object") {
        return { badges: [], bestScore: 0, lastScore: 0, attempts: 0, total: 0, updatedAt: "" };
      }
      return {
        badges: Array.isArray(parsed.badges) ? parsed.badges : [],
        bestScore: Number(parsed.bestScore) || 0,
        lastScore: Number(parsed.lastScore) || 0,
        attempts: Number(parsed.attempts) || 0,
        total: Number(parsed.total) || 0,
        updatedAt: parsed.updatedAt || ""
      };
    } catch (error) {
      return { badges: [], bestScore: 0, lastScore: 0, attempts: 0, total: 0, updatedAt: "" };
    }
  }

  function noteTreeCheckin(species) {
    const state = readQuests();
    state.treeCheckins.push({
      species: String(species || ""),
      at: new Date().toISOString()
    });
    writeQuests(state);
  }

  function noteStoryRead(id) {
    const storyId = String(id || "").trim();
    if (!storyId) return;
    const state = readQuests();
    const day = hktDateKey();
    const exists = state.storyReads.some(function (item) {
      return item && item.id === storyId && hktDateKey(item.at) === day;
    });
    if (!exists) state.storyReads.push({ id: storyId, at: new Date().toISOString() });
    writeQuests(state);
  }

  function ensureCardBaseline(player) {
    const state = readQuests();
    const week = hktWeekKey();
    if (!state.cardBaseline || state.cardBaseline.week !== week) {
      state.cardBaseline = {
        week: week,
        species: (player.collectedSpecies || []).slice()
      };
      writeQuests(state);
    }
    return state.cardBaseline;
  }

  function claimKey(quest, now) {
    const stamp = quest.period === "daily" ? hktDateKey(now) : hktWeekKey(now);
    return quest.period + ":" + stamp + ":" + quest.id;
  }

  function countInPeriod(items, period, now, pick) {
    const key = period === "daily" ? hktDateKey(now) : hktWeekKey(now);
    return items.filter(function (item) {
      const stamp = pick(item);
      if (!stamp) return false;
      return period === "daily" ? hktDateKey(stamp) === key : hktWeekKey(stamp) === key;
    });
  }

  async function watchMine() {
    if (!root.DendroTreeWatchStore) return [];
    try {
      return await root.DendroTreeWatchStore.listMine();
    } catch (error) {
      return [];
    }
  }

  async function storyMine() {
    if (!root.DendroDemoStore) return [];
    try {
      const groups = await Promise.all([
        root.DendroDemoStore.listByStatus("pending"),
        root.DendroDemoStore.listByStatus("approved"),
        root.DendroDemoStore.listByStatus("rejected")
      ]);
      return groups.flat().filter(function (story) { return story && !story.seeded; });
    } catch (error) {
      return [];
    }
  }

  async function questProgress(now) {
    const when = now || new Date();
    const player = loadPlayer();
    const quests = readQuests();
    const baseline = ensureCardBaseline(player);
    const school = readSchool();
    const watch = await watchMine();
    const today = hktDateKey(when);
    const week = hktWeekKey(when);

    const treeToday = quests.treeCheckins.filter(function (item) {
      return item && hktDateKey(item.at) === today;
    }).length;
    const quizToday = school.attempts > 0 && school.updatedAt && hktDateKey(school.updatedAt) === today ? 1 : 0;
    const sceneryToday = watch.filter(function (record) {
      return record.kind === "scenery" && hktDateKey(record.created_at) === today;
    }).length;
    const newCards = player.collectedSpecies.filter(function (species) {
      return baseline.species.indexOf(species) === -1;
    }).length;
    const problemsWeek = watch.filter(function (record) {
      return record.kind === "problem" && hktWeekKey(record.created_at) === week;
    }).length;
    const readsWeek = {};
    quests.storyReads.forEach(function (item) {
      if (item && item.id && hktWeekKey(item.at) === week) readsWeek[item.id] = true;
    });

    const current = {
      "tree-checkin": treeToday,
      "school-quiz": quizToday,
      "watch-scenery": sceneryToday,
      "new-cards": newCards,
      "watch-problem": problemsWeek,
      "read-stories": Object.keys(readsWeek).length
    };

    return QUESTS.map(function (quest) {
      const progress = Math.min(quest.target, current[quest.id] || 0);
      const key = claimKey(quest, when);
      return {
        quest: quest,
        progress: progress,
        done: progress >= quest.target,
        claimed: Boolean(quests.claimed[key]),
        claimKey: key
      };
    });
  }

  function dailyDoneCount(rows) {
    return rows.filter(function (row) { return row.quest.period === "daily" && row.done; }).length;
  }

  async function claimQuest(questId) {
    const rows = await questProgress();
    const row = rows.find(function (item) { return item.quest.id === questId; });
    if (!row) return { ok: false, reason: "missing" };
    if (!row.done) return { ok: false, reason: "incomplete" };
    if (row.claimed) return { ok: false, reason: "claimed" };
    const state = readQuests();
    if (state.claimed[row.claimKey]) return { ok: false, reason: "claimed" };
    const player = loadPlayer();
    const next = { ...player, fertilizer: player.fertilizer + row.quest.reward };
    savePlayer(next);
    state.claimed[row.claimKey] = new Date().toISOString();
    writeQuests(state);
    return { ok: true, reward: row.quest.reward, fertilizer: next.fertilizer };
  }

  root.DendroJournal = {
    SAVE_KEY: SAVE_KEY,
    QUEST_KEY: QUEST_KEY,
    QUESTS: QUESTS,
    STAGE_ICONS: STAGE_ICONS,
    STAGE_NAMES: STAGE_NAMES,
    hktDateKey: hktDateKey,
    hktWeekKey: hktWeekKey,
    loadPlayer: loadPlayer,
    savePlayer: savePlayer,
    upgradeTree: upgradeTree,
    readSchool: readSchool,
    readQuests: readQuests,
    noteTreeCheckin: noteTreeCheckin,
    noteStoryRead: noteStoryRead,
    ensureCardBaseline: ensureCardBaseline,
    questProgress: questProgress,
    dailyDoneCount: dailyDoneCount,
    claimQuest: claimQuest,
    watchMine: watchMine,
    storyMine: storyMine
  };
})(window);
