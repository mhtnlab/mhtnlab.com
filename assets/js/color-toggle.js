(() => {
  const badge = document.getElementById("header-icon-badge");
  const button = document.getElementById("search-button");
  const targets = [badge, button].filter(Boolean);
  if (targets.length === 0) return;

  const themes = [
    { base: "bg-yellow-600", hover: "bg-yellow-700" },
    { base: "bg-blue-500", hover: "bg-blue-600" },
  ];
  const key = "colorIndex";

  const prev = sessionStorage.getItem(key);
  const nextIndex = prev === "0" ? 1 : 0;
  sessionStorage.setItem(key, String(nextIndex));

  const current = themes[nextIndex];
  const other = themes[nextIndex === 0 ? 1 : 0];

  targets.forEach((el) => {
    el.classList.remove(other.base, other.hover);
    el.classList.add(current.base);
  });

  if (button) {
    button.addEventListener("mouseenter", () => {
      button.classList.remove(current.base);
      button.classList.add(current.hover);
    });

    button.addEventListener("mouseleave", () => {
      button.classList.remove(current.hover);
      button.classList.add(current.base);
    });
  }
})();
