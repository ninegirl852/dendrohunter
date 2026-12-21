(function () {
  const S = window.DendroSchool;
  const box = document.getElementById("reward-box");
  const rewards = S.readRewards();
  if (!rewards.attempts) return;
  S.text(box, "最近分數 " + rewards.lastScore + " 分，最高 " + rewards.bestScore + " 分。虛擬種子 " + rewards.seeds + " 顆。徽章：" + (rewards.badges.join("、") || "尚未取得") + "。這些紀錄與遊戲園圃分開保存。");
})();
