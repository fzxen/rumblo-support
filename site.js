"use strict";

// Keep language and navigation popovers independent of the product viewer.
const menus = document.querySelectorAll(".popup");
document.addEventListener("click", event => {
  for (const menu of menus) {
    if (!menu.contains(event.target) || event.target.closest("a")) menu.open = false;
  }
});
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  for (const menu of menus) {
    if (!menu.open) continue;
    menu.open = false;
    menu.querySelector("summary").focus();
  }
});

function bindArrows(container, step) {
  container.querySelectorAll("[data-step]").forEach(button => {
    button.addEventListener("click", () => step(Number(button.dataset.step)));
  });
  container.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      step(event.key === "ArrowLeft" ? -1 : 1);
    }
  });
  let start;
  container.addEventListener("touchstart", e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, { passive: true });
  container.addEventListener("touchend", e => {
    if (!start) return;
    const end = e.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.6 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
    start = null;
  });
}

function setCurrent(buttons, index) {
  buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
}

// Read the name, artwork and validation status from the same compatibility list.
function controllerPreview(stage) {
  const models = document.querySelectorAll(".device");
  const picture = stage.querySelector(".hero-pad");
  const label = stage.querySelector("strong");
  const status = stage.querySelector(".preview-marker");
  let current = 0;
  function select(n) {
    current = (n + models.length) % models.length;
    const model = models[current];
    picture.src = model.querySelector("img").src;
    picture.alt = label.textContent = model.querySelector("strong").textContent;
    status.hidden = !model.hasAttribute("data-preview");
    if (!status.hidden) status.textContent = model.querySelector("small").textContent;
    setCurrent(models, current);
  }
  bindArrows(stage, delta => select(current + delta));
  models.forEach((model, i) => model.addEventListener("click", () => {
    select(i);
    const next = stage.querySelector('[data-step="1"]');
    next.focus({ preventScroll: true });
    stage.scrollIntoView({ block: "center" });
  }));
}

// The in-page feature switcher and the full-screen viewer share one selected screenshot.
function screenshots() {
  const tabs = document.querySelectorAll(".switches button");
  const screens = [...tabs].map(tab => document.getElementById(tab.getAttribute("aria-controls")));
  const modal = document.querySelector("dialog");
  const image = modal.querySelector("img");
  let current = 0;
  let opener;
  function renderImage() {
    const source = screens[current].querySelector("img");
    image.src = source.src;
    image.alt = source.alt;
    modal.querySelector("strong").textContent =
      tabs[current].textContent + "  ·  " + (current + 1) + " / " + screens.length;
  }
  function show(n) {
    current = (n + screens.length) % screens.length;
    setCurrent(tabs, current);
    screens.forEach((screen, i) => { screen.hidden = i !== current; });
    if (modal.open) renderImage();
  }
  tabs.forEach((tab, i) => tab.addEventListener("click", () => show(i)));
  function open(event) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || !modal.showModal) return;
    event.preventDefault();
    opener = event.currentTarget;
    renderImage();
    modal.showModal();
  }
  document.querySelectorAll(".screen, .peek").forEach(link => link.addEventListener("click", open));
  modal.querySelector(".dismiss").addEventListener("click", () => modal.close());
  modal.addEventListener("click", event => {
    if (event.target === modal || event.target.classList.contains("lightbox")) modal.close();
  });
  modal.addEventListener("close", () => {
    // Switching slides can hide the link that originally had keyboard focus.
    const returnTo = opener.closest("[hidden]") ? screens[current].querySelector("a") : opener;
    returnTo.focus({ preventScroll: true });
  });
  bindArrows(modal, delta => show(current + delta));
}

const stage = document.querySelector(".stage");
if (stage) {
  controllerPreview(stage);
  screenshots();
}
