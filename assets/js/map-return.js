(function () {
  const SNAPSHOT_KEY = "dendro_map_return";

  function readCoord(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }

  function readPoint(value) {
    if (!value || typeof value !== "object") return null;
    const lat = readCoord(value.lat);
    const lng = readCoord(value.lng);
    if (lat == null || lng == null) return null;
    return { lat: lat, lng: lng };
  }

  function readSnapshot() {
    try {
      const raw = sessionStorage.getItem(SNAPSHOT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return null;
      const park = typeof parsed.park === "string" ? parsed.park.trim() : "";
      return {
        park: park || null,
        inPark: Boolean(parsed.inPark),
        view3d: Boolean(parsed.view3d),
        mockGps: Boolean(parsed.mockGps),
        mockPlaced: Boolean(parsed.mockPlaced),
        playerPos: readPoint(parsed.playerPos),
        virtualPos: readPoint(parsed.virtualPos),
      };
    } catch (error) {
      return null;
    }
  }

  function saveSnapshot(snapshot) {
    try {
      sessionStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshot));
      return true;
    } catch (error) {
      return false;
    }
  }

  function clearSnapshot() {
    try {
      sessionStorage.removeItem(SNAPSHOT_KEY);
    } catch (error) {
      /* private mode */
    }
  }

  window.DendroMapReturn = {
    key: SNAPSHOT_KEY,
    read: readSnapshot,
    save: saveSnapshot,
    clear: clearSnapshot,
  };

  const params = new URLSearchParams(window.location.search);
  if (params.get("from") !== "map") return;

  const park = (params.get("park") || "").trim();
  const explorerParams = new URLSearchParams();
  explorerParams.set("return", "map");
  if (park) explorerParams.set("park", park);
  const explorerHref = "./explorer.html?" + explorerParams.toString();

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
