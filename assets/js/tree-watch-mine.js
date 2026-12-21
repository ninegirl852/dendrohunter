(function () {
  const W = window.DendroTreeWatch;
  const Store = window.DendroTreeWatchStore;
  const grid = document.getElementById("watch-grid");
  const empty = document.getElementById("watch-empty");
  const stats = document.getElementById("watch-stats");

  function stat(label, value) {
    const article = document.createElement("article");
    const strong = document.createElement("strong");
    W.text(strong, String(value));
    const span = document.createElement("span");
    W.text(span, label);
    article.appendChild(strong);
    article.appendChild(span);
    return article;
  }

  Store.listMine().then(function (rows) {
    const scenery = rows.filter(function (record) { return record.kind === "scenery"; }).length;
    const problem = rows.filter(function (record) { return record.kind === "problem"; }).length;
    W.clear(stats);
    stats.appendChild(stat("公園美景分享", scenery));
    stats.appendChild(stat("樹木問題回報", problem));
    stats.appendChild(stat("全部投稿", rows.length));
    W.clear(grid);
    if (!rows.length) {
      empty.hidden = false;
      W.text(empty, "此裝置尚未送出觀察紀錄。");
      return;
    }
    empty.hidden = true;
    rows.forEach(function (record) {
      const link = document.createElement("a");
      link.className = "watch-record";
      link.href = "./watch-detail.html?id=" + encodeURIComponent(record.id) + "&mine=1";
      const img = document.createElement("img");
      img.src = W.coverUrl(record) || "./assets/images/watch-problem.svg";
      img.alt = "";
      link.appendChild(img);
      const body = document.createElement("div");
      body.className = "watch-record-body";
      const kind = document.createElement("span");
      kind.className = "watch-kind watch-kind-" + record.kind;
      W.text(kind, W.kindMark(record.kind) + " " + W.kindLabel(record.kind));
      body.appendChild(kind);
      const title = document.createElement("h3");
      W.text(title, record.kind === "scenery" ? record.title : (record.problem_type || "樹木問題回報"));
      body.appendChild(title);
      const meta = document.createElement("p");
      meta.className = "watch-meta";
      W.text(meta, W.statusLabel(record.status) + " · " + W.formatDate(record.created_at));
      body.appendChild(meta);
      link.appendChild(body);
      grid.appendChild(link);
    });
  }).catch(function () {
    empty.hidden = false;
    W.text(empty, "未能讀取此裝置的觀察紀錄。");
  });
})();
