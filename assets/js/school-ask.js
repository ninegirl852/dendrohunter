(function () {
  const S = window.DendroSchool;
  const log = document.getElementById("chat-log");
  const chips = document.getElementById("ask-chips");
  const form = document.getElementById("ask-form");
  const input = document.getElementById("ask-input");
  const starters = [
    "木棉的花是甚麼顏色？",
    "洋紫荊有甚麼特別？",
    "為甚麼榕樹會有氣根？",
    "樹木如何幫助改善城市環境？",
    "如何觀察一棵樹是否健康？"
  ];
  let knowledge = null;

  function addBubble(role, message) {
    const bubble = document.createElement("p");
    bubble.className = "bubble " + role;
    bubble.textContent = message;
    log.appendChild(bubble);
  }

  function score(entry, question) {
    return entry.triggers.reduce(function (total, trigger) {
      return question.indexOf(trigger) !== -1 ? total + trigger.length : total;
    }, 0);
  }

  function answer(question) {
    const clean = question.trim();
    if (!clean) return;
    addBubble("user", clean);
    if (!knowledge) {
      addBubble("xiaozi", "資料不足。知識庫尚未載入。");
      return;
    }
    let best = null;
    let bestScore = 0;
    knowledge.entries.forEach(function (entry) {
      const value = score(entry, clean);
      if (value > bestScore) {
        best = entry;
        bestScore = value;
      }
    });
    if (!best || bestScore < 2) {
      addBubble("xiaozi", knowledge.unknown);
      return;
    }
    let reply = best.answer;
    if (best.followups && best.followups.length) {
      reply += "\n\n可以再問：" + best.followups.join(" ");
    }
    if (best.sources && best.sources.length) {
      const source = best.sources[0];
      const label = typeof source === "string" ? source : (source.title || source.url);
      const date = typeof source === "object" && source.verified_date ? "（" + source.verified_date + "）" : "";
      reply += "\n\n資料來源：" + label + date;
    }
    addBubble("xiaozi", reply);
  }

  starters.forEach(function (question) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = question;
    button.addEventListener("click", function () { answer(question); });
    chips.appendChild(button);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    answer(input.value);
    input.value = "";
  });

  S.loadJson(S.QA_URL).then(function (data) {
    knowledge = data;
    addBubble("xiaozi", "你好，我是小紫。你可以問已收錄的樹木問題。我是學習示範版，尚未連接即時生成式 AI。");
  }).catch(function () {
    addBubble("xiaozi", "資料不足。暫時未能載入問答知識庫。");
  });
})();
