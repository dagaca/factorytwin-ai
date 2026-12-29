import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createTransferRobot } from "./robot-transfer.js";

/**
 * Physical EnAS demonstrator geometry. This scene is illustrative rather than
 * a vendor CAD model. The actual topology is C3→C4→C5→C6→C1→C2→C3.
 * All equipment states are supplied by the replay, never locally fabricated.
 */
const S = {
  steel: 0xa3b9c3,
  darkSteel: 0x344a56,
  frame: 0x536e7b,
  rubber: 0x24333b,
  yellow: 0xe5ac3f,
  motor: 0x35657c,
  active: 0x13c49a,
  inactive: 0x687e86,
  review: 0xf4b044,
  paper: 0xe1e9ef,
};
const mat = (color, metalness = 0, roughness = 0.55) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness });
const M = {
  steel: mat(S.steel, 0.75, 0.37),
  darkSteel: mat(S.darkSteel, 0.6, 0.45),
  frame: mat(S.frame, 0.6, 0.42),
  rubber: mat(S.rubber, 0.08, 0.87),
  yellow: mat(S.yellow, 0.25, 0.53),
  motor: mat(S.motor, 0.52, 0.38),
  floor: mat(0xc1cdd0, 0.1, 0.75),
  platform: mat(0x8fa4ad, 0.25, 0.67),
  wall: mat(0xe0e8e9, 0.01, 0.9),
  plate: mat(0xd0d9d4, 0.42, 0.54),
  part: mat(0xe3c684, 0.25, 0.34),
  black: mat(0x172c34, 0.12, 0.76),
  safety: mat(0xf1c257, 0.05, 0.7),
};

const geometryPool = new Map();
function cubeGeometry(x, y, z) {
  const key = [x, y, z].join(",");
  if (!geometryPool.has(key))
    geometryPool.set(key, new THREE.BoxGeometry(x, y, z));
  return geometryPool.get(key);
}
function block(group, x, y, z, w, h, d, material) {
  const mesh = new THREE.Mesh(cubeGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}
function cylinder(group, x, y, z, r, h, material, angle = 0) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(r, r, h, 20),
    material,
  );
  mesh.position.set(x, y, z);
  mesh.rotation.z = angle;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}
function glow(color) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.37,
    roughness: 0.37,
  });
}
function arrow(group, x, z, direction, colorMaterial) {
  const shape = new THREE.Shape();
  shape.moveTo(-0.18, -0.16);
  shape.lineTo(0.19, 0);
  shape.lineTo(-0.18, 0.16);
  shape.lineTo(-0.08, 0);
  shape.closePath();
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), colorMaterial);
  mesh.rotation.x = -Math.PI / 2;
  const holder = new THREE.Group();
  holder.position.set(x, 0.948, z);
  holder.rotation.y = direction;
  holder.add(mesh);
  group.add(holder);
  return holder;
}

