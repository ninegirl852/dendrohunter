(function () {
  const S = window.DendroSchool;
  const ATTEMPT_SIZE = 3;
  let bank = [];
  let questions = [];
  let index = 0;
  let score = 0;
  let locked = false;

  function drawAttempt(source) {
    const pool = source.slice();
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const swap = pool[i];
      pool[i] = pool[j];
      pool[j] = swap;
    }
    return pool.slice(0, ATTEMPT_SIZE);
  }

  function startAttempt() {
    questions = drawAttempt(bank);
    index = 0;
    score = 0;
    showQuestion();
  }

  function showQuestion() {
    locked = false;
    const item = questions[index];
    document.getElementById("quiz-result").hidden = true;
    document.getElementById("quiz-panel").hidden = false;
    document.getElementById("quiz-next").hidden = true;
    S.text(document.getElementById("quiz-progress"), "第 " + (index + 1) + " / " + questions.length + " 題");
    S.text(document.getElementById("quiz-question"), item.question);
    S.text(document.getElementById("quiz-feedback"), "");
    const box = document.getElementById("quiz-choices");
    box.replaceChildren();
    item.options.forEach(function (option) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = option;
      button.addEventListener("click", function () { choose(button, option, item); });
      box.appendChild(button);
    });
  }

  function choose(button, option, item) {
    if (locked) return;
    locked = true;
    const correct = option === item.answer;
    if (correct) score += 1;
    button.classList.add(correct ? "is-correct" : "is-wrong");
    Array.prototype.forEach.call(document.querySelectorAll("#quiz-choices button"), function (node) {
      node.disabled = true;
      if (node.textContent === item.answer) node.classList.add("is-correct");
    });
    S.text(document.getElementById("quiz-feedback"), (correct ? "答對了。" : "答錯了。") + item.explanation);
    document.getElementById("quiz-next").hidden = false;
    document.getElementById("quiz-next").textContent = index === questions.length - 1 ? "查看分數" : "下一題";
  }

  function finish() {
    const rewards = S.saveQuizResult(score, questions.length);
    document.getElementById("quiz-panel").hidden = true;
    document.getElementById("quiz-result").hidden = false;
    S.text(document.getElementById("quiz-score"), "你答對 " + score + " / " + questions.length + " 題。");
    S.text(document.getElementById("quiz-reward"), "已記錄徽章：" + rewards.badges.join("、") + "。虛擬種子 " + rewards.seeds + " 顆。這些獎勵存在學堂專用紀錄，沒有改動遊戲園圃。");
  }

  document.getElementById("quiz-next").addEventListener("click", function () {
    if (index >= questions.length - 1) finish();
    else {
      index += 1;
      showQuestion();
    }
  });
  document.getElementById("quiz-retry").addEventListener("click", function () {
    startAttempt();
  });

  S.loadJson(S.QUIZ_URL).then(function (data) {
    bank = data.questions || [];
    if (bank.length < ATTEMPT_SIZE) throw new Error("quiz");
    startAttempt();
  }).catch(function () {
    S.text(document.getElementById("quiz-progress"), "暫時未能載入題目。");
  });
})();
