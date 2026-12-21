(function () {
  const W = window.DendroTreeWatch;
  const Store = window.DendroTreeWatchStore;
  const detail = document.getElementById("watch-detail");
  const missing = document.getElementById("watch-missing");
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id") || "";
  const mine = params.get("mine") === "1";

  function addMeta(parent, label, value) {
    if (!value) return;
    const p = document.createElement("p");
    p.className = "watch-meta";
    W.text(p, label + value);
    parent.appendChild(p);
  }

  function render(record, isOwnerView) {
    W.clear(detail);
    const kind = document.createElement("p");
    kind.className = "watch-kind watch-kind-" + record.kind;
    W.text(kind, W.kindMark(record.kind) + " " + W.kindLabel(record.kind));
    detail.appendChild(kind);
    const title = document.createElement("h1");
    W.text(title, record.kind === "scenery" ? record.title : (record.problem_type || "樹木問題回報"));
    detail.appendChild(title);
    addMeta(detail, "地點：", record.location);
    addMeta(detail, "樹木：", record.tree_name);
    addMeta(detail, record.kind === "problem" ? "觀察日期：" : "拍攝日期：", W.formatDate(record.observed_on));
    addMeta(detail, "投稿者：", [record.contributor_name, record.contributor_role].filter(Boolean).join(" · "));
    if (isOwnerView) addMeta(detail, "審核狀態：", W.statusLabel(record.status));
    if (record.gps_public) addMeta(detail, "位置：", "已提供大約位置，公開頁不會顯示精確座標。");
    const body = document.createElement("p");
    body.className = "watch-body";
    W.text(body, record.content);
    detail.appendChild(body);
    const photos = document.createElement("div");
    photos.className = "watch-photos";
    const count = (record.photos && record.photos.length) || (record.illustration ? 1 : 0);
    for (let i = 0; i < count; i += 1) {
      const src = Store.photoUrl(record, i);
      if (!src) continue;
      const img = document.createElement("img");
      img.src = src;
      img.alt = record.kind === "problem" ? "樹木問題照片或插畫" : "公園美景照片或插畫";
      photos.appendChild(img);
    }
    if (photos.childNodes.length) detail.appendChild(photos);
    const back = document.createElement("p");
    const link = document.createElement("a");
    link.className = "btn btn-secondary";
    link.href = isOwnerView ? "./watch-mine.html" : "./watch.html";
    link.textContent = isOwnerView ? "返回我的觀察" : "返回社區觀察紀錄";
    back.appendChild(link);
    detail.appendChild(back);
    detail.hidden = false;
  }

  async function start() {
    if (!id) {
      missing.hidden = false;
      W.text(missing, "找不到這則觀察。");
      return;
    }
    if (mine) {
      const rows = await Store.listMine();
      const record = rows.find(function (item) { return item.id === id; });
      if (!record) {
        missing.hidden = false;
        W.text(missing, "這則觀察不屬於此裝置，或已經找不到。");
        return;
      }
      render(record, true);
      return;
    }
    const record = await Store.getPublicRecord(id);
    if (!record) {
      missing.hidden = false;
      W.text(missing, "這則觀察尚未公開，或已經找不到。");
      return;
    }
    render(record, false);
  }

  start().catch(function () {
    missing.hidden = false;
    W.text(missing, "未能讀取這則觀察。");
  });
})();
