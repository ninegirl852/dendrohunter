(function () {
  const DONE_KEY = "dendro_tutorial_done";
  const root = document.getElementById("tutorial-root");
  const dialog = root.querySelector(".tutorial-dialog");
  const progress = document.getElementById("tutorial-progress");
  const title = document.getElementById("tutorial-title");
  const speech = document.getElementById("tutorial-speech");
  const skipBtn = document.getElementById("tutorial-skip");
  const prevBtn = document.getElementById("tutorial-prev");
  const nextBtn = document.getElementById("tutorial-next");
  const openers = [
    document.getElementById("hero-tutorial"),
    document.getElementById("nav-tutorial"),
    document.getElementById("footer-tutorial")
  ];

  const steps = {
    zh: [
      { title: "你好，我是小紫", text: "這裡是城木獵人的首頁。你可以從這裡去樹木學堂、探索地圖、榕樹頭講古、樹木觀察、觀察日誌和園圃。我們一步一步看，好嗎？" },
      { title: "探索地圖", text: "打開探索地圖，可以找公園和附近的樹。走到樹的十五米內，就可以簽到。你也可以掃描二維碼，或自己輸入樹的名字。收集到的樹會變成卡牌。" },
      { title: "三維和擴增實境", text: "進入公園後，可以看二維樹木分佈，或用三維方式漫遊。三維裡可以打開相機，把附近樹木的位置疊在畫面上。對準只是大概，不是用照片認出樹種。" },
      { title: "AI 樹木學堂", text: "學堂裡可以看樹木卡片、練習觀察、問問小紫，也可以做選擇題。我按已有資料和規則回答。這裡尚未連接即時生成式人工智能，也不會用照片辨認樹木。" },
      { title: "榕樹頭講古", text: "你可以閱讀樹木故事，也可以寫下自己的回憶。現在是示範：投稿只存在這部裝置，不會公開到網上。" },
      { title: "樹木觀察", text: "你可以分享公園美景，或記下樹木問題。現在也是示範：紀錄留在這部裝置，不會自動送到公園或部門。" },
      { title: "觀察日誌和任務", text: "日誌會顯示今日和本週任務，例如為一棵樹打卡、完成一次學堂問答、分享一則公園美景。完成後可以領肥料。日誌也會列出這部裝置的卡牌和投稿。" },
      { title: "我的園圃", text: "園圃用來照顧你收集到的樹。用肥料可以幫樹木升級，最高五級。這些紀錄留在這部裝置。" },
      { title: "出門要小心", text: "到公園時，請走在小徑上，不要爬樹，也不要走進花圃。最好請大人陪同。準備好了，我們就開始探索吧。" }
    ],
    en: [
      { title: "Hello, I am Xiaozi", text: "This is the DendroHunter homepage. From here you can open the tree academy, the explore map, banyan stories, tree watch, the journal, and the garden. Shall we look one step at a time?" },
      { title: "Explore map", text: "The map helps you find parks and nearby trees. Walk within fifteen metres of a tree to check in. You can also scan a QR code or type the tree name. Collected trees become cards." },
      { title: "3D and AR", text: "Inside a park you can see a 2D tree map or walk in 3D. In 3D you can open the camera and place nearby tree positions on the view. The alignment is only approximate. It does not recognise a species from a photo." },
      { title: "AI Tree Academy", text: "The academy has tree cards, observation practice, questions for Xiaozi, and a quiz. I answer from saved notes and set rules. It is not connected to live generative AI, and it does not identify trees from photos." },
      { title: "Banyan stories", text: "You can read tree stories and write a memory. This is a demo: a submission stays on this device and is not published online." },
      { title: "Tree Watch", text: "You can share park scenery or note a tree problem. This is also a demo: the record stays on this device and is not sent to a park or a department." },
      { title: "Journal and quests", text: "The journal shows today’s and this week’s quests, such as checking in at a tree, finishing an academy quiz, or sharing park scenery. Finishing a quest gives fertilizer. The journal also lists cards and submissions from this device." },
      { title: "My garden", text: "The garden is where you care for trees you collected. Fertilizer can raise a tree up to level 5. These records stay on this device." },
      { title: "Stay safe outside", text: "In a park, stay on the paths. Do not climb trees, and do not walk into flower beds. Go with an adult if you can. When you are ready, let’s start exploring." }
    ]
  };

  const ui = {
    zh: { skip: "跳過", prev: "上一步", next: "下一步", start: "開始探索", close: "關閉教學" },
    en: { skip: "Skip", prev: "Back", next: "Next", start: "Start exploring", close: "Close tutorial" }
  };

  let index = 0;
  let lastFocus = null;

  function lang() {
    return document.documentElement.lang === "en" ? "en" : "zh";
  }

  function markDone() {
    try { localStorage.setItem(DONE_KEY, "1"); } catch (error) { /* private mode */ }
  }

  function focusables() {
    return Array.prototype.slice.call(dialog.querySelectorAll("button")).filter(function (btn) {
      return !btn.disabled;
    });
  }

  function render() {
    const pack = steps[lang()];
    const labels = ui[lang()];
    const step = pack[index];
    const last = index === pack.length - 1;
    progress.textContent = (index + 1) + "/" + pack.length;
    title.textContent = step.title;
    speech.textContent = step.text;
    skipBtn.textContent = labels.skip;
    prevBtn.textContent = labels.prev;
    nextBtn.textContent = last ? labels.start : labels.next;
    prevBtn.disabled = index === 0;
    dialog.setAttribute("aria-label", labels.close);
  }

  function openTutorial() {
    lastFocus = document.activeElement;
    index = 0;
    const nav = document.getElementById("site-nav");
    const toggle = document.getElementById("nav-toggle");
    if (nav && nav.classList.contains("is-open")) {
      nav.classList.remove("is-open");
      if (toggle) {
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "選單";
      }
    }
    root.hidden = false;
    document.body.classList.add("tutorial-open");
    render();
    nextBtn.focus();
  }

  function closeTutorial(done) {
    if (done) markDone();
    root.hidden = true;
    document.body.classList.remove("tutorial-open");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  function goNext() {
    if (index >= steps[lang()].length - 1) {
      markDone();
      window.location.href = "./explorer.html";
      return;
    }
    index += 1;
    render();
    nextBtn.focus();
  }

  openers.forEach(function (button) {
    if (button) button.addEventListener("click", openTutorial);
  });
  skipBtn.addEventListener("click", function () { closeTutorial(true); });
  prevBtn.addEventListener("click", function () {
    if (index === 0) return;
    index -= 1;
    render();
    prevBtn.focus();
  });
  nextBtn.addEventListener("click", goNext);
  root.querySelector("[data-tutorial-close]").addEventListener("click", function () { closeTutorial(true); });

  document.addEventListener("keydown", function (event) {
    if (root.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeTutorial(true);
      return;
    }
    if (event.key !== "Tab") return;
    const items = focusables();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  document.addEventListener("dendro-lang", function () {
    if (!root.hidden) render();
  });
})();
