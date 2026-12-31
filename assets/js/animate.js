(() => {
  const initColorToggle = () => {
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
  };

  const initTrafficLights = () => {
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
  };

  const run = () => {
    initColorToggle();
    initTrafficLights();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run, { once: true });
  } else {
    run();
  }
})();
