(function () {
  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("site-nav");
  const langBtn = document.getElementById("lang-toggle");

  function setNav(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.textContent = open ? "關閉" : "選單";
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setNav(!nav.classList.contains("is-open"));
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setNav(false); });
    });
  }

  document.querySelectorAll(".faq-btn").forEach(function (button) {
    button.addEventListener("click", function () {
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      const open = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", open ? "false" : "true");
      if (panel) panel.hidden = open;
    });
  });

  const copy = {
    zh: {
      title: "新手指南｜DendroHunter 城木獵人",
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
      lang: "EN",
      kicker: "USER GUIDE",
      heroTitle: "不知道從哪裡開始？讓小紫用 1 分鐘帶你玩轉城木獵人！",
      heroLead: "先選一種玩法，再按步驟前往。每一步都可以直接打開相關頁面。",
      scenarioTitle: "選一種玩法",
      homeTitle: "在家試玩",
      homeLead: "不用出門，先認識樹木、看看公園，再閱讀社區故事。",
      step1: "步驟 1",
      step2: "步驟 2",
      step3: "步驟 3",
      homeStep1: "到 AI 樹木學堂完成一次知識挑戰。學堂是學習示範，尚未連接即時生成式人工智能。",
      homeBtn1: "前往學堂問答",
      homeStep2: "打開探索地圖，選一個公園，進入後可看二維樹木分佈或三維漫遊。",
      homeBtn2: "打開探索地圖",
      homeStep3: "瀏覽榕樹頭講古。現在是示範，投稿只存在這部裝置。",
      homeBtn3: "閱讀講古",
      parkTitle: "去公園尋樹",
      parkLead: "走到樹旁打卡，收集卡牌，再用肥料照顧園圃。",
      parkStep1: "打開探索地圖並允許定位，走到樹木 15 公尺內打卡，收集卡牌。請走在小徑上，不要爬樹，也不要走進花圃。",
      parkBtn1: "開始尋樹",
      parkStep2: "到我的觀察日誌完成任務並領取肥料。每日簽到和收集樹木也可以得到肥料。",
      parkBtn2: "打開觀察日誌",
      parkStep3: "到我的園圃，用肥料培育已收集的樹木，最高可升至 Lv.5。",
      parkBtn3: "打開我的園圃",
      shareTitle: "分享與講古",
      shareLead: "記錄公園景色，或把樹下的回憶寫下來。",
      shareStep1: "在公園靚相館分享公園美景，或回報樹木異常。現在是示範，紀錄只存在這部裝置。",
      shareBtn1: "打開公園靚相館",
      shareStep2: "在榕樹頭講古閱讀故事。年輕人可以協助長者，把樹下的回憶記錄下來。",
      shareBtn2: "打開榕樹頭講古",
      shareStep3: "如要投稿，可在講古頁分享故事。示範投稿只存在這部裝置，不會公開到網上。",
      shareBtn3: "分享樹木故事",
      faqTitle: "常見問題",
      faq1q: "為什麼在家不能打卡？",
      faq1a: "打卡要走到樹木 15 公尺內。在家沒有靠近公園的樹木，所以不能用真實定位打卡。如果只想在室內示範，可在探索地圖的設定開啟「啟用虛擬 GPS (開發模式)」，再傳到公園附近。",
      faq2q: "怎樣取得肥料來種樹？",
      faq2a: "每日簽到、收集新樹木、再次取得已有的卡牌，以及完成我的觀察日誌裡的任務，都可以得到肥料。到我的園圃後，每次升級消耗 1 袋肥料，最高 Lv.5。",
      faq3q: "需要下載 App 或登入嗎？",
      faq3a: "不需要。用瀏覽器打開這個網站就可以使用。一般遊玩不用登入。",
      faq4q: "使用位置會不會洩露私隱？",
      faq4a: "探索地圖的定位只在你的瀏覽器內用來尋找附近的樹木，不會因此把位置公開到網上。公園靚相館可以自己填寫公園或地點；如果使用定位，要先勾選同意。公園靚相館和榕樹頭講古目前是示範，紀錄只存在這部裝置，不會公開到網上。",
      footerTitle: "一起發現・一起分享・一起守護",
      altXiaozi: "樹木精靈小紫，頭戴洋紫荊，張開雙手微笑",
      altSchool: "插畫：小紫在洋紫荊樹下打開圖鑑，向孩子和長者講解樹木",
      altMap: "插畫：兩名孩子和小紫在公園一起看地圖",
      altWatch: "插畫：公園裡眾人拍攝和觀察開紅花的樹木，小紫在旁邊揮手"
    },
    en: {
      title: "User guide | DendroHunter",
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
      lang: "中文",
      kicker: "USER GUIDE",
      heroTitle: "Not sure where to start? Let Xiaozi show you DendroHunter in about a minute.",
      heroLead: "Choose a way to play, then follow the steps. Each step opens the matching page.",
      scenarioTitle: "Choose a way to play",
      homeTitle: "Try it at home",
      homeLead: "Stay indoors, learn about trees, look around a park, then read community stories.",
      step1: "Step 1",
      step2: "Step 2",
      step3: "Step 3",
      homeStep1: "Finish one quiz in the AI Tree Academy. The academy is a learning demo and is not connected to live generative AI.",
      homeBtn1: "Open the academy quiz",
      homeStep2: "Open the explore map, choose a park, then view the 2D tree map or walk in 3D.",
      homeBtn2: "Open the explore map",
      homeStep3: "Read Banyan Tree Stories. This is a demo, and submissions stay on this device.",
      homeBtn3: "Read the stories",
      parkTitle: "Find trees in a park",
      parkLead: "Check in beside a tree, collect cards, then use fertilizer in the garden.",
      parkStep1: "Open the explore map and allow location. Check in within 15 metres of a tree to collect a card. Stay on the paths, do not climb trees, and do not walk into flower beds.",
      parkBtn1: "Start looking for trees",
      parkStep2: "Open My journal, finish a quest, and collect fertilizer. Daily check-in and collecting trees can also give fertilizer.",
      parkBtn2: "Open the journal",
      parkStep3: "Open My garden and use fertilizer to raise a collected tree, up to Lv.5.",
      parkBtn3: "Open my garden",
      shareTitle: "Share and tell stories",
      shareLead: "Record park scenery, or write down a memory under a tree.",
      shareStep1: "In Park Snapshots, share park scenery or report a tree problem. This is a demo, and records stay on this device.",
      shareBtn1: "Open Park Snapshots",
      shareStep2: "Read stories in Banyan Tree Stories. A young person can help an elder write down a memory from under a tree.",
      shareBtn2: "Open the stories",
      shareStep3: "To contribute, share a story on the submission page. Demo submissions stay on this device and are not published online.",
      shareBtn3: "Share a tree story",
      faqTitle: "Common questions",
      faq1q: "Why can't I check in at home?",
      faq1a: "Check-in needs you to be within 15 metres of a tree. At home you are not beside a park tree, so real location cannot check in. For an indoor demo, open Settings on the explore map, turn on virtual GPS (developer mode), and move near the park.",
      faq2q: "How do I get fertilizer to grow trees?",
      faq2a: "Daily check-in, collecting a new tree, collecting a card you already have, and finishing quests in My journal can all give fertilizer. In My garden, each upgrade costs 1 bag of fertilizer, up to Lv.5.",
      faq3q: "Do I need to download an app or sign in?",
      faq3a: "No. Open this website in a browser. Ordinary play does not need a sign-in.",
      faq4q: "Will using my location reveal private information?",
      faq4a: "The explore map uses location inside your browser to find nearby trees. It does not publish your location online. Park Snapshots lets you type a park or place; if you use location, you must tick consent first. Park Snapshots and Banyan Tree Stories are demos, and records stay on this device and are not published online.",
      footerTitle: "Discover, share, and protect together",
      altXiaozi: "Xiaozi the tree spirit, wearing bauhinia flowers and smiling with open arms",
      altSchool: "Illustration of Xiaozi teaching children and an elder about trees under a bauhinia tree",
      altMap: "Illustration of two children and Xiaozi reading a park map together",
      altWatch: "Illustration of people photographing and observing a red-flowering tree in a park, with Xiaozi waving nearby"
    }
  };

  let lang = "zh";

  function applyLang(next) {
    lang = next === "en" ? "en" : "zh";
    const dict = copy[lang];
    document.documentElement.lang = lang === "en" ? "en" : "zh-HK";
    document.title = dict.title;
    document.querySelectorAll("[data-i18n]").forEach(function (node) {
      const key = node.getAttribute("data-i18n");
      if (dict[key]) node.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-alt]").forEach(function (node) {
      const key = node.getAttribute("data-i18n-alt");
      if (dict[key]) node.setAttribute("alt", dict[key]);
    });
    if (langBtn) langBtn.setAttribute("aria-label", lang === "en" ? "Switch to Chinese" : "Switch to English");
  }

  if (langBtn) {
    langBtn.addEventListener("click", function () {
      applyLang(lang === "en" ? "zh" : "en");
      setNav(false);
    });
  }
})();
