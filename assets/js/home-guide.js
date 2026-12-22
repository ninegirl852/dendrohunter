(function () {
  const fab = document.getElementById("guide-fab");
  const modal = document.getElementById("guide-modal");
  const dialog = document.getElementById("guide-modal-dialog");
  const closeBtn = document.getElementById("guide-modal-close");
  const backdrop = document.getElementById("guide-modal-backdrop");
  if (!fab || !modal || !dialog || !closeBtn || !backdrop) return;

  let lastFocus = null;

  function focusables() {
    return Array.prototype.slice.call(dialog.querySelectorAll("a, button"));
  }

  function openModal() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("guide-modal-open");
    closeBtn.focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove("guide-modal-open");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  fab.addEventListener("click", openModal);
  closeBtn.addEventListener("click", closeModal);
  backdrop.addEventListener("click", closeModal);

  document.addEventListener("keydown", function (event) {
    if (modal.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeModal();
      return;
    }
    if (event.key !== "Tab") return;
    const items = focusables();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
})();
