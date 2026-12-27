(() => {
  const badge = document.getElementById("header-icon-badge");
  if (!badge) return;

  const classes = ["bg-yellow-600", "bg-blue-500"];
  const key = "headerIconColorIndex";

  const prev = sessionStorage.getItem(key);
  const nextIndex = prev === "0" ? 1 : 0;
  sessionStorage.setItem(key, String(nextIndex));

  const activeClass = classes[nextIndex];
  classes.forEach((cls) => {
    badge.classList.toggle(cls, cls === activeClass);
  });
})();
