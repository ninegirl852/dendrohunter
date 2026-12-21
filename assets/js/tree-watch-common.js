(function (root) {
  const DEMO_LABEL = "Demo 示範版本：投稿資料目前只儲存在此裝置，尚未連接雲端資料庫。";
  const ROLES = ["學生", "居民", "街坊", "長者", "教師", "導師", "其他"];
  const PROBLEM_TYPES = [
    "樹木枯萎或葉片異常",
    "枯枝或折斷樹枝",
    "樹幹損傷",
    "樹木傾斜",
    "樹木附近環境問題",
    "其他"
  ];
  const STATUS_LABEL = {
    pending: "待審核",
    approved: "已通過",
    rejected: "未通過"
  };

  function text(node, value) {
    if (node) node.textContent = value == null ? "" : String(value);
  }

  function clear(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function today() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return now.getFullYear() + "-" + month + "-" + day;
  }

  function formatDate(value) {
    if (!value) return "";
    const date = new Date(value.length === 10 ? value + "T00:00:00" : value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleDateString("zh-HK", { year: "numeric", month: "long", day: "numeric" });
  }

  function excerpt(value, max) {
    const clean = String(value || "").replace(/\s+/g, " ").trim();
    if (clean.length <= max) return clean;
    return clean.slice(0, max) + "…";
  }

  function kindLabel(kind) {
    return kind === "problem" ? "樹木問題回報" : "公園美景分享";
  }

  function kindMark(kind) {
    return kind === "problem" ? "🌳" : "🌸";
  }

  function statusLabel(status) {
    return STATUS_LABEL[status] || status || "";
  }

  function queryId() {
    return new URLSearchParams(window.location.search).get("id") || "";
  }

  function setNav() {
    const toggle = document.getElementById("nav-toggle");
    const nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;
    function openNav(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "關閉" : "選單";
    }
    toggle.addEventListener("click", function () {
      openNav(!nav.classList.contains("is-open"));
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { openNav(false); });
    });
  }

  function fillDemoBanner() {
    const banner = document.getElementById("watch-banner");
    if (banner) text(banner, DEMO_LABEL);
  }

  function coverUrl(record) {
    return root.DendroTreeWatchStore.photoUrl(record, 0);
  }

  root.DendroTreeWatch = {
    DEMO_LABEL: DEMO_LABEL,
    ROLES: ROLES,
    PROBLEM_TYPES: PROBLEM_TYPES,
    text: text,
    clear: clear,
    today: today,
    formatDate: formatDate,
    excerpt: excerpt,
    kindLabel: kindLabel,
    kindMark: kindMark,
    statusLabel: statusLabel,
    queryId: queryId,
    setNav: setNav,
    fillDemoBanner: fillDemoBanner,
    coverUrl: coverUrl
  };

  setNav();
  fillDemoBanner();
})(window);
