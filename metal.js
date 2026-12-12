"use strict";

function buildCoralkrasFrame(T, group, painted) {
  const points = [[-.98,-.64],[-.66,-1.01],[.58,-1.01],[.99,-.64],[.99,.57],[.57,.99],[-.64,.99],[-.98,.57]];
  const loops = [
    { x:-.57, y:.10, z:0, sx:1, sy:1.11, rx:.12, ry:-.11, rz:-.17, color:"#446978" },
    { x:.70, y:-.04, z:.02, sx:.93, sy:.95, rx:1.24, ry:.12, rz:.24, color:"#637d8f" },
  ];
  for (const loop of loops) {
    const outer = new T.Shape(points.map(([x,y]) => new T.Vector2(x,y)));
    const opening = new T.Path(points.slice().reverse().map(([x,y]) => new T.Vector2(x*.70,y*.72)));
    outer.holes.push(opening);
    const geometry = new T.ExtrudeGeometry(outer, {
      depth:.23, bevelEnabled:true, bevelSize:.051, bevelThickness:.049, bevelSegments:4, curveSegments:4,
    });
    geometry.translate(0,0,-.115);
    const coating = painted.clone();
    coating.color.set(loop.color);
    coating.metalness = .82;
    coating.roughness = .27;
    coating.clearcoat = .49;
    const mesh = new T.Mesh(geometry, coating);
    mesh.position.set(loop.x,loop.y,loop.z);
    mesh.rotation.set(loop.rx,loop.ry,loop.rz);
    mesh.scale.set(loop.sx,loop.sy,1);
    group.add(mesh);
  }
}

function buildCoralkrasBike(T, group, material) {
  material.color.set("#277768");
  material.metalness = .68;
  material.roughness = .29;
  material.clearcoat = .58;
  const axis = new T.Vector3(0, 1, 0);
  function tube(a, b, radiusA, radiusB = radiusA) {
    const from = new T.Vector3(...a);
    const to = new T.Vector3(...b);
    const delta = to.clone().sub(from);
    const mesh = new T.Mesh(new T.CylinderGeometry(radiusB, radiusA, delta.length(), 28), material);
    mesh.position.copy(from.addScaledVector(delta, .5));
    mesh.quaternion.setFromUnitVectors(axis, delta.normalize());
    group.add(mesh);
  }
  const seat = [-.45,.78,0];
  const crank = [-.10,-.62,0];
  const head = [1.29,.55,0];
  const base = [1.16,.11,0];
  tube(seat, head, .077, .106);
  tube(crank, base, .132, .101);
  tube(crank, seat, .106, .074);
  tube([1.13,.04,0], [1.32,.62,0], .119);
  tube([-.06,-.62,-.21], [-.06,-.62,.21], .15);
  tube([-.49,.77,0], [-.53,.91,0], .084);
  for (const side of [-1, 1]) {
    const drop = [-1.55,-.41,side*.195];
    tube([-.45,.70,side*.04], drop, .056, .037);
    tube([-.12,-.64,side*.12], drop, .074, .048);
    tube([-1.55,-.41,side*.14], [-1.55,-.41,side*.26], .087);
  }
}

function buildCoralkrasBracket(T, group, material) {
  material.color.set("#9d603d");
  material.metalness = .72;
  material.roughness = .29;
  material.clearcoat = .37;
  function plate(points, holes, depth) {
    const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
    for (const [x, y, radius] of holes) {
      const cut = new T.Path();
      cut.absarc(x, y, radius, 0, 2 * Math.PI, true);
      shape.holes.push(cut);
    }
    return new T.Mesh(new T.ExtrudeGeometry(shape, {
      depth, bevelEnabled:true, bevelSegments:4, bevelSize:.06, bevelThickness:.055, curveSegments:28,
    }), material);
  }
  const flange = plate(
    [[-1.45,-.72],[-1.46,.47],[-1.08,.86],[-.49,.84],[-.18,1.02],[1.00,1.02],[1.37,.67],[1.34,-.72]],
    [[-1.04,.35,.225], [.59,.49,.31], [.89,-.32,.15], [-.85,-.35,.14]], .27,
  );
  flange.position.z = -.59;
  group.add(flange);
  const foot = plate(
    [[-1.44,-.74],[1.39,-.74],[1.35,.68],[1.13,.95],[-1.03,.95],[-1.45,.63]],
    [[-1.00,.51,.15],[.94,.51,.15]], .2,
  );
  foot.rotation.x = -Math.PI / 2;
  foot.position.set(0,-.82,.1);
  group.add(foot);
  for (const x of [-1.22,1.15]) {
    const rib = plate([[-.48,-.65],[.83,-.65],[-.48,.55]], [], .085);
    rib.rotation.y = -Math.PI / 2;
    rib.position.set(x,-.05,0);
    group.add(rib);
  }
}

