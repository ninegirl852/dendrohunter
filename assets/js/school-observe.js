(function () {
  const S = window.DendroSchool;
  const steps = [
    {
      question: "先看葉子。哪一項最接近你看到的？",
      choices: [
        { label: "葉端兩淺裂，形狀像羊蹄", species: ["洋紫荊"] },
        { label: "掌狀複葉，小葉 5 至 7 塊", species: ["木棉"] },
        { label: "二回羽狀複葉，形態像雀鳥羽毛", species: ["鳳凰木"] },
        { label: "羽狀複葉，小葉 7 至 9 對", species: ["黃槐決明(黃槐)"] },
        { label: "單葉，有明顯的離基三出脈", species: ["樟"] },
        { label: "單葉革質，橢圓形至倒卵形", species: ["榕樹(細葉榕)"] },
        { label: "以上都不像，或我還不肯定", species: [] }
      ]
    },
    {
      question: "再看花朵或枝條。哪一項最接近？",
      choices: [
        { label: "花瓣紫紅色", species: ["洋紫荊"] },
        { label: "花多為紅色，亦有橙紅或黃色", species: ["木棉"] },
        { label: "花猩紅色至橙紅色", species: ["鳳凰木"] },
        { label: "花黃色", species: ["黃槐決明(黃槐)"] },
        { label: "花綠白色至黃綠色，或全株有樟腦氣味", species: ["樟"] },
        { label: "枝條有下垂氣根", species: ["榕樹(細葉榕)"] },
        { label: "暫時看不到花，也不肯定", species: [] }
      ]
    }
  ];
  let stepIndex = 0;
  let picked = [];

  function renderStep() {
    const step = steps[stepIndex];
    S.text(document.getElementById("observe-step"), "步驟 " + (stepIndex + 1) + " / " + steps.length);
    S.text(document.getElementById("observe-question"), step.question);
    const box = document.getElementById("observe-choices");
    box.replaceChildren();
    document.getElementById("observe-actions").replaceChildren();
    S.text(document.getElementById("observe-result"), "");
    step.choices.forEach(function (choice) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = choice.label;
      button.addEventListener("click", function () {
        picked.push(choice.species);
        if (stepIndex < steps.length - 1) {
          stepIndex += 1;
          renderStep();
        } else {
          finish();
        }
      });
      box.appendChild(button);
    });
  }

  function finish() {
    document.getElementById("observe-choices").replaceChildren();
    S.text(document.getElementById("observe-step"), "觀察結果");
    S.text(document.getElementById("observe-question"), "根據你選的特徵");
    const first = picked[0] || [];
    const second = picked[1] || [];
    let match = "";
    if (first.length === 1 && second.length === 1 && first[0] === second[0]) match = first[0];
    else if (first.length === 1 && second.length === 0) match = first[0];
    else if (first.length === 0 && second.length === 1) match = second[0];
    const result = document.getElementById("observe-result");
    const actions = document.getElementById("observe-actions");
    if (!match) {
      S.text(result, "資料不足。這兩步的觀察未能對上同一種已收錄樹木，所以不能確定樹種。這也不是照片辨識結果。");
    } else {
      S.text(result, "觀察提示較接近「" + match + "」。請再對照學習卡片上的已核實特徵。這不是照片辨識，也不能單憑這兩步確定樹種。");
      const detail = document.createElement("a");
      detail.className = "btn btn-primary";
      detail.href = "./school-tree.html?name=" + encodeURIComponent(match);
      detail.textContent = "查看這棵樹的卡片";
      actions.appendChild(detail);
    }
    const again = document.createElement("button");
    again.type = "button";
    again.className = "btn btn-secondary";
    again.textContent = "重新觀察";
    again.addEventListener("click", function () {
      stepIndex = 0;
      picked = [];
      renderStep();
    });
    actions.appendChild(again);
  }

  renderStep();
})();
