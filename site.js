"use strict";

(() => {
  const wheel = CoralkrasWheel;
  const viewer = document.querySelector("#viewer");
  const canvas = document.querySelector("#wheel-3d");
  const flatCanvas = document.querySelector("#wheel-flat");
  const hint = document.querySelector("#viewer-hint");
  const preview = document.querySelector("#preview-status");
  const orderFinish = document.querySelector("#order-finish");
  const quote = document.querySelector("#quote-form");
  const controls = document.querySelector("#primerka");

  let scene;
  let contextLost = false;
  const picker = wheel.mountPicker(controls, ({ model, paint, finish }) => {
    preview.value = orderFinish.value = paint.label + " · " + finish.label;
    flatCanvas.setAttribute("aria-label", "Диск, рисунок «" + model.label + "», " + paint.label + ", " + finish.label);
    wheel.drawFlat(flatCanvas, model, paint, finish);
    if (scene && !contextLost) scene.style(model, paint, finish);
  });
  for (const button of document.querySelectorAll("[data-try-finish]")) {
    button.addEventListener("click", () => {
      picker.selectFinish(button.dataset.tryFinish);
      controls.scrollIntoView({ block: "center" });
    });
  }

  quote.addEventListener("submit", event => {
    event.preventDefault();
    const quoteData = new FormData(quote);
    const diameter = quoteData.get("diameter") || "уточню позже";
    const quantity = quoteData.get("quantity");
    const message = [
      "Здравствуйте! Подскажите стоимость порошковой покраски дисков.",
      "Диаметр: " + diameter,
      "Количество: " + quantity,
      "Цвет: " + picker.state.paint.label,
      "Поверхность: " + picker.state.finish.label,
    ].join("\n");
    const contact = new URL("https://wa.me/79047602766");
    contact.searchParams.set("text", message);
    window.open(contact.href, "_blank", "noopener,noreferrer");
  });

  function setViewerMode(active) {
    viewer.classList.toggle("has-3d", active);
    hint.textContent = active ? "Потяните, чтобы повернуть" : "Изображение диска";
    canvas.setAttribute("aria-hidden", String(!active));
    flatCanvas.setAttribute("aria-hidden", String(active));
    canvas.tabIndex = active ? 0 : -1;
  }

  picker.sync();
  setViewerMode(false);
  if (window.THREE) {
    try {
      scene = wheel.create3D(canvas, document.querySelector("#scene-space"));
      setViewerMode(true);
      canvas.setAttribute("aria-label", "Объёмный диск. Для поворота нажмите стрелки влево и вправо.");
      picker.sync();
    } catch {
      setViewerMode(false);
    }
  }

  if (!scene) return;

  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    contextLost = true;
    scene.suspend();
    setViewerMode(false);
  });
  canvas.addEventListener("webglcontextrestored", () => {
    contextLost = false;
    setViewerMode(true);
    scene.resume();
    picker.sync();
  });

  wheel.bindRotation(canvas, scene, document.querySelector("#turn-left"), document.querySelector("#turn-right"));
})();