/** Build a conveyor with extruded frame, roller bed, drive motor and optical sensor. */
function conveyor(id, cx, cz, length, angle, direction) {
  const group = new THREE.Group();
  group.name = id;
  group.position.set(cx, 0, cz);
  group.rotation.y = angle;
  group.userData.asset = id;

  const w = 1.09;
  // Adjustable steel legs, baseplates and cross-braces.
  for (const x of [-length / 2 + 0.15, length / 2 - 0.15]) {
    for (const z of [-w / 2 + 0.12, w / 2 - 0.12]) {
      block(group, x, 0.035, z, 0.23, 0.07, 0.23, M.darkSteel);
      block(group, x, 0.42, z, 0.12, 0.76, 0.12, M.steel);
      block(group, x, 0.17, z, 0.15, 0.08, 0.15, M.frame);
    }
    block(group, x, 0.31, 0, 0.095, 0.1, w - 0.1, M.frame);
  }
  block(group, 0, 0.77, 0, length, 0.18, w, M.darkSteel);
  block(group, 0, 0.86, 0, length - 0.12, 0.08, w - 0.16, M.rubber);
  // Brushed metal rollers, each with subtle end caps.
  const n = Math.max(16, Math.floor(length / 0.11));
  for (let i = 0; i < n; i++) {
    const x = -length / 2 + 0.09 + ((i + 0.5) * (length - 0.18)) / n;
    const roller = cylinder(group, x, 0.895, 0, 0.038, w - 0.18, M.steel);
    roller.rotation.x = Math.PI / 2;
  }
  const statusMaterial = glow(S.inactive);
  for (const z of [-w / 2, w / 2]) {
    block(group, 0, 0.89, z, length, 0.13, 0.09, M.steel);
    block(group, 0, 0.966, z, length - 0.07, 0.014, 0.045, statusMaterial);
  }
  // Gearbox, motor housing and cooling fins.
  const motorX = length / 2 - 0.34;
  block(group, motorX, 0.67, w / 2 + 0.17, 0.38, 0.28, 0.34, M.motor);
  cylinder(group, motorX, 0.68, w / 2 + 0.38, 0.18, 0.28, M.motor).rotation.x =
    Math.PI / 2;
  cylinder(
    group,
    motorX,
    0.68,
    w / 2 + 0.54,
    0.16,
    0.07,
    M.darkSteel,
  ).rotation.x = Math.PI / 2;
  for (let z = 0.14; z < 0.52; z += 0.07)
    cylinder(group, motorX, 0.68, w / 2 + z, 0.184, 0.025, M.frame).rotation.x =
      Math.PI / 2;
  block(group, motorX, 0.85, w / 2 + 0.22, 0.17, 0.1, 0.16, M.darkSteel);
  const runLight = glow(S.inactive);
  cylinder(group, motorX, 0.93, w / 2 + 0.22, 0.045, 0.055, runLight);

  // Sensor bracket and sensor emitter, distinct from the motor status.
  const sensorX = length / 2 - 0.3;
  block(group, sensorX, 1.03, -w / 2, 0.085, 0.26, 0.08, M.steel);
  block(group, sensorX, 1.16, -w / 2 + 0.02, 0.13, 0.09, 0.16, M.black);
  const sensorLight = glow(S.inactive);
  block(group, sensorX, 1.16, -w / 2 + 0.11, 0.035, 0.04, 0.02, sensorLight);

  // The workpiece icon is present only when the real sensor bit indicates detection.
  const workpiece = new THREE.Group();
  workpiece.position.set(sensorX, 0.99, 0);
  block(workpiece, 0, 0.045, 0, 0.36, 0.09, 0.34, M.plate);
  cylinder(workpiece, 0, 0.19, 0, 0.115, 0.22, M.part);
  group.add(workpiece);
  workpiece.visible = false;

  const arrowMaterial = glow(S.paper);
  arrowMaterial.side = THREE.DoubleSide;
  const arrows = [-1, 0, 1].map((n) =>
    arrow(group, (n * length) / 3.3, 0, direction, arrowMaterial),
  );
  arrows.forEach((a) => {
    a.visible = true;
  });
  return {
    id,
    group,
    statusMaterial,
    runLight,
    sensorLight,
    workpiece,
    arrowMaterial,
  };
}

