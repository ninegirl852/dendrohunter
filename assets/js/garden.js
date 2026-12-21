(function () {
  const J = window.DendroJournal;

  function text(node, value) {
    if (node) node.textContent = value == null ? "" : String(value);
  }

  function showStatus(message) {
    const node = document.getElementById("garden-status");
    node.hidden = !message;
    text(node, message || "");
  }

  function renderGarden() {
    const player = J.loadPlayer();
    text(document.getElementById("garden-fertilizer"), "肥料：" + player.fertilizer);
    text(document.getElementById("garden-count"), "植物：" + player.collectedSpecies.length);
    const grid = document.getElementById("garden-grid");
    const empty = document.getElementById("garden-empty");
    grid.replaceChildren();
    empty.hidden = player.collectedSpecies.length > 0;
    text(empty, "尚未收集任何樹木，先去探索地圖吧。");
    player.collectedSpecies.forEach(function (species) {
      const level = player.treeLevels[species] || 1;
      const maxed = level >= 5;
      const card = document.createElement("article");
      card.className = "journal-tree-card";
      const icon = document.createElement("div");
      icon.className = "stage-icon";
      icon.textContent = J.STAGE_ICONS[level - 1] || J.STAGE_ICONS[0];
      const title = document.createElement("h3");
      title.textContent = species;
      const levelText = document.createElement("p");
      levelText.textContent = "Lv." + level + " · " + (J.STAGE_NAMES[level - 1] || J.STAGE_NAMES[0]);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-primary";
      button.disabled = maxed;
      button.textContent = maxed ? "已達最高級" : "升級（消耗 1 肥料）";
      button.addEventListener("click", function () { upgrade(species); });
      card.append(icon, title, levelText, button);
      grid.appendChild(card);
    });
  }

  function upgrade(species) {
    const outcome = J.upgradeTree(J.loadPlayer(), species);
    if (!outcome.ok && outcome.reason === "max") showStatus("這棵樹已經長到最大。");
    else if (!outcome.ok) showStatus("肥料不足。可先完成任務、簽到或掃描樹木。");
    else {
      J.savePlayer(outcome.player);
      showStatus(species + " 長大成為「" + outcome.stage + "」。");
    }
    renderGarden();
  }

  renderGarden();
})();
