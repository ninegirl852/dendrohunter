(function () {
  const S = window.DendroSchool;
  const grid = document.getElementById("tree-grid");
  const status = document.getElementById("tree-status");
  const search = document.getElementById("tree-search");
  const filter = document.getElementById("tree-filter");
  let species = [];

  function summary(item) {
    return S.shown(item.leaf === "" ? item.hongKong || item.treeForm : item.leaf);
  }

  function visible() {
    const q = search.value.trim().toLowerCase();
    return species.filter(function (item) {
      const hay = [item.chinese, item.english, item.scientific, item.family].join(" ").toLowerCase();
      if (q && hay.indexOf(q) === -1) return false;
      if (filter.value === "priority") return S.PRIORITY.indexOf(item.chinese) !== -1;
      if (filter.value === "ready") return !S.isPending(item);
      if (filter.value === "pending") return S.isPending(item);
      return true;
    }).sort(function (a, b) {
      const ai = S.PRIORITY.indexOf(a.chinese);
      const bi = S.PRIORITY.indexOf(b.chinese);
      if (ai !== -1 || bi !== -1) return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      return a.chinese.localeCompare(b.chinese, "zh-HK");
    });
  }

  function render() {
    const list = visible();
    grid.replaceChildren();
    S.text(status, list.length ? "找到 " + list.length + " 種樹木。" : "沒有符合的樹木。");
    list.forEach(function (item) {
      const card = document.createElement("a");
      card.className = "tree-card";
      card.href = "./school-tree.html?name=" + encodeURIComponent(item.chinese);
      const illust = document.createElement("div");
      illust.className = "tree-illust";
      illust.setAttribute("aria-hidden", "true");
      const title = document.createElement("h2");
      S.text(title, item.chinese);
      const meta = document.createElement("p");
      meta.className = "meta";
      S.text(meta, [S.shown(item.english), S.shown(item.scientific)].join(" · "));
      const blurb = document.createElement("p");
      S.text(blurb, summary(item));
      card.append(illust, title, meta, blurb);
      if (S.isPending(item)) {
        const pending = document.createElement("p");
        pending.className = "pending";
        pending.textContent = "部分資料待補充";
        card.appendChild(pending);
      }
      grid.appendChild(card);
    });
  }

  S.loadJson(S.INFO_URL).then(function (info) {
    species = info.species || [];
    render();
  }).catch(function () {
    S.text(status, "暫時未能載入樹木資料。");
  });

  search.addEventListener("input", render);
  filter.addEventListener("change", render);
})();