const coralkrasParts = {
  velo: { label:"Велосипедная рама", poster:"assets/detal-velo.webp", build:buildCoralkrasBike, pose:[-.17,-.34] },
  moto: { label:"Мотокронштейн", poster:"assets/detal-moto.webp", build:buildCoralkrasBracket, pose:[-.29,-.63] },
  disk: { label:"Колёсный диск", pose:[-.18,-.58], build:CoralkrasWheel.createWheelModel },
  frame: { label:"Каркас из металлического профиля", poster:"assets/detal-frame.webp", build:buildCoralkrasFrame, pose:[-.28,-.48] },
};

(() => {
  const stage = document.querySelector("#viewer");
  const canvas = document.querySelector("#wheel-3d");
  const frame = document.querySelector("#scene-space");
  const motion = CoralkrasWheel.mountMotion(frame, document.querySelector("#motion-toggle"));
  const form = document.querySelector("#quote-form");
  const item = document.querySelector("#item");
  const poster = frame.querySelector("img");
  const flat = frame.querySelector("#wheel-flat");
  const controls = document.querySelector("#primerka");
  const name = document.querySelector("#part-name");
  const hint = document.querySelector("#part-hint");
  const buttons = Array.from(document.querySelectorAll("[data-select-part]"));
  const models = {};
  let selected = location.hash === "#primerka" ? "disk" : "frame";
  let scene;
  let active3D = false;
  const picker = CoralkrasWheel.mountPicker(controls, ({ model, paint, finish }) => {
    name.value = paint.label + " · " + finish.label;
    flat.setAttribute("aria-label","Диск «" + model.label + "», " + paint.label + ", " + finish.label);
    CoralkrasWheel.drawFlat(flat, model, paint, finish);
    if (active3D) scene.style(model, paint, finish);
  });

  function showPart(id) {
    const part = coralkrasParts[id];
    selected = id;
    const isWheel = id === "disk";
    controls.hidden = !isWheel;
    flat.hidden = !isWheel;
    poster.hidden = isWheel;
    if (isWheel) {
      picker.sync();
    } else {
      name.value = part.label;
      poster.src = part.poster;
      poster.alt = "Образец: " + part.label;
    }
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.selectPart === id));
    }
    for (const [key, model] of Object.entries(models)) model.visible = key === id;
    scene?.pose(...part.pose);
  }

  function setViewerMode(active) {
    active3D = active;
    stage.classList.toggle("has-3d",active);
    if (!active) stage.classList.remove("is-rendered");
    frame.classList.toggle("is-preview", !active);
    canvas.setAttribute("aria-hidden",String(!active));
    canvas.tabIndex = active ? 0 : -1;
    hint.textContent = active ? "Потяните, чтобы повернуть" : "Эскиз · потяните для наклона";
  }

  setViewerMode(false);
  CoralkrasWheel.bindRotation(canvas, frame, () => active3D ? scene : null,
    document.querySelector("#part-left"), document.querySelector("#part-right"));
  if (window.THREE) {
    try {
      scene = CoralkrasWheel.create3D(canvas, frame, motion, (T, root, material) => {
        let wheelDesigns;
        for (const [id, part] of Object.entries(coralkrasParts)) {
          const model = new T.Group();
          if (id === "disk") wheelDesigns = part.build(T, model, material);
          else part.build(T, model, material.clone());
          models[id] = model;
          root.add(model);
        }
        return wheelDesigns;
      });
      setViewerMode(true);
      canvas.addEventListener("webglcontextlost", event => {
        event.preventDefault();
        scene.suspend();
        setViewerMode(false);
      });
      canvas.addEventListener("webglcontextrestored", () => {
        setViewerMode(true);
        scene.resume();
        showPart(selected);
      });
    } catch {
      scene = undefined;
      setViewerMode(false);
    }
  }
  showPart(selected);
  for (const button of buttons) button.addEventListener("click", () => showPart(button.dataset.selectPart));
  for (const link of document.querySelectorAll("[data-show-part]")) {
    link.addEventListener("click", () => showPart(link.dataset.showPart));
  }

  let suggestedItem = "";
  for (const link of document.querySelectorAll("[data-item]")) {
    link.addEventListener("click", () => {
      if (!item.value.trim() || item.value === suggestedItem) {
        suggestedItem = link.dataset.item;
        item.value = suggestedItem;
        item.setCustomValidity("");
      }
    });
  }

  const photoInput = document.querySelector("#quote-photos");
  const photoList = document.querySelector("#photo-list");
  const photoFeedback = document.querySelector("#photo-feedback");
  const quoteFeedback = document.querySelector("#quote-feedback");
  const shareButton = document.querySelector("#share-quote");
  const chatButton = document.querySelector("#open-quote-chat");
  const photos = new Map();
  const maxPhotos = 4;
  const maxPhotoSize = 15 * 1024 * 1024;

  function updatePhotoOptions() {
    const files = [...photos.values()];
    photoList.hidden = files.length === 0;
    shareButton.hidden = !(files.length && navigator.share && navigator.canShare?.({ files }));
    chatButton.classList.toggle("button-main", shareButton.hidden);
    chatButton.classList.toggle("button-outline", !shareButton.hidden);
    quoteFeedback.textContent = shareButton.hidden
      ? "WhatsApp откроется с готовым текстом. Фото можно приложить в чате."
      : "В меню «Поделиться» выберите приложение и чат Coralkras. Через «Открыть WhatsApp» фото нужно приложить в чате.";
  }

  function photoKey(file) {
    return JSON.stringify([file.name, file.size, file.lastModified]);
  }

  function addPhoto(file, key) {
    photos.set(key, file);
    const row = document.createElement("li");
    const name = document.createElement("span");
    name.className = "photo-name";
    name.textContent = file.name;
    const preview = document.createElement("img");
    const previewUrl = URL.createObjectURL(file);
    preview.src = previewUrl;
    preview.alt = "";
    preview.addEventListener("error", () => {
      const placeholder = document.createElement("span");
      placeholder.className = "photo-placeholder";
      preview.replaceWith(placeholder);
    }, { once: true });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Убрать";
    remove.setAttribute("aria-label", "Убрать фото " + file.name);
    remove.addEventListener("click", () => {
      URL.revokeObjectURL(previewUrl);
      photos.delete(key);
      row.remove();
      photoFeedback.textContent = "";
      updatePhotoOptions();
      photoInput.focus();
    });
    row.append(preview, name, remove);
    photoList.append(row);
  }

  photoInput.addEventListener("change", () => {
    const errors = new Set();
    for (const file of photoInput.files) {
      const key = photoKey(file);
      if (photos.has(key)) continue;
      if (!/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name) || file.size === 0) {
        errors.add("Выберите фото в JPG, PNG, WebP или HEIC.");
      } else if (file.size > maxPhotoSize) {
        errors.add("Файл больше 15 МБ. Выберите фото меньшего размера.");
      } else if (photos.size >= maxPhotos) {
        errors.add("Можно добавить до 4 фото.");
      } else {
        addPhoto(file, key);
      }
    }
    photoInput.value = "";
    photoFeedback.textContent = [...errors].join(" ");
    updatePhotoOptions();
  });
  updatePhotoOptions();

  item.addEventListener("input", () => item.setCustomValidity(""));
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const data = new FormData(form);
    const product = data.get("item").trim();
    if (!product) {
      item.setCustomValidity("Укажите, какое изделие нужно покрасить.");
      item.reportValidity();
      return;
    }
    const details = data.get("details").trim();
    const lines = [
      "Здравствуйте! Нужен расчёт порошковой покраски.",
      "Изделие: " + product,
      "Габариты: " + (data.get("size").trim() || "уточню позже"),
      "Количество: " + data.get("quantity"),
    ];
    if (details) lines.push("Пожелания к работе: " + details);

    if (event.submitter === shareButton && !shareButton.hidden) {
      try {
        await navigator.share({ text: lines.join("\n"), files: [...photos.values()] });
        quoteFeedback.textContent = "Проверьте сообщение в выбранном приложении и отправьте его в чат Coralkras.";
      } catch (error) {
        if (error.name !== "AbortError") {
          quoteFeedback.textContent = "Не удалось открыть меню. Откройте WhatsApp и приложите фото в чате.";
        }
      }
      return;
    }
    if (photos.size) {
      lines.push("Фото изделия приложу в чате.");
      quoteFeedback.textContent = "В открывшемся чате приложите выбранные снимки перед отправкой.";
    }
    const contact = new URL("https://wa.me/79047602766");
    contact.searchParams.set("text", lines.join("\n"));
    window.open(contact.href, "_blank", "noopener,noreferrer");
  });
})();
