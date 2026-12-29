(function () {
  const params = new URLSearchParams(window.location.search);
  if (params.get("panel") === "garden") {
    window.location.replace("./garden.html");
    return;
  }

  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("site-nav");
  const langBtn = document.getElementById("lang-toggle");
  const resetBtn = document.getElementById("reset-all-btn");
  const resetModal = document.getElementById("reset-all-modal");
  const resetDialog = document.getElementById("reset-all-dialog");
  const resetCancel = document.getElementById("reset-all-cancel");
  const resetConfirm = document.getElementById("reset-all-confirm");
  const resetBackdrop = document.getElementById("reset-all-backdrop");
  const resetStatus = document.getElementById("reset-all-status");
  const storageKey = "dendro_home_lang";
  const PLAY_KEYS = [
    "dendro_hunter_save",
    "dendro_hunter_puzzle",
    "dendro_journal_quests",
    "dendro_tree_watch_seeded",
    "dendro_tree_watch_mine",
    "dendro_stories_demo_seeded",
    "dendro_school_rewards",
    "dendro_asen_first_play",
    "dendro_park_play_guide"
  ];
  const PLAY_DBS = ["dendro_tree_watch", "dendro_stories_demo"];

  function setNav(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.textContent = open ? "關閉" : "選單";
  }

  toggle.addEventListener("click", function () {
    setNav(!nav.classList.contains("is-open"));
  });

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () { setNav(false); });
  });

  document.getElementById("brand-home").addEventListener("click", function (event) {
    if (window.location.pathname.endsWith("index.html") || window.location.pathname.endsWith("/")) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      setNav(false);
    }
  });

  const copy = {
    zh: {
      title: "DendroHunter 城木獵人｜探索每一棵樹，連繫每一個社區",
      description: "DendroHunter 城木獵人是香港城市樹木教育及社區共創平台。與小紫一起認識香港樹木，透過探索、故事及共同觀察連繫社區。",
      skip: "跳至主要內容",
      brand: "DendroHunter 城木獵人",
      navHome: "首頁",
      navAcademy: "AI 樹木學堂",
      navMap: "探索地圖",
      navStories: "榕樹頭講古",
      navWatch: "公園靚相館",
      navEvents: "社區活動",
      navGarden: "我的觀察日誌",
      navGuide: "新手指南",
      resetAll: "重設所有資料",
      resetTitle: "重設所有資料",
      resetDesc: "確定要重設此裝置上的所有遊戲資料嗎？這會清除卡牌、園圃、今日任務、公園靚相館、榕樹頭講古、學堂進度和引導紀錄。語言設定會保留。此動作無法復原。",
      resetCancel: "取消",
      resetConfirm: "確定重設",
      resetBusy: "正在重設…",
      resetFail: "未能重設所有資料，請再試一次。",
      fabLabel: "❓ 新手教學",
      fabAria: "新手教學",
      modalTitle: "三種玩法，快速選擇",
      modalClose: "關閉",
      choiceHome: "🏠 我在家試玩",
      choicePark: "🌳 我在公園尋樹",
      choiceGuide: "📖 查看完整圖文教學",
      lang: "EN",
      kicker: "DISCOVER · LEARN · CONNECT",
      heroTitle: "探索每一棵樹，<br>連繫每一個社區。",
      heroLead: "與小紫一起認識香港樹木，透過互動探索、社區故事及共同觀察，發掘城市自然之美。",
      start: "開始探索",
      meet: "認識小紫",
      featuresTitle: "開始你的城木探索旅程",
      featuresLead: "從認識樹木，到走進社區，一起發現城市自然之美。",
      cardAcademyTitle: "AI 樹木學堂",
      cardAcademyText: "跟小紫認識香港常見樹木，學習樹木知識，挑戰趣味問答。",
      cardMapTitle: "社區探索地圖",
      cardMapText: "透過互動地圖尋找附近樹木，開啟實地探索旅程。",
      cardCheckTitle: "公園靚相館",
      cardCheckText: "分享公園美景，回報樹木問題，一起關心社區樹木。",
      cardStoryTitle: "榕樹頭講古",
      cardStoryText: "邀請居民及長者分享樹木回憶，保存社區自然故事。",
      soon: "即將推出",
      preparing: "稍後公布",
      openGame: "進入探索地圖",
      openSchool: "進入學堂",
      openStories: "查看故事",
      checkBadge: "進入公園靚相館",
      xiaoziTitle: "認識我們的樹木精靈",
      xiaoziName: "小紫 — 洋紫荊精靈",
      xiaoziQuote: "「你好！我是小紫！一起探索香港的綠色之美吧！」",
      xiaoziText: "小紫是城木獵人的樹木探索夥伴，會帶領大家認識香港的城市樹木，發現自然知識及有趣故事。",
      learn: "跟小紫學習",
      communityTitle: "一棵樹，一段回憶，一個社區故事。",
      communityText: "每一棵樹都見證著社區的點滴。學生、長者及居民可以一起探索樹木、分享回憶、記錄觀察，讓城市自然故事得以延續。",
      students: "學生：探索及記錄",
      elders: "長者及居民：分享故事與回憶",
      partners: "學校及社區伙伴：共同參與活動",
      communityNote: "榕樹頭講古現在可以投稿。投稿只儲存在此裝置，不會公開到網上。社區活動與合作機構稍後公布。",
      shareStory: "分享你的樹木故事",
      gardenTitle: "讓社區花園一起成長",
      gardenText: "每一次探索、每一份觀察、每一個故事，都能成為成長的種子。透過收集樹木及完成任務，讓你的虛擬園圃逐漸變得豐富。",
      enterGarden: "進入我的園圃",
      footerTitle: "一起發現・一起分享・一起守護",
      footerText: "學生、長者、居民和學校，都可以成為城木獵人的一分子。",
      contact: "聯絡資訊",
      contactText: "公開聯絡方式稍後公布。",
      academyTitle: "AI 樹木學堂",
      academyText: "跟小紫認識香港常見樹木、練習觀察、提問，並完成知識挑戰。這是學習示範版，尚未連接即時生成式 AI。",
      storiesTitle: "榕樹頭講古",
      storiesText: "榕樹頭講古已經開放。投稿只儲存在此裝置。未有已通過的故事時，故事頁會先顯示幾則社區故事。",
      eventsTitle: "社區活動",
      eventsText: "社區活動稍後公布。目前沒有已公布的活動或合作機構名單。",
      altXiaozi: "樹木精靈小紫，頭戴洋紫荊，張開雙手微笑",
      altCommunity: "插畫：學生與長者在大樹下一起觀察樹木",
      altSchool: "插畫：小紫在洋紫荊樹下打開圖鑑，向孩子和長者講解樹木",
      altHeroBridge: "插畫：小紫在木橋上揮手，身後是洋紫荊、涼亭和城市天際線",
      altMap: "插畫：兩名孩子和小紫在公園一起看地圖",
      altStories: "插畫：大榕樹下，長者和孩子一起講古，學生、居民和樹靈在旁邊",
      altWatch: "插畫：公園裡眾人拍攝和觀察開紅花的樹木，小紫在旁邊揮手",
      altGarden: "浮島上的小樹旁放着金色澆水壺"
    },
    en: {
      title: "DendroHunter | Discover Trees. Share Stories. Protect Nature.",
      description: "DendroHunter is a Hong Kong urban-tree education and community platform. Learn with Xiaozi, explore parks, and connect neighbourhoods through observation.",
      skip: "Skip to main content",
      brand: "DendroHunter",
      navHome: "Home",
      navAcademy: "AI Tree Academy",
      navMap: "Explore Map",
      navStories: "Banyan Tree Stories",
      navWatch: "Park Snapshots",
      navEvents: "Community Events",
      navGarden: "My journal",
      navGuide: "User guide",
      resetAll: "Reset all data",
      resetTitle: "Reset all data",
      resetDesc: "Reset all game data on this device? This clears cards, the garden, daily quests, Park Snapshots, Banyan Tree Stories, academy progress, and guide records. The language setting stays. This cannot be undone.",
      resetCancel: "Cancel",
      resetConfirm: "Reset now",
      resetBusy: "Resetting…",
      resetFail: "Could not reset all data. Please try again.",
      fabLabel: "❓ Quick start",
      fabAria: "Quick start",
      modalTitle: "Choose a way to play",
      modalClose: "Close",
      choiceHome: "🏠 Try it at home",
      choicePark: "🌳 Find trees in a park",
      choiceGuide: "📖 Read the full guide",
      lang: "中文",
      kicker: "DISCOVER · LEARN · CONNECT",
      heroTitle: "Discover every tree,<br>connect every community.",
      heroLead: "Meet Hong Kong trees with Xiaozi through exploration, community stories, and shared observation.",
      start: "Start exploring",
      meet: "Meet Xiaozi",
      featuresTitle: "Begin your urban-tree journey",
      featuresLead: "From learning about trees to walking into the community.",
      cardAcademyTitle: "AI Tree Academy",
      cardAcademyText: "Learn common Hong Kong trees with Xiaozi and try short quizzes.",
      cardMapTitle: "Community explore map",
      cardMapText: "Use the interactive map to find nearby trees and start a field walk.",
      cardCheckTitle: "Park Snapshots",
      cardCheckText: "Share park scenery, report tree problems, and care for community trees together.",
      cardStoryTitle: "Banyan Tree Stories",
      cardStoryText: "Invite residents and elders to share tree memories and keep local stories.",
      soon: "Coming soon",
      preparing: "Coming later",
      openGame: "Enter the explore map",
      openStories: "View stories",
      checkBadge: "Open Park Snapshots",
      xiaoziTitle: "Meet our tree spirit",
      xiaoziName: "Xiaozi — Bauhinia spirit",
      xiaoziQuote: "“Hello! I am Xiaozi. Let’s explore the green beauty of Hong Kong!”",
      xiaoziText: "Xiaozi is DendroHunter’s tree-exploration companion, guiding people to Hong Kong’s urban trees, nature notes, and stories.",
      learn: "Learn with Xiaozi",
      communityTitle: "One tree, one memory, one community story.",
      communityText: "Every tree holds neighbourhood moments. Students, elders, and residents can explore, share memories, and record observations together.",
      students: "Students: explore and record",
      elders: "Elders and residents: share stories and memories",
      partners: "Schools and community partners: join activities together",
      communityNote: "Banyan Tree Stories currently accepts submissions. They stay on this device only and are not published online. Community events and partner organisations will be listed later.",
      shareStory: "Share your tree story",
      gardenTitle: "Let the community garden grow together",
      gardenText: "Each walk, observation, and story can become a seed. Collect trees and finish tasks to grow your virtual garden.",
      enterGarden: "Enter my garden",
      footerTitle: "Discover, share, and protect together",
      footerText: "Students, elders, residents, and schools can all take part in DendroHunter.",
      contact: "Contact",
      contactText: "A public contact channel will be listed later.",
      academyTitle: "AI Tree Academy",
      openSchool: "Enter the academy",
      academyText: "Learn common Hong Kong trees with Xiaozi, practise observation, ask questions, and try the quiz. This is a learning demo and is not connected to live generative AI.",
      storiesTitle: "Banyan Tree Stories",
      storiesText: "Banyan Tree Stories is open. Submissions stay on this device. Until a story is approved, the stories page shows a few community stories.",
      eventsTitle: "Community events",
      eventsText: "Community events will be announced later. No events or partner organisations are listed yet.",
      altXiaozi: "Xiaozi the tree spirit, wearing bauhinia flowers and smiling with open arms",
      altCommunity: "Illustration of students and elders observing a tree together",
      altSchool: "Illustration of Xiaozi teaching children and an elder about trees under a bauhinia tree",
      altHeroBridge: "Illustration of Xiaozi waving on a wooden bridge, with bauhinia trees, a pavilion, and the city skyline behind her",
      altMap: "Illustration of two children and Xiaozi reading a park map together",
      altStories: "Illustration of an elder telling stories with children under a banyan tree, with students, residents, and tree spirits nearby",
      altWatch: "Illustration of people photographing and observing a red-flowering tree in a park, with Xiaozi waving nearby",
      altGarden: "A small tree on a floating island beside a golden watering can"
    }
  };

  function applyLang(lang) {
    const dict = copy[lang] || copy.zh;
    document.documentElement.lang = lang === "en" ? "en" : "zh-HK";
    document.title = dict.title;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", dict.description);
    document.querySelectorAll("[data-i18n]").forEach(function (node) {
      const key = node.getAttribute("data-i18n");
      if (dict[key]) node.innerHTML = dict[key];
    });
    document.querySelectorAll("[data-i18n-alt]").forEach(function (node) {
      const key = node.getAttribute("data-i18n-alt");
      if (dict[key]) node.setAttribute("alt", dict[key]);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (node) {
      const key = node.getAttribute("data-i18n-aria");
      if (dict[key]) node.setAttribute("aria-label", dict[key]);
    });
    langBtn.setAttribute("aria-label", lang === "en" ? "Switch to Chinese" : "Switch to English");
    try { localStorage.setItem(storageKey, lang); } catch (error) { /* private mode */ }
  }

  let lang = "zh";
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "en" || saved === "zh") lang = saved;
  } catch (error) { /* private mode */ }
  applyLang(lang);

  langBtn.addEventListener("click", function () {
    lang = lang === "en" ? "zh" : "en";
    applyLang(lang);
    setNav(false);
  });

  let resetLastFocus = null;
  let resetting = false;

  function dict() {
    return copy[lang] || copy.zh;
  }

  function setResetStatus(message) {
    if (!resetStatus) return;
    resetStatus.hidden = !message;
    resetStatus.textContent = message || "";
  }

  function openResetModal() {
    if (!resetModal || !resetDialog) return;
    resetLastFocus = document.activeElement;
    setNav(false);
    setResetStatus("");
    resetModal.hidden = false;
    document.body.classList.add("reset-modal-open");
    if (resetCancel) resetCancel.focus();
  }

  function closeResetModal() {
    if (!resetModal || resetting) return;
    resetModal.hidden = true;
    document.body.classList.remove("reset-modal-open");
    setResetStatus("");
    if (resetLastFocus && typeof resetLastFocus.focus === "function") resetLastFocus.focus();
  }

  function deleteDatabase(name) {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) {
        resolve();
        return;
      }
      const request = indexedDB.deleteDatabase(name);
      request.onsuccess = function () { resolve(); };
      request.onerror = function () { reject(request.error || new Error("deleteDatabase")); };
      request.onblocked = function () { resolve(); };
    });
  }

  async function resetAllPlayData() {
    PLAY_KEYS.forEach(function (key) {
      try { localStorage.removeItem(key); } catch (error) { /* private mode */ }
    });
    for (let i = 0; i < PLAY_DBS.length; i += 1) {
      await deleteDatabase(PLAY_DBS[i]);
    }
  }

  if (resetBtn) resetBtn.addEventListener("click", openResetModal);
  if (resetCancel) resetCancel.addEventListener("click", closeResetModal);
  if (resetBackdrop) resetBackdrop.addEventListener("click", closeResetModal);
  if (resetConfirm) {
    resetConfirm.addEventListener("click", function () {
      if (resetting) return;
      resetting = true;
      resetConfirm.disabled = true;
      if (resetCancel) resetCancel.disabled = true;
      setResetStatus(dict().resetBusy);
      resetAllPlayData().then(function () {
        window.location.reload();
      }).catch(function () {
        resetting = false;
        resetConfirm.disabled = false;
        if (resetCancel) resetCancel.disabled = false;
        setResetStatus(dict().resetFail);
      });
    });
  }

  document.addEventListener("keydown", function (event) {
    if (!resetModal || resetModal.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeResetModal();
    }
  });
})();