/** Two actual equipment types only; each tool's pose follows its recorded position signals. */
function gripper(id, x, z) {
  const group = new THREE.Group();
  group.name = id;
  group.userData.asset = id;
  group.position.set(x, 0, z);
  block(group, 0, 0.08, 0, 1.4, 0.16, 1.15, M.darkSteel);
  block(group, 0, 0.21, 0, 1.28, 0.12, 1.03, M.steel);
  for (const xx of [-0.48, 0.48])
    for (const zz of [-0.38, 0.38])
      cylinder(group, xx, 0.285, zz, 0.047, 0.025, M.darkSteel);
  // Linear module, slide rails, actuator and vacuum end effector.
  block(group, -0.42, 1.04, -0.18, 0.29, 1.56, 0.28, M.yellow);
  block(group, -0.42, 0.34, -0.18, 0.45, 0.13, 0.43, M.frame);
  block(group, 0.02, 1.8, -0.18, 1.15, 0.24, 0.28, M.yellow);
  for (const zz of [-0.27, -0.09]) {
    const rail = cylinder(
      group,
      0.02,
      1.65,
      zz,
      0.037,
      1.08,
      M.steel,
      Math.PI / 2,
    );
    rail.castShadow = false;
  }
  const slide = new THREE.Group();
  slide.position.set(0.07, 0, -0.18);
  block(slide, 0, 1.68, 0, 0.27, 0.17, 0.35, M.motor);
  cylinder(slide, 0, 1.33, 0, 0.1, 0.49, M.steel);
  const actuator = new THREE.Group();
  actuator.position.set(0, 0.0, 0);
  cylinder(actuator, 0, 1.07, 0, 0.045, 0.42, M.steel);
  block(actuator, 0, 0.85, 0, 0.32, 0.07, 0.25, M.darkSteel);
  const vacuum = glow(S.inactive);
  cylinder(actuator, 0, 0.77, 0, 0.095, 0.11, vacuum);
  slide.add(actuator);
  group.add(slide);

  const statusMaterial = glow(S.inactive);
  block(group, 0.45, 0.45, 0.38, 0.21, 0.35, 0.23, M.motor);
  cylinder(group, 0.45, 0.66, 0.38, 0.055, 0.08, statusMaterial);
  // Cable routing and mechanical assembly screws are visual details, not additional sensors.
  for (let i = 0; i < 8; i++) {
    block(
      group,
      -0.42,
      0.55 + i * 0.14,
      -0.332,
      0.14,
      0.025,
      0.035,
      M.darkSteel,
    );
  }
  return { id, group, statusMaterial, slide, actuator, vacuum };
}

function setGlow(material, color) {
  material.color.setHex(color);
  material.emissive.setHex(color);
}

/** Diagram-only extension: the observed process begins/ends at C3.
 * An outlined next-process zone is intentionally uninstrumented and not a physical asset.
 */
/** Added feed/exit conveyors have illustrative process-flow geometry only.
 * They are not included in recorded asset signals, model alerts or KPIs.
 */
function scenarioConveyor(id, x, z, length, direction) {
  const device = conveyor(id, x, z, length, 0, direction);
  setGlow(device.statusMaterial, 0x5a9ec4);
  setGlow(device.runLight, 0x5a9ec4);
  setGlow(device.arrowMaterial, 0x79c9ec);
  device.workpiece.visible = false;
  return device;
}

