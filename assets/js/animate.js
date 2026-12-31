(() => {
  const NS = "http://www.w3.org/2000/svg";
  const ICONS = {
    close: `<svg xmlns="${NS}" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 3.2l5.6 5.6M8.8 3.2l-5.6 5.6"/></svg>`,
    minimize: `<svg xmlns="${NS}" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M3.1 6h5.8"/></svg>`,
    maximize: `<svg xmlns="${NS}" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M2.85 2.85H7.95L2.85 7.95zm6.3 6.3H4.05L9.15 4.05z"/></svg>`,
  };

  document.querySelectorAll(".macos-terminal__lights").forEach((group) => {
    for (const [role, svg] of Object.entries(ICONS)) {
      const dot = group.querySelector(`.macos-terminal__dot--${role}`);
      if (!dot || dot.querySelector("svg")) continue;
      dot.insertAdjacentHTML("beforeend", svg);
    }
  });
})();
