(function () {
  const params = new URLSearchParams(window.location.search);
  if (params.get("from") !== "map") return;

  const park = (params.get("park") || "").trim();
  const explorerHref = park
    ? "./explorer.html?park=" + encodeURIComponent(park)
    : "./explorer.html";

  const box = document.getElementById("map-return");
  const link = document.getElementById("map-return-link");
  if (box && link) {
    link.setAttribute("href", explorerHref);
    box.hidden = false;
  }

  function withMapContext(href) {
    let url;
    try {
      url = new URL(href, window.location.href);
    } catch (error) {
      return href;
    }
    const page = url.pathname.split("/").pop();
    if (page !== "journal.html" && page !== "garden.html") return href;
    url.searchParams.set("from", "map");
    if (park) url.searchParams.set("park", park);
    else url.searchParams.delete("park");
    return "./" + page + url.search + url.hash;
  }

  document.querySelectorAll('a[href*="journal.html"], a[href*="garden.html"]').forEach(function (anchor) {
    const href = anchor.getAttribute("href");
    if (!href) return;
    anchor.setAttribute("href", withMapContext(href));
  });
})();
