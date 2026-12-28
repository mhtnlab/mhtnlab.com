(() => {
  const badge = document.getElementById("header-icon-badge");
  const button = document.getElementById("search-button");
  const targets = [badge, button].filter(Boolean);
  if (targets.length === 0) return;

  const classes = ["bg-yellow-600", "bg-blue-500"];
  const key = "colorIndex";

  const prev = sessionStorage.getItem(key);
  const nextIndex = prev === "0" ? 1 : 0;
  sessionStorage.setItem(key, String(nextIndex));

  const activeClass = classes[nextIndex];
  targets.forEach((el) => {
    classes.forEach((cls) => {
      el.classList.toggle(cls, cls === activeClass);
    });
  });
})();
