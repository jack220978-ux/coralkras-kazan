"use strict";

(() => {
  const wheel = CoralkrasWheel;
  const viewer = document.querySelector("#viewer");
  const canvas = document.querySelector("#wheel-3d");
  const flatCanvas = document.querySelector("#wheel-flat");
  const hint = document.querySelector("#viewer-hint");
  const preview = document.querySelector("#preview-status");
  const orderFinish = document.querySelector("#order-finish");
  const paintName = document.querySelector("#paint-name");
  const quote = document.querySelector("#quote-form");
  const controls = document.querySelector("#primerka");

  const options = { model: wheel.models, paint: wheel.paints, finish: wheel.finishes };
  const groups = {
    model: document.querySelector("#models"),
    paint: document.querySelector("#paints"),
    finish: document.querySelector("#finishes"),
  };
  const state = { model: wheel.models[2], paint: wheel.paints[2], finish: wheel.finishes[2] };
  let scene;
  let contextLost = false;
  let pointer;

  function update() {
    const { model, paint, finish } = state;
    paintName.textContent = paint.label;
    preview.value = orderFinish.value = paint.label + " · " + finish.label;
    flatCanvas.setAttribute("aria-label", "Диск, рисунок «" + model.label + "», " + paint.label + ", " + finish.label);
    for (const [key, group] of Object.entries(groups)) {
      for (const button of group.querySelectorAll("button")) {
        button.setAttribute("aria-pressed", String(button.value === state[key].id));
      }
    }
    wheel.drawFlat(flatCanvas, model, paint, finish);
    if (scene && !contextLost) scene.style(model, paint, finish);
  }

  for (const [key, group] of Object.entries(groups)) {
    for (const choice of options[key]) {
      const button = document.createElement("button");
      button.type = "button";
      button.value = choice.id;
      if (key === "paint") {
        button.className = "swatch";
        button.setAttribute("aria-label", choice.label);
        button.title = choice.label;
        button.style.setProperty("--paint", choice.hex);
        const dot = document.createElement("i");
        dot.setAttribute("aria-hidden", "true");
        button.append(dot);
      } else {
        button.textContent = choice.control || choice.label;
      }
      button.addEventListener("click", () => {
        state[key] = choice;
        update();
      });
      group.append(button);
    }
  }

  document.querySelector("#shuffle").addEventListener("click", () => {
    for (const [key, list] of Object.entries(options)) {
      const otherChoices = list.filter(choice => choice !== state[key]);
      state[key] = otherChoices[Math.floor(Math.random() * otherChoices.length)];
    }
    update();
  });
  controls.addEventListener("submit", event => event.preventDefault());

  for (const button of document.querySelectorAll("[data-try-finish]")) {
    button.addEventListener("click", () => {
      state.finish = wheel.finishes.find(finish => finish.id === button.dataset.tryFinish);
      update();
      groups.finish.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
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
      "Цвет: " + state.paint.label,
      "Поверхность: " + state.finish.label,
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

  update();
  setViewerMode(false);
  if (window.THREE) {
    try {
      scene = wheel.create3D(canvas, document.querySelector("#scene-space"));
      setViewerMode(true);
      canvas.setAttribute("aria-label", "Объёмный диск. Для поворота нажмите стрелки влево и вправо.");
      update();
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
    update();
  });

  document.querySelector("#turn-left").addEventListener("click", () => scene.turn(-.28));
  document.querySelector("#turn-right").addEventListener("click", () => scene.turn(.28));
  canvas.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    scene.turn(event.key === "ArrowLeft" ? -.28 : .28);
  });
  canvas.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !event.isPrimary) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, touch: event.pointerType === "touch" };
    canvas.setPointerCapture(pointer.id);
  });
  canvas.addEventListener("pointermove", event => {
    if (pointer?.id !== event.pointerId) return;
    const dx = (event.clientX - pointer.x) * .012;
    const dy = pointer.touch ? 0 : (event.clientY - pointer.y) * .007;
    scene.turn(dx, dy);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });
  for (const eventName of ["pointerup", "pointercancel", "lostpointercapture"]) {
    canvas.addEventListener(eventName, event => {
      if (pointer?.id === event.pointerId) pointer = undefined;
    });
  }
})();
