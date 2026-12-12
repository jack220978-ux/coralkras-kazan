"use strict";

function buildCoralkrasFrame(T, group, painted) {
  painted.color.set("#7490a6");
  painted.metalness = .77;
  painted.roughness = .28;
  painted.clearcoat = .32;

  const brace = new T.MeshPhysicalMaterial({ color: 0x536e86, metalness: .72, roughness: .35, envMapIntensity: 1.14 });
  const edge = new T.LineBasicMaterial({ color: 0xa6d3ee, transparent: true, opacity: .32 });
  const plate = new T.MeshStandardMaterial({ color: 0x304c62, metalness: .66, roughness: .32 });
  const bolt = new T.MeshStandardMaterial({ color: 0x98b8ca, metalness: .8, roughness: .28 });
  const direction = new T.Vector3(0, 1, 0);

  function beam(from, to, width, material = painted) {
    const start = new T.Vector3(...from);
    const end = new T.Vector3(...to);
    const vector = end.clone().sub(start);
    const geometry = new T.BoxGeometry(width, vector.length() + width * .25, width);
    const mesh = new T.Mesh(geometry, material);
    mesh.position.copy(start.addScaledVector(vector, .5));
    mesh.quaternion.setFromUnitVectors(direction, vector.normalize());
    mesh.add(new T.LineSegments(new T.EdgesGeometry(geometry), edge));
    group.add(mesh);
  }

  const left = -1.42;
  const right = 1.42;
  const low = -1.03;
  const high = 1.03;
  const rear = -.65;
  const front = .65;

  for (const x of [left, right]) {
    for (const z of [rear, front]) {
      beam([x, low, z], [x, high, z], .142);
      const foot = new T.Mesh(new T.BoxGeometry(.34, .055, .34), plate);
      foot.position.set(x, low - .071, z);
      group.add(foot);
      for (const offset of [-.105, .105]) {
        const fastener = new T.Mesh(new T.CylinderGeometry(.026, .026, .028, 6), bolt);
        fastener.position.set(x + offset, low - .03, z + offset);
        group.add(fastener);
      }
    }
    for (const y of [low, high, -.05]) beam([x, y, rear], [x, y, front], y === -.05 ? .083 : .142);
  }
  for (const z of [rear, front]) {
    for (const y of [low, high, -.05]) beam([left, y, z], [right, y, z], y === -.05 ? .094 : .142);
  }
  beam([left, low, rear], [right, high, rear], .084, brace);
  beam([right, low, rear + .045], [left, high, rear + .045], .084, brace);
  for (const x of [-.71, 0, .71]) beam([x, low, rear], [x, low, front], .083, brace);
}

(() => {
  const stage = document.querySelector("#viewer");
  const canvas = document.querySelector("#wheel-3d");
  const frame = document.querySelector("#scene-space");
  const form = document.querySelector("#quote-form");
  const item = document.querySelector("#item");

  if (window.THREE) {
    try {
      const scene = CoralkrasWheel.create3D(canvas, frame, buildCoralkrasFrame);
      stage.classList.add("has-3d");
      canvas.addEventListener("webglcontextlost", event => {
        event.preventDefault();
        scene.suspend();
        stage.classList.remove("has-3d");
      });
      canvas.addEventListener("webglcontextrestored", () => {
        stage.classList.add("has-3d");
        scene.resume();
      });
    } catch {
      stage.classList.remove("has-3d");
    }
  }

  for (const link of document.querySelectorAll("[data-item]")) {
    link.addEventListener("click", () => {
      if (!item.value.trim()) item.value = link.dataset.item;
    });
  }

  item.addEventListener("input", () => item.setCustomValidity(""));
  form.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(form);
    const product = data.get("item").trim();
    if (!product) {
      item.setCustomValidity("Укажите, какое изделие нужно покрасить.");
      item.reportValidity();
      return;
    }
    const message = [
      "Здравствуйте! Нужен расчёт порошковой покраски.",
      "Изделие: " + product,
      "Габариты: " + (data.get("size").trim() || "уточню позже"),
      "Количество: " + data.get("quantity"),
      "Фото изделия приложу в чате.",
    ].join("\n");
    const contact = new URL("https://wa.me/79047602766");
    contact.searchParams.set("text", message);
    window.open(contact.href, "_blank", "noopener,noreferrer");
  });
})();
