"use strict";

const CoralkrasWheel = (() => {
  const paints = [
    { id: "black", label: "Чёрный", hex: "#24282c" },
    { id: "anthracite", label: "Антрацит", hex: "#41464b" },
    { id: "graphite", label: "Графит", hex: "#636e76" },
    { id: "steel", label: "Стальной серый", hex: "#889aa6" },
    { id: "silver", label: "Серебро", hex: "#c6cdd1" },
    { id: "white", label: "Белый", hex: "#eeeae3" },
    { id: "bronze", label: "Бронза", hex: "#8f704a" },
    { id: "copper", label: "Медь", hex: "#ac6246" },
    { id: "gold", label: "Золото", hex: "#ba9745" },
    { id: "champagne", label: "Шампань", hex: "#d0bb90" },
  ];
  const finishes = [
    { id: "matte", label: "Матовая", control: "Матовая", roughness: .65, metalness: .31, clearcoat: .02 },
    { id: "gloss", label: "Глянцевая", control: "Глянец", roughness: .20, metalness: .55, clearcoat: .85 },
    { id: "metal", label: "Металлик", control: "Металлик", roughness: .33, metalness: .74, clearcoat: .25 },
  ];
  const models = [
    {
      id: "wide", label: "Широкие",
      profile: [[.37,-.19],[.62,-.18],[1.27,-.23],[1.61,-.245],[1.64,.245],[1.28,.21],[.60,.18],[.37,.19]],
    },
    {
      id: "slim", label: "Тонкие",
      profile: [[.38,-.128],[.65,-.105],[1.34,-.076],[1.61,-.08],[1.64,.088],[1.29,.085],[.61,.12],[.38,.125]],
    },
    {
      id: "paired", label: "Парные",
      profile: [[.38,-.173],[.62,-.20],[1.07,-.28],[1.58,-.34],[1.63,-.21],[1.04,-.147],[.63,-.075],[.45,-.018],
        [.67,.023],[1.08,.065],[1.58,.22],[1.59,.345],[1.04,.182],[.60,.133],[.38,.166]],
    },
    {
      id: "star", label: "Звезда",
      profile: [[.37,-.16],[.67,-.15],[1.22,-.31],[1.56,-.44],[1.61,-.32],[1.27,-.185],[.85,0],
        [1.27,.185],[1.61,.32],[1.56,.44],[1.22,.31],[.67,.15],[.37,.16]],
    },
  ];

  function drawFlat(canvas, model, paint, finish) {
    const context = canvas.getContext("2d");
    const side = canvas.width;
    context.clearRect(0, 0, side, side);
    context.save();
    context.translate(side / 2, side / 2);
    context.scale(side * .225, side * .225);
    context.rotate(-Math.PI / 2);

    function circle(radius, fill, stroke, lineWidth = .017) {
      context.beginPath();
      context.arc(0, 0, radius, 0, 2 * Math.PI);
      if (fill) { context.fillStyle = fill; context.fill(); }
      if (stroke) { context.strokeStyle = stroke; context.lineWidth = lineWidth; context.stroke(); }
    }

    const sheen = finish.id === "gloss" ? .85 : finish.id === "metal" ? .56 : .33;
    const pigment = context.createLinearGradient(.9, 1.25, -.9, -1.25);
    pigment.addColorStop(0, "#ffffff");
    pigment.addColorStop(.24, paint.hex);
    pigment.addColorStop(.62, paint.hex);
    pigment.addColorStop(1, "#1a2022");
    const rimInside = context.createRadialGradient(0, 0, .5, 0, 0, 1.73);
    rimInside.addColorStop(0, "#111719");
    rimInside.addColorStop(.76, "#283136");
    rimInside.addColorStop(1, "#080b0d");
    circle(1.73, pigment, "#14191a", .034);
    circle(1.57, rimInside, "rgba(240,246,247,.52)", .032);
    circle(1.67, null, "rgba(247,249,248,.63)", .018);

    context.fillStyle = pigment;
    context.strokeStyle = `rgba(239,245,248,${sheen})`;
    context.lineWidth = .017;
    context.lineJoin = "round";
    for (let spoke = 0; spoke < 5; spoke += 1) {
      context.beginPath();
      for (const [index, [radius, width]] of model.profile.entries()) {
        if (index === 0) context.moveTo(radius, width);
        else context.lineTo(radius, width);
      }
      context.closePath();
      context.fill();
      context.stroke();
      context.rotate(2 * Math.PI / 5);
    }
    circle(.52, pigment, "#9babb4");
    if (finish.id === "metal") {
      context.save();
      context.globalCompositeOperation = "source-atop";
      for (let i = 0; i < 470; i += 1) {
        const angle = i * 2.399963;
        const radius = 1.66 * Math.sqrt(i / 470);
        context.fillStyle = i % 4 ? "#ffffff14" : "#131a1b58";
        context.fillRect(Math.sin(angle) * radius, Math.cos(angle) * radius, .009, .009);
      }
      context.restore();
    }
    for (let hole = 0; hole < 5; hole += 1) {
      context.save();
      context.rotate(2 * Math.PI * hole / 5);
      context.translate(.345, 0);
      circle(.063, "#11181b", "#999d9e", .014);
      context.restore();
    }
    circle(.215, "#2a3032", "#b7c1c5", .014);
    circle(.147, pigment, "#404c52", .018);
    context.restore();
  }

  function createWheelModel(T, group, painted) {
    const barrel = new T.MeshStandardMaterial({ color: 0x242b2f, roughness: .36, metalness: .63, side: T.DoubleSide });
    const darkTrim = new T.MeshStandardMaterial({ color: 0x181f23, roughness: .37, metalness: .60 });
    const fastener = new T.MeshStandardMaterial({ color: 0x8a9398, roughness: .35, metalness: .76 });

    function ring(points, material) {
      const geometry = new T.LatheGeometry(points.map(([radius, axial]) => new T.Vector2(radius, axial)), 112);
      geometry.rotateX(Math.PI / 2);
      group.add(new T.Mesh(geometry, material));
    }

    ring([[1.57,-.67],[1.66,-.67],[1.70,-.62],[1.70,-.52],[1.67,-.47],[1.62,-.44],
      [1.63,.37],[1.67,.39],[1.72,.43],[1.74,.49],[1.74,.54],[1.71,.58],
      [1.64,.58],[1.60,.53],[1.60,.43],[1.56,.39],[1.55,-.49],[1.57,-.55],[1.57,-.67]], painted);
    ring([[1.551,-.52],[1.54,-.44],[1.54,.29],[1.55,.37]], barrel);
    ring([[1.604,.535],[1.611,.561],[1.624,.571]], fastener);
    ring([[1.629,.534],[1.636,.516],[1.645,.521]], barrel);

    function roundShape(radius) {
      const shape = new T.Shape();
      shape.absarc(0, 0, radius, 0, 2 * Math.PI, false);
      return shape;
    }
    function cut(shape, x, y, radius) {
      const path = new T.Path();
      path.absarc(x, y, radius, 0, 2 * Math.PI, true);
      shape.holes.push(path);
    }
    const hub = roundShape(.535);
    cut(hub, 0, 0, .186);
    for (let index = 0; index < 5; index += 1) {
      const angle = index * 2 * Math.PI / 5 + Math.PI / 5;
      cut(hub, Math.cos(angle) * .347, Math.sin(angle) * .347, .072);
    }
    const hubGeometry = new T.ExtrudeGeometry(hub, {
      depth: .13, bevelEnabled: true, bevelThickness: .024, bevelSize: .024, bevelSegments: 3, curveSegments: 24,
    });
    const hubMesh = new T.Mesh(hubGeometry, painted);
    hubMesh.position.z = .16;
    group.add(hubMesh);
    const rearHub = new T.CylinderGeometry(.48, .51, .14, 64);
    rearHub.rotateX(Math.PI / 2);
    const rearHubMesh = new T.Mesh(rearHub, darkTrim);
    rearHubMesh.position.z = .10;
    group.add(rearHubMesh);
    ring([[.181,.28],[.176,.314],[.161,.322],[.154,.302],[.181,.28]], fastener);
    const center = new T.CylinderGeometry(.151, .151, .055, 48);
    center.rotateX(Math.PI / 2);
    const centerMesh = new T.Mesh(center, darkTrim);
    centerMesh.position.z = .284;
    group.add(centerMesh);

    const designs = models.map(model => {
      const outline = new T.Shape();
      outline.setFromPoints(model.profile.map(([x, y]) => new T.Vector2(x, y)));
      const geometry = new T.ExtrudeGeometry(outline, {
        depth: .13, bevelEnabled: true, bevelThickness: .029, bevelSize: .028, bevelSegments: 3, curveSegments: 10,
      });
      const vertices = geometry.attributes.position;
      for (let index = 0; index < vertices.count; index += 1) {
        const radius = vertices.getX(index);
        vertices.setX(index, radius + Math.max(0, radius - 1.48) * .27);
        vertices.setZ(index, vertices.getZ(index) + .125 + (radius - .42) * .127);
      }
      geometry.computeVertexNormals();
      const spokes = new T.Group();
      for (let index = 0; index < 5; index += 1) {
        const mesh = new T.Mesh(geometry, painted);
        mesh.rotation.z = index * 2 * Math.PI / 5 + Math.PI / 2;
        spokes.add(mesh);
      }
      group.add(spokes);
      return spokes;
    });
    return designs;
  }

  function create3D(canvas, framing, motionControl, buildSubject = createWheelModel) {
    const footer = framing.querySelector(".viewer-footer");
    const T = window.THREE;
    const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.17;

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(36, 1, .1, 45);
    camera.position.z = 8.4;
    const group = new T.Group();
    scene.add(group);
    const orientation = { x: -.18, y: -.58 };
    group.rotation.set(orientation.x, orientation.y, -.10);

    const environment = document.createElement("canvas");
    environment.width = 512;
    environment.height = 256;
    const env = environment.getContext("2d");
    env.fillStyle = "#344249";
    env.fillRect(0, 0, 512, 256);
    const backdrop = env.createLinearGradient(0, 0, 0, 256);
    backdrop.addColorStop(0, "#74868d");
    backdrop.addColorStop(.46, "#3b4850");
    backdrop.addColorStop(.65, "#212b2e");
    backdrop.addColorStop(1, "#101619");
    env.fillStyle = backdrop;
    env.fillRect(0, 0, 512, 256);
    env.fillStyle = "#f8f9f4";
    env.fillRect(150, 28, 68, 96);
    env.fillStyle = "#81daff";
    env.fillRect(266, 71, 34, 128);
    env.fillStyle = "#e4a47c";
    env.fillRect(26, 61, 74, 37);
    env.fillStyle = "#e6e9e4";
    env.fillRect(396, 50, 54, 120);
    const environmentMap = new T.CanvasTexture(environment);
    environmentMap.colorSpace = T.SRGBColorSpace;
    environmentMap.mapping = T.EquirectangularReflectionMapping;
    scene.environment = environmentMap;

    scene.add(new T.HemisphereLight(0xd9e8ff, 0x3a201c, 1.4));
    const lights = [
      [0xf0f5ff, 3.0, -3, 5, 6],
      [0x55ceff, 2.5, 5, 1, 3],
      [0xef9c77, 2.0, -4, -1, -2],
    ];
    for (const [color, strength, x, y, z] of lights) {
      const light = new T.DirectionalLight(color, strength);
      light.position.set(x, y, z);
      scene.add(light);
    }

    const grainCanvas = document.createElement("canvas");
    grainCanvas.width = grainCanvas.height = 128;
    const grainContext = grainCanvas.getContext("2d");
    const grains = grainContext.createImageData(128, 128);
    let noise = 1337;
    for (let offset = 0; offset < grains.data.length; offset += 4) {
      noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0;
      const tone = 95 + (noise >>> 25);
      grains.data.set([tone, tone, tone, 255], offset);
    }
    grainContext.putImageData(grains, 0, 0);
    const grain = new T.CanvasTexture(grainCanvas);
    grain.wrapS = grain.wrapT = T.RepeatWrapping;
    grain.repeat.set(2.5, 2.5);

    const painted = new T.MeshPhysicalMaterial({ roughness: .36, metalness: .67, envMapIntensity: 1.18, side: T.DoubleSide });
    const designs = buildSubject(T, group, painted) ?? [];

    const floor = new T.GridHelper(30, 36, 0x476a99, 0x24304a);
    floor.position.set(0, -2.1, -5);
    floor.material.transparent = true;
    floor.material.opacity = .47;
    floor.material.depthWrite = false;
    scene.add(floor);

    const starCanvas = document.createElement("canvas");
    starCanvas.width = starCanvas.height = 32;
    const starContext = starCanvas.getContext("2d");
    const starLight = starContext.createRadialGradient(16, 16, 0, 16, 16, 16);
    starLight.addColorStop(0, "#fff");
    starLight.addColorStop(.19, "#e4f6ff");
    starLight.addColorStop(.52, "#87b9ff52");
    starLight.addColorStop(1, "#87b9ff00");
    starContext.fillStyle = starLight;
    starContext.fillRect(0, 0, 32, 32);
    const starTexture = new T.CanvasTexture(starCanvas);
    starTexture.colorSpace = T.SRGBColorSpace;
    const stars = new T.BufferGeometry();
    const starPositions = [];
    for (let index = 0; index < 180; index += 1) {
      noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0;
      const x = (noise / 4294967296 - .5) * 37;
      noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0;
      const y = (noise / 4294967296 - .5) * 13;
      starPositions.push(x, y, -4 - (index % 23) * .45);
    }
    stars.setAttribute("position", new T.Float32BufferAttribute(starPositions, 3));
    const dust = new T.Points(stars, new T.PointsMaterial({
      color: 0xb5d9ff, map: starTexture, size: .067, opacity: .82,
      transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    }));
    scene.add(dust);

    const fragments = [
      { x: -1.62, y: .92, z: -.72, size: .09, light: true },
      { x: 1.82, y: .94, z: -1.17, size: .15, light: true },
      { x: 1.60, y: -1.18, z: -.48, size: .10, light: true },
      { x: 1.39, y: 1.53, z: -1.48, size: .11, light: false },
      { x: -1.38, y: -1.45, z: -.67, size: .11, light: false },
      { x: 1.96, y: -.35, z: -1.44, size: .10, light: false },
    ];
    const fragmentShape = new T.IcosahedronGeometry(1, 0);
    const brightFragment = new T.MeshStandardMaterial({
      color: 0x49d3ea, metalness: .25, roughness: .42, emissive: 0x126482, emissiveIntensity: .45,
    });
    const darkFragment = new T.MeshStandardMaterial({ color: 0x1f2d44, metalness: .65, roughness: .35 });
    for (const fragment of fragments) {
      fragment.mesh = new T.Mesh(fragmentShape, fragment.light ? brightFragment : darkFragment);
      scene.add(fragment.mesh);
    }

    const base = { x: 0, y: 0, scale: 1 };
    const mouse = { x: 0, y: 0 };
    const view = { x: 0, y: 0, scroll: 0 };
    let visible = true;
    let suspended = false;
    let frame = 0;
    let seconds = 0;
    let lastFrame = 0;
    function render(time) {
      frame = 0;
      if (suspended || !visible) return;
      const motion = motionControl.playing;
      if (motion) {
        const height = Math.max(1, canvas.clientHeight);
        const progress = Math.min(1, Math.max(0, -canvas.getBoundingClientRect().top / height));
        view.scroll += (progress - view.scroll) * .075;
        view.x += (mouse.x - view.x) * .075;
        view.y += (mouse.y - view.y) * .075;
        if (lastFrame) seconds += Math.min(.08, (time - lastFrame) / 1000);
      }
      lastFrame = motion ? time : 0;
      const sway = Math.sin(seconds * .66);
      group.rotation.x = orientation.x + view.y * .09 + view.scroll * .16;
      group.rotation.y = orientation.y + sway * .41 + view.x * .22 + view.scroll * .44;
      group.rotation.z = -.10 - view.scroll * .16;
      group.position.set(base.x + view.x * .13, base.y + sway * .105 + view.y * .09 + view.scroll * .48, view.scroll * .85);
      group.scale.setScalar(base.scale);
      floor.position.y = -2.1 + view.scroll * .25;
      dust.position.set(view.x * -.07, view.scroll * .28, view.scroll * 1.65);
      dust.rotation.z = Math.sin(seconds * .24) * .018;
      for (const [index, fragment] of fragments.entries()) {
        const drift = (Math.sin(seconds * .75 + index) - Math.sin(index)) * .08;
        fragment.mesh.position.set(base.x + fragment.x * base.scale,
          base.y + fragment.y * base.scale + drift + view.scroll * .28, fragment.z);
        fragment.mesh.scale.setScalar(fragment.size * base.scale);
        fragment.mesh.rotation.set(.4 + seconds * .3, index * .3 + seconds * .27, .2);
      }
      renderer.render(scene, camera);
      canvas.parentElement.classList.add("is-rendered");
      if (motion) refresh();
    }
    function refresh() {
      if (!frame && !suspended && visible) frame = requestAnimationFrame(render);
    }
    function resize() {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      const stage = canvas.getBoundingClientRect();
      const anchor = framing.getBoundingClientRect();
      const pinned = getComputedStyle(framing).position === "sticky";
      const topInset = pinned ? 8 : 0;
      const modelHeight = pinned ? Math.max(1, anchor.height - footer.offsetHeight - topInset - 10) : anchor.height;
      const unitsPerPixel = 2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * camera.position.z / height;
      base.x = (anchor.left + anchor.width / 2 - stage.left - width / 2) * unitsPerPixel;
      base.y = (height / 2 - (anchor.top + topInset + modelHeight * .46 - stage.top)) * unitsPerPixel;
      base.scale = Math.min(anchor.width * .99, modelHeight * .87) * unitsPerPixel / 3.48;
      refresh();
    }
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resizeObserver.observe(framing);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    }).observe(canvas);
    motionControl.onChange(refresh);
    window.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse" || !motionControl.playing) return;
      mouse.x = event.clientX / window.innerWidth * 2 - 1;
      mouse.y = event.clientY / window.innerHeight * 2 - 1;
    }, { passive: true });
    resize();

    return {
      style(model, paint, finish) {
        for (const [index, design] of designs.entries()) design.visible = models[index] === model;
        painted.color.set(paint.hex);
        painted.metalness = finish.metalness;
        painted.roughness = finish.roughness;
        painted.clearcoat = finish.clearcoat;
        painted.clearcoatRoughness = .16;
        painted.bumpMap = finish.id === "metal" ? grain : null;
        painted.bumpScale = .017;
        painted.needsUpdate = true;
        refresh();
      },
      turn(dx, dy = 0) {
        orientation.y += dx;
        orientation.x = Math.max(-.57, Math.min(.46, orientation.x + dy));
        refresh();
      },
      pose(x, y) {
        orientation.x = x;
        orientation.y = y;
        refresh();
      },
      suspend() { suspended = true; },
      resume() { suspended = false; resize(); },
    };
  }

  function mountMotion(framing, button) {
    const sceneFrame = framing.closest(".scene-frame");
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const listeners = [];
    let override;
    const control = {
      get playing() { return override ?? !preference.matches; },
      onChange(listener) { listeners.push(listener); },
    };
    function update() {
      button.setAttribute("aria-pressed", String(control.playing));
      sceneFrame.classList.toggle("motion-enabled", control.playing);
      for (const listener of listeners) listener();
    }
    button.hidden = false;
    button.addEventListener("click", () => {
      override = !control.playing;
      update();
    });
    preference.addEventListener("change", update);
    update();
    return control;
  }

  function bindRotation(canvas, framing, getScene, left, right) {
    let previewAngle = 0;
    function turn(dx, dy) {
      const scene = getScene();
      if (scene) {
        scene.turn(dx, dy);
        return;
      }
      previewAngle = Math.max(-48, Math.min(48, previewAngle + dx * 57.3));
      framing.style.setProperty("--preview-angle", previewAngle + "deg");
    }
    left.addEventListener("click", () => turn(-.28));
    right.addEventListener("click", () => turn(.28));
    for (const target of [canvas, framing]) bindDragging(target, turn);
  }

  function bindDragging(canvas, turn) {
    let pointer;
    canvas.addEventListener("keydown", event => {
      if (event.target !== canvas) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      turn(event.key === "ArrowLeft" ? -.28 : .28);
    });
    canvas.addEventListener("pointerdown", event => {
      if (event.button !== 0 || !event.isPrimary || event.target.closest("button")) return;
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, touch: event.pointerType === "touch" };
      canvas.setPointerCapture(pointer.id);
    });
    canvas.addEventListener("pointermove", event => {
      if (pointer?.id !== event.pointerId) return;
      turn((event.clientX - pointer.x) * .012, pointer.touch ? 0 : (event.clientY - pointer.y) * .007);
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    });
    for (const eventName of ["pointerup", "pointercancel", "lostpointercapture"]) {
      canvas.addEventListener(eventName, event => {
        if (pointer?.id === event.pointerId) pointer = undefined;
      });
    }
  }

  function mountPicker(controls, onChange) {
    const hero = controls.closest(".hero");
    const layout = hero.querySelector(".hero-inner");
    const copy = layout.querySelector(".hero-copy");
    const frame = layout.querySelector(".scene-space");
    const viewer = hero.querySelector(".viewer");
    const parts = hero.querySelector(".part-rail");
    const partsPosition = document.createComment("Положение моделей на компьютере");
    const viewerPosition = document.createComment("Положение 3D-сцены на компьютере");
    const desktop = matchMedia("(min-width: 761px)");
    viewer.before(viewerPosition);
    parts?.before(partsPosition);
    function placeControls() {
      if (desktop.matches) {
        viewerPosition.after(viewer);
        if (parts) partsPosition.after(parts);
        copy.append(controls);
      } else {
        frame.prepend(viewer);
        if (parts) layout.append(parts);
        layout.append(controls);
      }
    }
    placeControls();
    desktop.addEventListener("change", placeControls);

    const choices = { model: models, paint: paints, finish: finishes };
    const groups = {
      model: controls.querySelector("#models"),
      paint: controls.querySelector("#paints"),
      finish: controls.querySelector("#finishes"),
    };
    const state = { model: models[2], paint: paints[2], finish: finishes[2] };
    function sync() {
      controls.querySelector("#paint-name").textContent = state.paint.label;
      for (const [key, group] of Object.entries(groups)) {
        for (const button of group.querySelectorAll("button")) {
          button.setAttribute("aria-pressed", String(button.value === state[key].id));
        }
      }
      onChange(state);
    }
    for (const [key, group] of Object.entries(groups)) {
      for (const choice of choices[key]) {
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
          sync();
        });
        group.append(button);
      }
    }
    controls.querySelector("#shuffle").addEventListener("click", () => {
      for (const [key, list] of Object.entries(choices)) {
        const others = list.filter(choice => choice !== state[key]);
        state[key] = others[Math.floor(Math.random() * others.length)];
      }
      sync();
    });
    controls.addEventListener("submit", event => event.preventDefault());
    return {
      state, sync,
      selectFinish(id) {
        state.finish = finishes.find(finish => finish.id === id);
        sync();
        groups.finish.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
      },
    };
  }

  return { drawFlat, create3D, createWheelModel, bindRotation, mountMotion, mountPicker };
})();
