(function () {
  const W = window.DendroTreeWatch;
  const Store = window.DendroTreeWatchStore;
  const form = document.getElementById("watch-form");
  if (!form) return;
  const kind = form.getAttribute("data-kind");
  const photoInput = document.getElementById("photo-input");
  const preview = document.getElementById("photo-preview");
  const status = document.getElementById("submit-status");
  const success = document.getElementById("submit-success");
  const submitBtn = document.getElementById("submit-btn");
  const roleSelect = document.getElementById("role-select");
  const dateInput = document.getElementById("date-input");
  let photos = [];
  let gps = null;

  function setError(id, message) {
    const node = document.getElementById(id);
    if (!node) return;
    node.hidden = !message;
    W.text(node, message || "");
  }

  function fillRoles() {
    W.clear(roleSelect);
    W.ROLES.forEach(function (role) {
      const option = document.createElement("option");
      option.value = role;
      option.textContent = role;
      roleSelect.appendChild(option);
    });
  }

  function fillProblems() {
    const select = document.getElementById("problem-select");
    if (!select) return;
    W.clear(select);
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "請選擇問題類別";
    select.appendChild(placeholder);
    W.PROBLEM_TYPES.forEach(function (type) {
      const option = document.createElement("option");
      option.value = type;
      option.textContent = type;
      select.appendChild(option);
    });
  }

  function renderPreview() {
    W.clear(preview);
    photos.forEach(function (item, index) {
      const figure = document.createElement("figure");
      const img = document.createElement("img");
      img.src = item.url;
      img.alt = "照片預覽 " + (index + 1);
      figure.appendChild(img);
      const caption = document.createElement("figcaption");
      W.text(caption, index === 0 ? "封面" : "照片 " + (index + 1));
      figure.appendChild(caption);
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "刪除";
      remove.addEventListener("click", function () {
        URL.revokeObjectURL(item.url);
        photos.splice(index, 1);
        renderPreview();
      });
      figure.appendChild(remove);
      preview.appendChild(figure);
    });
  }

  async function addFiles(fileList) {
    setError("photo-error", "");
    const files = Array.prototype.slice.call(fileList || []);
    if (!files.length) return;
    if (photos.length + files.length > 5) {
      setError("photo-error", "最多只可上載 5 張照片。");
    }
    const room = Math.max(0, 5 - photos.length);
    const chosen = files.slice(0, room);
    for (let i = 0; i < chosen.length; i += 1) {
      try {
        const blob = await Store.compressPhoto(chosen[i]);
        photos.push({ blob: blob, url: URL.createObjectURL(blob) });
      } catch (error) {
        setError("photo-error", error.message || "未能處理照片。");
      }
    }
    photoInput.value = "";
    renderPreview();
  }

  photoInput.addEventListener("change", function () {
    addFiles(photoInput.files);
  });

  const gpsBtn = document.getElementById("gps-btn");
  if (gpsBtn) {
    gpsBtn.addEventListener("click", function () {
      const consent = document.getElementById("gps-consent");
      const gpsStatus = document.getElementById("gps-status");
      setError("gps-error", "");
      if (!consent.checked) {
        setError("gps-error", "如要取得位置，請先勾選同意。你也可以只填寫公園或地點。");
        return;
      }
      if (!navigator.geolocation) {
        W.text(gpsStatus, "此裝置未能提供位置。請改為填寫公園或地點。");
        return;
      }
      W.text(gpsStatus, "正在取得位置…");
      navigator.geolocation.getCurrentPosition(function (position) {
        gps = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          gps_source: "user"
        };
        W.text(gpsStatus, "已取得位置。公開頁只會顯示約略地點。");
      }, function () {
        gps = null;
        W.text(gpsStatus, "未能取得位置。請改為填寫公園或地點，仍然可以提交。");
      }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 });
    });
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    setError("title-error", "");
    setError("location-error", "");
    setError("content-error", "");
    setError("photo-error", "");
    setError("problem-error", "");
    W.text(status, "");
    const location = document.getElementById("location-input").value.trim();
    const content = document.getElementById("content-input").value.trim();
    const treeName = document.getElementById("tree-input").value.trim();
    const observed = dateInput.value || W.today();
    const role = roleSelect.value;
    const name = document.getElementById("name-input").value.trim();
    let ok = true;
    if (!location) { setError("location-error", "請填寫公園或地點。"); ok = false; }
    if (!content) { setError("content-error", kind === "problem" ? "請填寫問題描述。" : "請填寫分享內容。"); ok = false; }
    let title = "";
    let problemType = "";
    if (kind === "scenery") {
      title = document.getElementById("title-input").value.trim();
      if (!title) { setError("title-error", "請填寫標題。"); ok = false; }
      if (!photos.length) { setError("photo-error", "請至少上載一張照片。"); ok = false; }
    } else {
      problemType = document.getElementById("problem-select").value;
      if (!problemType) { setError("problem-error", "請選擇問題類別。"); ok = false; }
      title = problemType;
    }
    if (!ok) return;
    submitBtn.disabled = true;
    W.text(status, "正在送出…");
    try {
      await Store.submit({
        kind: kind,
        title: title,
        location: location,
        tree_name: treeName,
        content: content,
        problem_type: problemType,
        observed_on: observed,
        contributor_role: role,
        contributor_name: name,
        photos: photos.map(function (item) { return item.blob; }),
        lat: gps ? gps.lat : null,
        lng: gps ? gps.lng : null,
        gps_source: gps ? "user" : ""
      });
      form.hidden = true;
      success.hidden = false;
      W.text(success, kind === "scenery"
        ? "謝謝你分享公園美景！你的投稿已送交審核。"
        : "謝謝你的關注！你的公園靚相館紀錄已送交審核。");
      W.text(status, "");
    } catch (error) {
      submitBtn.disabled = false;
      W.text(status, error.message || "未能送出投稿。");
    }
  });

  fillRoles();
  fillProblems();
  dateInput.value = W.today();
})();
