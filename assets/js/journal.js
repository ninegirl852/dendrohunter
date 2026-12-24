(function () {
  const J = window.DendroJournal;
  const STATUS = { pending: "待審核", approved: "已通過", rejected: "未通過" };
  let parksBySpecies = {};

  function text(node, value) {
    if (node) node.textContent = value == null ? "" : String(value);
  }

  function clear(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function showStatus(id, message) {
    const node = document.getElementById(id);
    node.hidden = !message;
    text(node, message || "");
  }

  function questCard(row) {
    const card = document.createElement("article");
    card.className = "quest-card";
    const title = document.createElement("h3");
    title.textContent = row.quest.title;
    const detail = document.createElement("p");
    detail.textContent = row.quest.detail;
    const meta = document.createElement("p");
    meta.className = "quest-meta";
    meta.textContent = "進度 " + row.progress + " / " + row.quest.target + " · 獎勵 " + row.quest.reward + " 袋肥料";
    card.append(title, detail, meta);
    if (row.claimed) {
      const done = document.createElement("p");
      done.textContent = "本期已領取";
      card.appendChild(done);
    } else if (row.done) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-primary";
      button.textContent = "領取 " + row.quest.reward + " 袋肥料";
      button.addEventListener("click", function () { void claim(row.quest.id); });
      card.appendChild(button);
    } else {
      const link = document.createElement("a");
      link.className = "btn btn-secondary";
      link.href = row.quest.href;
      link.textContent = "去完成";
      card.appendChild(link);
    }
    return card;
  }

  async function renderQuests() {
    const rows = await J.questProgress();
    const daily = document.getElementById("daily-quests");
    const weekly = document.getElementById("weekly-quests");
    clear(daily);
    clear(weekly);
    rows.forEach(function (row) {
      (row.quest.period === "daily" ? daily : weekly).appendChild(questCard(row));
    });
    text(document.getElementById("daily-period"), "香港時間 " + J.hktDateKey() + "。完成後可領一次肥料。");
    text(document.getElementById("weekly-period"), "本週由香港時間 " + J.hktWeekKey() + " 星期一起計算。");
  }

  async function claim(id) {
    const result = await J.claimQuest(id);
    if (!result.ok && result.reason === "claimed") showStatus("quest-status", "這項任務本期已經領過肥料。");
    else if (!result.ok) showStatus("quest-status", "任務尚未完成，未能領取。");
    else showStatus("quest-status", "已把 " + result.reward + " 袋肥料加入園圃。現在有 " + result.fertilizer + " 袋。");
    await renderAll();
  }

  async function renderOverview() {
    const player = J.loadPlayer();
    const school = J.readSchool();
    const watch = await J.watchMine();
    const stories = await J.storyMine();
    const quests = J.readQuests();
    const grid = document.getElementById("overview-grid");
    clear(grid);
    const items = [
      ["樹木卡", String(player.collectedSpecies.length)],
      ["每日簽到", String(player.totalCheckins || 0) + " 次"],
      ["樹木打卡", String(quests.treeCheckins.length) + " 次"],
      ["學堂問答", school.attempts ? ("最高 " + school.bestScore + " / " + (school.total || 15) + "，共 " + school.attempts + " 次") : "尚未完成"],
      ["公園靚相館投稿", String(watch.length)],
      ["榕樹頭講古投稿", String(stories.length)],
      ["肥料", String(player.fertilizer) + " 袋"],
      ["連續簽到", String(player.streak || 0) + " 天"]
    ];
    items.forEach(function (item) {
      const card = document.createElement("article");
      card.className = "overview-card";
      const value = document.createElement("strong");
      value.textContent = item[1];
      const label = document.createElement("span");
      label.textContent = item[0];
      card.append(value, label);
      grid.appendChild(card);
    });
  }

  function renderCards() {
    const player = J.loadPlayer();
    const park = document.getElementById("card-park").value;
    const query = document.getElementById("card-species").value.trim();
    const grid = document.getElementById("card-grid");
    const empty = document.getElementById("card-empty");
    clear(grid);
    const rows = player.collectedSpecies.filter(function (species) {
      if (query && species.indexOf(query) === -1) return false;
      if (park && (parksBySpecies[species] || []).indexOf(park) === -1) return false;
      return true;
    });
    empty.hidden = rows.length > 0;
    text(empty, player.collectedSpecies.length ? "沒有符合篩選的樹木卡。" : "尚未收集樹木卡。先到探索地圖打卡或掃描。");
    rows.forEach(function (species) {
      const card = document.createElement("article");
      card.className = "journal-tree-card";
      const title = document.createElement("h3");
      title.textContent = species;
      const parks = document.createElement("p");
      const names = parksBySpecies[species] || [];
      parks.textContent = names.length ? names.slice(0, 3).join("、") + (names.length > 3 ? " 等" : "") : "公園資料載入後會顯示出現地點";
      card.append(title, parks);
      grid.appendChild(card);
    });
  }

  function renderGarden() {
    const player = J.loadPlayer();
    const box = document.getElementById("garden-summary");
    clear(box);
    const stats = document.createElement("p");
    stats.className = "journal-fertilizer";
    stats.textContent = "肥料 " + player.fertilizer + " 袋 · 植物 " + player.collectedSpecies.length + " 棵";
    box.appendChild(stats);
    if (!player.collectedSpecies.length) {
      const empty = document.createElement("p");
      empty.className = "journal-empty";
      empty.textContent = "尚未收集任何樹木，先去探索地圖吧。";
      box.appendChild(empty);
      return;
    }
    const grid = document.createElement("div");
    grid.className = "journal-garden-grid";
    player.collectedSpecies.slice(0, 4).forEach(function (species) {
      const level = player.treeLevels[species] || 1;
      const card = document.createElement("article");
      card.className = "journal-tree-card";
      const icon = document.createElement("div");
      icon.className = "stage-icon";
      icon.textContent = J.STAGE_ICONS[level - 1] || J.STAGE_ICONS[0];
      const title = document.createElement("h3");
      title.textContent = species;
      const levelText = document.createElement("p");
      levelText.textContent = "Lv." + level + " · " + (J.STAGE_NAMES[level - 1] || J.STAGE_NAMES[0]);
      card.append(icon, title, levelText);
      grid.appendChild(card);
    });
    box.appendChild(grid);
    if (player.collectedSpecies.length > 4) {
      const more = document.createElement("p");
      more.className = "journal-empty";
      more.textContent = "還有 " + (player.collectedSpecies.length - 4) + " 棵，請到園圃頁查看。";
      box.appendChild(more);
    }
  }

  async function renderSubmissions() {
    const watch = await J.watchMine();
    const stories = await J.storyMine();
    const list = document.getElementById("submit-list");
    const empty = document.getElementById("submit-empty");
    clear(list);
    const rows = watch.map(function (record) {
      return {
        title: record.title || (record.kind === "problem" ? "樹木問題回報" : "公園美景分享"),
        meta: (record.kind === "problem" ? "公園靚相館 · 問題回報" : "公園靚相館 · 公園美景") + " · " + (record.location || ""),
        status: record.status,
        href: "./watch-detail.html?id=" + encodeURIComponent(record.id)
      };
    }).concat(stories.map(function (story) {
      return {
        title: story.title || "未命名故事",
        meta: "榕樹頭講古 · " + (story.location || ""),
        status: story.status,
        href: "./story.html?id=" + encodeURIComponent(story.id)
      };
    }));
    empty.hidden = rows.length > 0;
    text(empty, "此裝置尚未送出公園靚相館或故事投稿。");
    rows.forEach(function (row) {
      const card = document.createElement("article");
      card.className = "submit-card";
      const title = document.createElement("h3");
      const link = document.createElement("a");
      link.href = row.href;
      link.textContent = row.title;
      title.appendChild(link);
      const meta = document.createElement("p");
      meta.textContent = row.meta;
      const status = document.createElement("span");
      status.className = "status-pill";
      status.textContent = STATUS[row.status] || row.status || "待審核";
      card.append(title, meta, status);
      list.appendChild(card);
    });
  }

  async function loadParks() {
    try {
      const response = await fetch("./Trees_Major_Parks_Trees_Major_Parks_converted.geojson");
      if (!response.ok) return;
      const data = await response.json();
      const map = {};
      (data.features || []).forEach(function (feature) {
        const props = feature.properties || {};
        const species = String(props.Chinese_Name || "").replace(/[（(].*?[）)]/g, "").trim();
        const park = props.Location_in_Chinese || props.Location_in_English;
        if (!species || !park) return;
        if (!map[species]) map[species] = [];
        if (map[species].indexOf(park) === -1) map[species].push(park);
      });
      parksBySpecies = map;
      const select = document.getElementById("card-park");
      const parks = Array.from(new Set(Object.keys(map).reduce(function (all, species) {
        return all.concat(map[species]);
      }, []))).sort();
      parks.forEach(function (park) {
        const option = document.createElement("option");
        option.value = park;
        option.textContent = park;
        select.appendChild(option);
      });
    } catch (error) {
      parksBySpecies = {};
    }
  }

  async function renderAll() {
    await renderQuests();
    await renderOverview();
    renderCards();
    renderGarden();
    await renderSubmissions();
  }

  document.getElementById("card-park").addEventListener("change", renderCards);
  document.getElementById("card-species").addEventListener("input", renderCards);

  loadParks().then(renderAll).catch(function () {
    showStatus("quest-status", "日誌暫時未能完整載入。");
  });
})();
