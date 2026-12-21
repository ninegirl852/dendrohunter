(function () {
  const W = window.DendroTreeWatch;
  const Store = window.DendroTreeWatchStore;
  const grid = document.getElementById("watch-grid");
  const empty = document.getElementById("watch-empty");
  const filters = document.getElementById("watch-filters");
  let records = [];
  let filter = "all";
  let map = null;
  let markers = [];

  function card(record) {
    const link = document.createElement("a");
    link.className = "watch-record";
    link.href = "./watch-detail.html?id=" + encodeURIComponent(record.id);
    const img = document.createElement("img");
    img.src = W.coverUrl(record);
    img.alt = record.kind === "problem" ? "樹木問題插畫或照片" : (record.title || "公園美景");
    link.appendChild(img);
    const body = document.createElement("div");
    body.className = "watch-record-body";
    const kind = document.createElement("span");
    kind.className = "watch-kind watch-kind-" + record.kind;
    W.text(kind, W.kindMark(record.kind) + " " + W.kindLabel(record.kind));
    body.appendChild(kind);
    const title = document.createElement("h3");
    if (record.kind === "scenery") W.text(title, record.title);
    else W.text(title, record.problem_type || "樹木問題回報");
    body.appendChild(title);
    const meta = document.createElement("p");
    meta.className = "watch-meta";
    const bits = [record.location];
    if (record.tree_name) bits.push(record.tree_name);
    if (record.kind === "scenery" && record.contributor_role) bits.push(record.contributor_role);
    bits.push(W.formatDate(record.observed_on));
    W.text(meta, bits.filter(Boolean).join(" · "));
    body.appendChild(meta);
    if (record.kind === "problem") {
      const excerpt = document.createElement("p");
      W.text(excerpt, W.excerpt(record.content, 72));
      body.appendChild(excerpt);
    }
    link.appendChild(body);
    return link;
  }

  function renderList() {
    W.clear(grid);
    const visible = records.filter(function (record) {
      return filter === "all" || record.kind === filter;
    });
    empty.hidden = visible.length > 0;
    W.text(empty, visible.length ? "" : "這個分類目前沒有已通過的觀察紀錄。");
    visible.forEach(function (record) { grid.appendChild(card(record)); });
  }

  function iconFor(kind) {
    const mark = kind === "problem" ? "🌳" : "🌸";
    return L.divIcon({
      className: "watch-marker",
      html: "<span style=\"font-size:22px;line-height:1\">" + mark + "</span>",
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });
  }

  function renderMap() {
    if (!window.L) return;
    if (!map) {
      map = L.map("watch-map", { scrollWheelZoom: false, maxZoom: 15 }).setView([22.32, 114.17], 11);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 15,
        attribution: "&copy; OpenStreetMap"
      }).addTo(map);
    }
    markers.forEach(function (marker) { map.removeLayer(marker); });
    markers = [];
    const mapped = records.filter(function (record) { return record.gps_public && record.lat != null && record.lng != null; });
    mapped.forEach(function (record) {
      const marker = L.marker([record.lat, record.lng], { icon: iconFor(record.kind) }).addTo(map);
      const popup = document.createElement("div");
      popup.className = "watch-popup";
      const photo = W.coverUrl(record);
      if (photo) {
        const img = document.createElement("img");
        img.src = photo;
        img.alt = "";
        popup.appendChild(img);
      }
      const title = document.createElement("strong");
      W.text(title, record.kind === "scenery" ? record.title : (record.problem_type || "樹木問題回報"));
      popup.appendChild(title);
      const meta = document.createElement("div");
      W.text(meta, W.kindLabel(record.kind) + " · " + record.location + " · " + W.formatDate(record.observed_on));
      popup.appendChild(meta);
      const desc = document.createElement("p");
      W.text(desc, W.excerpt(record.content, 60));
      popup.appendChild(desc);
      marker.bindPopup(popup);
      markers.push(marker);
    });
    if (mapped.length === 1) {
      map.setView([mapped[0].lat, mapped[0].lng], 14);
    } else if (mapped.length > 1) {
      const bounds = L.latLngBounds(mapped.map(function (record) { return [record.lat, record.lng]; }));
      map.fitBounds(bounds.pad(0.35), { maxZoom: 14 });
    }
    setTimeout(function () { map.invalidateSize(); }, 50);
  }

  filters.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-filter]");
    if (!button) return;
    filter = button.getAttribute("data-filter");
    filters.querySelectorAll("button").forEach(function (node) {
      node.setAttribute("aria-pressed", node === button ? "true" : "false");
    });
    renderList();
  });

  Store.listApprovedPublic().then(function (rows) {
    records = rows;
    renderList();
    renderMap();
  }).catch(function () {
    W.text(empty, "未能讀取觀察紀錄。");
    empty.hidden = false;
  });
})();
