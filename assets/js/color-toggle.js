(() => {
  const badge = document.getElementById("header-icon-badge");
  const button = document.getElementById("search-button");
  const targets = [badge, button].filter(Boolean);
  if (targets.length === 0) return;

  const themes = [
    { base: "bg-yellow-600", hover: "bg-yellow-700", hold: "bg-yellow-500" },
    { base: "bg-blue-500", hover: "bg-blue-600", hold: "bg-blue-400" },
  ];
  const key = "colorIndex";

  const prev = sessionStorage.getItem(key);
  const nextIndex = prev === "0" ? 1 : 0;
  sessionStorage.setItem(key, String(nextIndex));

  const current = themes[nextIndex];
  const other = themes[nextIndex === 0 ? 1 : 0];

  targets.forEach((el) => {
    el.classList.remove(other.base, other.hover, other.hold);
    el.classList.add(current.base);
  });

  if (button) {
    let isHovered = false;
    let isHolding = false;

    const syncButtonState = () => {
      button.classList.remove(current.base, current.hover, current.hold);
      if (isHolding) {
        button.classList.add(current.hold);
      } else if (isHovered) {
        button.classList.add(current.hover);
      } else {
        button.classList.add(current.base);
      }
    };

    button.addEventListener("mouseenter", () => {
      isHovered = true;
      syncButtonState();
    });

    button.addEventListener("mouseleave", () => {
      isHovered = false;
      isHolding = false;
      syncButtonState();
    });

    button.addEventListener("pointerdown", () => {
      isHolding = true;
      syncButtonState();
    });

    const releaseHold = () => {
      if (!isHolding) return;
      isHolding = false;
      syncButtonState();
    };

    button.addEventListener("pointerup", releaseHold);
    button.addEventListener("pointercancel", releaseHold);
    window.addEventListener("pointerup", releaseHold);
  }
})();