export function mount({ container, labels, connections, onSelect }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xcbd4d9);
  scene.fog = new THREE.Fog(0xc9d5db, 29, 60);
  const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 100);
  camera.position.set(-5.8, 11.1, -14.5);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = "twin-canvas";
  renderer.domElement.setAttribute("aria-label", "Interactive 3D equipment");
  container.prepend(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(-2.05, 0.15, -1.2);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.minDistance = 5.0;
  controls.maxDistance = 26;
  controls.minPolarAngle = 0.24;
  controls.maxPolarAngle = 1.32;
  controls.enablePan = true;
  controls.update();
  controls.saveState();

  // Neutral industrial lighting and clear visibility of equipment.
  scene.add(new THREE.HemisphereLight(0xf2f9ff, 0x64717e, 1.9));
  const key = new THREE.DirectionalLight(0xfff4de, 3.55);
  key.position.set(-7, 13, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {
    left: -9,
    right: 9,
    top: 9,
    bottom: -9,
    near: 0.5,
    far: 30,
  });
  key.shadow.normalBias = 0.018;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xcbe9ff, 1.35);
  fill.position.set(6, 8, -8);
  scene.add(fill);

  const bay = new THREE.Group();
  scene.add(bay);
  block(bay, -1.75, -0.16, -0.65, 17.4, 0.23, 13.3, M.floor);
  const grid = new THREE.GridHelper(18, 36, 0x8fa5b0, 0xb6c4c8);
  grid.position.y = -0.038;
  grid.material.transparent = true;
  grid.material.opacity = 0.34;
  scene.add(grid);
  block(bay, 0, -0.015, 0, 7.9, 0.08, 6.9, M.platform);
  // Floor demarcation matches the equipment footprint and does not represent additional machinery.
  for (const z of [-3.63, 3.63])
    block(bay, 0, 0.033, z, 8.4, 0.012, 0.075, M.safety);
  for (const x of [-4.16, 4.16])
    block(bay, x, 0.033, 0, 0.075, 0.012, 7.3, M.safety);

  const devices = [
    conveyor("C3", -1.67, -2.65, 3.25, 0, 0),
    conveyor("C4", 1.67, -2.65, 3.25, 0, 0),
    conveyor("C5", 3.26, 0, 4.1, -Math.PI / 2, 0),
    conveyor("C6", 1.67, 2.65, 3.25, 0, Math.PI),
    conveyor("C1", -1.67, 2.65, 3.25, 0, Math.PI),
    conveyor("C2", -3.26, 0, 4.1, Math.PI / 2, 0),
    gripper("J1", -1.35, 0.58),
    gripper("J2", 1.25, -0.63),
  ];
  devices.forEach((device) => scene.add(device.group));
  const feed = scenarioConveyor("IN-01", -4.38, -2.65, 2.12, 0);
  const out = scenarioConveyor("OUT-01", -5.83, -4.72, 3.1, Math.PI);
  const robot = createTransferRobot(-3.9, -4.04);
  scene.add(feed.group, out.group, robot.group);
  // Floor markings distinguish the illustrative extension from the source equipment.
  for (const z of [-5.47, -1.95])
    block(bay, -5.35, 0.035, z, 4.5, 0.012, 0.055, mat(0x579bc2, 0.01, 0.66));
  for (const x of [-7.6, -3.1])
    block(bay, x, 0.035, -3.72, 0.055, 0.012, 3.52, mat(0x579bc2, 0.01, 0.66));
  const scenarioDevices = [
    { id: "IN-01", group: feed.group, scenario: true, anchorY: 1.1 },
    { id: "R1", group: robot.group, scenario: true, anchorY: 1.5 },
    { id: "OUT-01", group: out.group, scenario: true, anchorY: 1.1 },
  ];
  const labelledDevices = [...devices, ...scenarioDevices];

  const cards = new Map();
  const lineElements = new Map();
  for (const device of labelledDevices) {
    const card = document.createElement(device.scenario ? "div" : "button");
    if (!device.scenario) card.type = "button";
    card.className =
      "twin-callout" + (device.scenario ? " scenario-callout" : "");
    card.dataset.asset = device.id;
    const title = document.createElement("strong");
    const status = document.createElement("span");
    title.textContent = device.id;
    status.textContent = "";
    card.append(title, status);
    if (!device.scenario)
      card.addEventListener("click", () => onSelect(device.id));
    labels.appendChild(card);
    cards.set(device.id, { card, title, status });
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("stroke-width", "1.5");
    line.setAttribute("stroke-linecap", "round");
    connections.appendChild(line);
    lineElements.set(device.id, line);
  }
  // An explicitly illustrative, optional part-journey animation. It is never
  // represented as a reconstructed physical part ID or sensor measurement.
  const demoPart = new THREE.Group();
  const demoMaterial = glow(0x27badc);
  block(demoPart, 0, 0.035, 0, 0.42, 0.07, 0.4, M.plate);
  cylinder(demoPart, 0, 0.215, 0, 0.17, 0.29, demoMaterial);
  block(demoPart, 0, 0.365, 0, 0.17, 0.028, 0.17, M.plate);
  demoPart.visible = false;
  scene.add(demoPart);
  const productTracker = document.createElement("div");
  productTracker.id = "productTracker";
  productTracker.className = "product-tracker hidden";
  labels.appendChild(productTracker);
  const feedStart = new THREE.Vector3(-5.33, 0.97, -2.65);
  const pick = new THREE.Vector3(-3.17, 0.97, -2.65);
  const place = new THREE.Vector3(-4.47, 0.97, -4.72);
  const discharge = new THREE.Vector3(-7.15, 0.97, -4.72);
  const pathPoints = [
    pick.clone(),
    new THREE.Vector3(3.25, 0.97, -2.65),
    new THREE.Vector3(3.25, 0.97, 2.65),
    new THREE.Vector3(-3.25, 0.97, 2.65),
    pick.clone(),
  ];
  const lengths = pathPoints
    .slice(1)
    .map((point, i) => point.distanceTo(pathPoints[i]));
  const totalLength = lengths.reduce((sum, n) => sum + n, 0);
  const toolPick = pick.clone().add(new THREE.Vector3(0, 0.43, 0));
  const toolPlace = place.clone().add(new THREE.Vector3(0, 0.43, 0));
  const liftPick = toolPick.clone().add(new THREE.Vector3(0, 0.6, 0));
  const liftPlace = toolPlace.clone().add(new THREE.Vector3(0, 0.6, 0));
  let demo = null;
  let scenarioCopy = {
    input: "IN-01",
    robot: "R1",
    output: "OUT-01",
    tag: "Scenario",
  };
  function scenarioLabels(phase = "idle") {
    const phases = {
      input: scenarioCopy.input,
      robot: scenarioCopy.robot,
      output: scenarioCopy.output,
    };
    for (const [id, key] of [
      ["IN-01", "input"],
      ["R1", "robot"],
      ["OUT-01", "output"],
    ]) {
      const { card, title, status } = cards.get(id);
      title.textContent = phases[key];
      const isActive =
        (key === "input" && phase === "feed") ||
        (key === "robot" &&
          ["approach", "pick", "transfer", "place", "release"].includes(
            phase,
          )) ||
        (key === "output" && ["outfeed", "complete"].includes(phase));
      status.textContent = isActive ? scenarioCopy.active : scenarioCopy.tag;
      card.classList.toggle("scenario-active", isActive);
      const color = isActive ? "#278bc2" : "#78a7c7";
      card.style.setProperty("--equipment-color", color);
      lineElements.get(id).setAttribute("stroke", color);
      lineElements.get(id).setAttribute("stroke-dasharray", "4 3");
    }
  }
  function phase(name) {
    if (!demo || demo.phase === name) return;
    demo.phase = name;
    scenarioLabels(name);
    demo.callback(name);
  }
  function stopFlow(notify = true) {
    if (!demo) return;
    const previous = demo;
    demo = null;
    robot.releaseProduct(demoPart, scene);
    demoPart.visible = false;
    productTracker.classList.add("hidden");
    robot.pose(robot.parked, false);
    scenarioLabels();
    for (const [device, visible] of previous.parts)
      device.workpiece.visible = visible;
    if (notify) previous.callback("stopped");
  }
  function focusTransfer() {
    camera.position.set(-5.2, 5.3, -10.5);
    controls.target.set(-4.2, 0.98, -3.83);
    controls.update();
  }
  function playFlow(callback, mode = "full") {
    stopFlow(false);
    const parts = devices
      .filter((d) => d.workpiece)
      .map((d) => [d, d.workpiece.visible]);
    for (const [device] of parts) device.workpiece.visible = false;
    const direct = mode === "transfer";
    demo = {
      elapsed: direct ? 11400 : 0,
      lastFrame: performance.now(),
      callback,
      parts,
      phase: "",
      direct,
    };
    robot.releaseProduct(demoPart, scene, direct ? pick : feedStart);
    demoPart.visible = true;
    productTracker.classList.remove("hidden");
    productTracker.textContent = scenarioCopy.product || "Part";
    robot.pose(robot.parked, false);
    if (direct) {
      focusTransfer();
      phase("approach");
    } else {
      controls.reset();
      phase("feed");
    }
  }
  function updateDemo(now) {
    if (!demo) return;
    const delta = THREE.MathUtils.clamp(now - demo.lastFrame, 0, 180);
    demo.lastFrame = now;
    demo.elapsed += delta;
    const elapsed = demo.elapsed;
    if (elapsed < 1800) {
      phase("feed");
      demoPart.position.copy(feedStart).lerp(pick, elapsed / 1800);
    } else if (elapsed < 11400) {
      phase("moving");
      let distance = totalLength * ((elapsed - 1800) / 9600),
        seg = 0;
      while (seg < lengths.length - 1 && distance > lengths[seg]) {
        distance -= lengths[seg];
        seg++;
      }
      demoPart.position
        .copy(pathPoints[seg])
        .lerp(pathPoints[seg + 1], distance / lengths[seg]);
    } else if (elapsed < 12900) {
      phase("approach");
      demoPart.position.copy(pick);
      robot.pose(
        robot.parked.clone().lerp(toolPick, (elapsed - 11400) / 1500),
        false,
      );
    } else if (elapsed < 14900) {
      phase("pick");
      if (!robot.hasProduct(demoPart)) {
        robot.pose(toolPick, true);
        robot.gripProduct(demoPart);
      }
      robot.pose(
        toolPick.clone().lerp(liftPick, (elapsed - 12900) / 2000),
        true,
      );
    } else if (elapsed < 18900) {
      phase("transfer");
      if (!robot.hasProduct(demoPart)) {
        robot.pose(liftPick, true);
        robot.gripProduct(demoPart);
      }
      robot.pose(
        liftPick.clone().lerp(liftPlace, (elapsed - 14900) / 4000),
        true,
      );
    } else if (elapsed < 20900) {
      phase("place");
      if (!robot.hasProduct(demoPart)) {
        robot.pose(liftPlace, true);
        robot.gripProduct(demoPart);
      }
      robot.pose(
        liftPlace.clone().lerp(toolPlace, (elapsed - 18900) / 2000),
        true,
      );
    } else if (elapsed < 22900) {
      phase("release");
      robot.pose(toolPlace, false);
      robot.releaseProduct(demoPart, scene, place);
    } else if (elapsed < 25700) {
      phase("outfeed");
      robot.releaseProduct(demoPart, scene, place);
      robot.pose(
        toolPlace
          .clone()
          .lerp(robot.parked, Math.min(1, (elapsed - 22900) / 1300)),
        false,
      );
      demoPart.position.copy(place).lerp(discharge, (elapsed - 22900) / 2800);
    } else if (elapsed < 29700) {
      phase("complete");
      robot.releaseProduct(demoPart, scene, discharge);
    } else {
      const previous = demo;
      demo = null;
      robot.releaseProduct(demoPart, scene, discharge);
      // Keep the completed illustrative product in view until a new replay or demonstration.
      demoPart.visible = true;
      robot.pose(robot.parked, false);
      scenarioLabels("complete");
      for (const [device, visible] of previous.parts)
        device.workpiece.visible = visible;
      previous.callback("complete");
    }
  }
  let selected = null;
  let visible = true;
  let width = 0;
  let height = 0;
  const vector = new THREE.Vector3();
  const pointer = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  let pointerStart = null;
  renderer.domElement.addEventListener("pointerdown", (event) => {
    pointerStart = [event.clientX, event.clientY];
  });
  renderer.domElement.addEventListener("pointerup", (event) => {
    if (
      !pointerStart ||
      Math.hypot(
        event.clientX - pointerStart[0],
        event.clientY - pointerStart[1],
      ) > 5
    )
      return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    ray.setFromCamera(pointer, camera);
    const hit = ray
      .intersectObjects(
        devices.map((d) => d.group),
        true,
      )
      .find((h) => h.object.visible);
    if (hit) {
      let object = hit.object;
      while (object && !object.userData.asset) object = object.parent;
      if (object?.userData.asset) onSelect(object.userData.asset);
    }
  });

  function resize() {
    const w = Math.max(1, container.clientWidth),
      h = Math.max(1, container.clientHeight);
    if (w === width && h === height) return;
    width = w;
    height = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    connections.setAttribute("viewBox", "0 0 " + w + " " + h);
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  function updateLabels() {
    if (width < 280 || height < 220) return;
    // Place labels around a viewport perimeter on each side, preserving legibility during orbit.
    if (demoPart.visible) {
      demoPart.getWorldPosition(vector);
      vector.y += 0.48;
      vector.project(camera);
      productTracker.style.left = (vector.x * 0.5 + 0.5) * width + "px";
      productTracker.style.top = (-vector.y * 0.5 + 0.5) * height + "px";
      productTracker.classList.remove("hidden");
      productTracker.classList.toggle("held", robot.hasProduct(demoPart));
    } else productTracker.classList.add("hidden");
    const groups = [[], []];
    for (const d of labelledDevices) {
      const hide = Boolean(demo?.direct && !d.scenario && d.id !== "C3");
      cards.get(d.id).card.style.display = hide ? "none" : "";
      lineElements.get(d.id).style.display = hide ? "none" : "";
      if (hide) continue;
      vector.copy(d.group.position);
      vector.y = d.anchorY ?? (d.id[0] === "C" ? 1.0 : 1.65);
      vector.project(camera);
      const x = (vector.x * 0.5 + 0.5) * width;
      const y = (-vector.y * 0.5 + 0.5) * height;
      groups[x < width / 2 ? 0 : 1].push({ id: d.id, x, y });
    }
    const pad = 12,
      cardWidth = width < 650 ? 116 : 148;
    for (const [side, items] of groups.entries()) {
      items.sort((a, b) => a.y - b.y);
      const cardHeight = width < 650 ? 38 : 40,
        gap = 6;
      let nextY = pad + 29;
      const maxStart = Math.max(
        nextY,
        height - pad - items.length * (cardHeight + gap),
      );
      for (const item of items) {
        const cy = Math.min(
          Math.max(item.y - cardHeight / 2, nextY),
          Math.max(maxStart, nextY),
        );
        item.top = cy;
        nextY = cy + cardHeight + gap;
      }
      const overflow = Math.max(0, nextY - height + pad);
      for (const item of items) {
        const top = Math.max(pad, item.top - overflow);
        const left = side === 0 ? pad : width - pad - cardWidth;
        const { card } = cards.get(item.id);
        card.style.width = cardWidth + "px";
        card.style.left = left + "px";
        card.style.top = top + "px";
        const line = lineElements.get(item.id);
        line.setAttribute("x1", String(item.x));
        line.setAttribute("y1", String(item.y));
        line.setAttribute("x2", String(side === 0 ? left + cardWidth : left));
        line.setAttribute("y2", String(top + cardHeight * 0.5));
      }
    }
  }

  function draw(now = performance.now()) {
    requestAnimationFrame(draw);
    if (!visible) return;
    controls.update();
    updateDemo(now);
    renderer.render(scene, camera);
    updateLabels();
  }
  draw();

  function update(state, asset, copy) {
    stopFlow();
    demoPart.visible = false;
    productTracker.classList.add("hidden");
    if (copy) scenarioCopy = copy;
    scenarioLabels();
    selected = asset;
    for (const d of devices) {
      const s = state[d.id];
      if (!s) continue;
      const color = s.review ? S.review : s.active ? S.active : S.inactive;
      setGlow(d.statusMaterial, color);
      if (d.id[0] === "C") {
        setGlow(d.runLight, s.active ? S.active : S.inactive);
        setGlow(d.sensorLight, s.part ? S.active : S.inactive);
        setGlow(d.arrowMaterial, s.active ? S.active : S.paper);
        d.workpiece.visible = Boolean(s.part);
      } else {
        d.slide.position.x = s.extended ? 0.4 : -0.12;
        d.actuator.position.y = s.lowered ? -0.24 : 0;
        setGlow(d.vacuum, s.vacuum ? S.active : S.inactive);
      }
      const { card, title, status } = cards.get(d.id);
      title.textContent = s.title;
      status.textContent = s.status;
      card.classList.toggle("selected", d.id === selected);
      card.classList.toggle("review", Boolean(s.review));
      card.style.setProperty(
        "--equipment-color",
        "#" + color.toString(16).padStart(6, "0"),
      );
      lineElements
        .get(d.id)
        .classList.toggle("key-callout", s.review || d.id === selected);
      lineElements
        .get(d.id)
        .setAttribute("stroke", "#" + color.toString(16).padStart(6, "0"));
    }
  }

  function reset() {
    controls.reset();
  }
  function zoom(amount) {
    const delta = camera.position
      .clone()
      .sub(controls.target)
      .multiplyScalar(amount);
    camera.position.copy(controls.target).add(delta);
    controls.update();
  }
  function show(value) {
    visible = value;
    if (value) requestAnimationFrame(resize);
  }
  return { update, reset, zoom, show, playFlow, stopFlow };
}
