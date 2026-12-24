(function () {
  const S = window.DendroSchool;
  const missing = document.getElementById("tree-missing");
  const detail = document.getElementById("tree-detail");
  const fields = [
    ["樹木簡介", "treeForm"],
    ["葉片特徵", "leaf"],
    ["花朵特徵", "flower"],
    ["果實特徵", "fruit"],
    ["樹皮外觀", "bark"],
    ["常見生長環境", "habitat"],
    ["原生地", "origin"],
    ["香港情況", "hongKong"],
    ["文化或名稱", "culture"],
    ["花期", "flowering"],
    ["果期", "fruiting"]
  ];

  function addField(label, value) {
    const article = document.createElement("article");
    const heading = document.createElement("h2");
    S.text(heading, label);
    const body = document.createElement("p");
    const text = S.shown(value);
    S.text(body, text);
    if (text === S.PENDING) body.className = "pending";
    article.append(heading, body);
    document.getElementById("tree-fields").appendChild(article);
  }

  Promise.all([S.loadJson(S.INFO_URL), S.loadJson(S.INDEX_URL)]).then(function (pair) {
    const info = pair[0];
    const index = pair[1];
    const name = new URLSearchParams(location.search).get("name") || "";
    const species = S.findSpecies(info, name);
    if (!species) {
      missing.hidden = false;
      S.text(missing, "找不到這棵樹的學習資料。");
      return;
    }
    detail.hidden = false;
    S.fillTreeIllust(detail.querySelector(".tree-illust"), species.chinese);
    S.text(document.getElementById("tree-title"), species.chinese);
    S.text(document.getElementById("tree-names"), "英文名稱：" + S.shown(species.english) + "　學名：" + S.shown(species.scientific) + "　科：" + S.shown(species.family));
    fields.forEach(function (pairItem) { addField(pairItem[0], species[pairItem[1]]); });
    const ecology = species.ecology || {};
    addField("生態價值", [ecology.insects, ecology.birds, ecology.environment].filter(Boolean).join("\n"));
    addField("有趣知識", (species.funFacts || []).join("\n"));
    const actions = document.getElementById("tree-actions");
    const back = document.createElement("a");
    back.className = "btn btn-secondary";
    back.href = "./school-trees.html";
    back.textContent = "返回樹木列表";
    actions.appendChild(back);
    if (S.hasMapSpecies(index, species.chinese)) {
      const map = document.createElement("a");
      map.className = "btn btn-primary";
      map.href = "./explorer.html?species=" + encodeURIComponent(species.chinese);
      map.textContent = "在探索地圖尋找這棵樹";
      actions.appendChild(map);
    } else {
      const note = document.createElement("p");
      note.className = "pending";
      note.textContent = "地圖資料沒有這棵樹的座標，因此不提供定位。";
      actions.appendChild(note);
    }
    const sources = document.getElementById("tree-sources");
    const list = species.sources || [];
    if (!list.length) {
      const item = document.createElement("li");
      item.className = "pending";
      item.textContent = "待補充";
      sources.appendChild(item);
    } else {
      list.forEach(function (source) {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = source.url;
        link.rel = "noopener noreferrer";
        link.target = "_blank";
        link.textContent = source.reference || source.url;
        item.appendChild(link);
        sources.appendChild(item);
      });
    }
  }).catch(function () {
    missing.hidden = false;
    S.text(missing, "暫時未能載入樹木資料。");
  });
})();
