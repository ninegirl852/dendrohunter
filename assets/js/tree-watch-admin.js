(function () {
  const W = window.DendroTreeWatch;
  const Store = window.DendroTreeWatchStore;
  const list = document.getElementById("admin-list");
  const status = document.getElementById("admin-status");
  const filters = document.getElementById("admin-filters");
  let view = "pending";

  function field(label, value) {
    const p = document.createElement("p");
    p.className = "watch-meta";
    W.text(p, label + (value || "—"));
    return p;
  }

  function renderItem(record) {
    const item = document.createElement("article");
    item.className = "admin-item";
    const kind = document.createElement("p");
    kind.className = "watch-kind watch-kind-" + record.kind;
    W.text(kind, W.kindMark(record.kind) + " " + W.kindLabel(record.kind));
    item.appendChild(kind);
    const title = document.createElement("h2");
    W.text(title, record.kind === "scenery" ? record.title : (record.problem_type || "樹木問題回報"));
    item.appendChild(title);
    item.appendChild(field("地點：", record.location));
    item.appendChild(field("樹木：", record.tree_name));
    item.appendChild(field("日期：", W.formatDate(record.observed_on)));
    item.appendChild(field("投稿者：", [record.contributor_name, record.contributor_role].filter(Boolean).join(" · ")));
    item.appendChild(field("狀態：", W.statusLabel(record.status)));
    if (record.gps_source === "user" && record.lat != null) {
      item.appendChild(field("投稿位置：", "已提供。公開頁會改為約略位置。"));
    }
    const body = document.createElement("p");
    body.className = "watch-body";
    W.text(body, record.content);
    item.appendChild(body);
    (record.photos || []).forEach(function (src, index) {
      const img = document.createElement("img");
      img.src = src;
      img.alt = "投稿照片 " + (index + 1);
      item.appendChild(img);
    });
    if (record.status === "pending") {
      const actions = document.createElement("div");
      actions.className = "admin-actions";
      const approve = document.createElement("button");
      approve.type = "button";
      approve.className = "btn btn-primary";
      approve.textContent = "通過";
      approve.addEventListener("click", async function () {
        try {
          await Store.approve(record.id);
          await load();
        } catch (error) {
          W.text(status, error.message || "未能通過這則投稿。");
        }
      });
      const reject = document.createElement("button");
      reject.type = "button";
      reject.className = "btn btn-secondary";
      reject.textContent = "拒絕";
      reject.addEventListener("click", async function () {
        try {
          await Store.reject(record.id);
          await load();
        } catch (error) {
          W.text(status, error.message || "未能拒絕這則投稿。");
        }
      });
      actions.appendChild(approve);
      actions.appendChild(reject);
      item.appendChild(actions);
    }
    return item;
  }

  async function load() {
    W.clear(list);
    const rows = await Store.listByStatus(view);
    if (!rows.length) {
      W.text(status, view === "pending" ? "目前沒有待審投稿。" : "這個分類目前沒有紀錄。");
      return;
    }
    W.text(status, "");
    rows.forEach(function (record) { list.appendChild(renderItem(record)); });
  }

  filters.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-view]");
    if (!button) return;
    view = button.getAttribute("data-view");
    filters.querySelectorAll("button").forEach(function (node) {
      node.setAttribute("aria-pressed", node === button ? "true" : "false");
    });
    load().catch(function () { W.text(status, "未能讀取投稿。"); });
  });

  load().catch(function () { W.text(status, "未能讀取此裝置的投稿。"); });
})();
