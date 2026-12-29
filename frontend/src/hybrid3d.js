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

const lerp = (a, b, f) => a.clone().lerp(b, THREE.MathUtils.clamp(f, 0, 1));
const point = (x, z, y = 0.97) => new THREE.Vector3(x, y, z);
const pick = point(-3.17, -2.65),
  place = point(-4.47, -4.72),
  delivery = point(-7.15, -4.72),
  pack = point(-8.9, -4.72),
  out = point(-12.1, -4.72),
  hold = point(-10.9, -3.2, 0.23);
const feedStart = point(-5.33, -2.65);
const routePoints = [
  pick,
  point(2.96, -2.65),
  point(3.26, 1.8),
  point(0.35, 2.65),
  point(-3.0, 2.65),
  point(-3.26, -1.8),
  pick,
];
const corners = [
  null,
  point(3.26, -2.65),
  point(3.26, 2.65),
  null,
  point(-3.26, 2.65),
  point(-3.26, -2.65),
];
function polyline(a, b, corner, f) {
  if (!corner) return lerp(a, b, f);
  const length = a.distanceTo(corner) + corner.distanceTo(b),
    d = length * f;
  return d <= a.distanceTo(corner)
    ? lerp(a, corner, d / a.distanceTo(corner))
    : lerp(corner, b, (d - a.distanceTo(corner)) / corner.distanceTo(b));
}
const LABELS = {
  C1: ["C1", "C1"],
  C2: ["C2", "C2"],
  C3: ["C3 · Giriş / dönüş", "C3 · Entry / return"],
  C4: ["C4", "C4"],
  C5: ["C5", "C5"],
  C6: ["C6", "C6"],
  J1: ["J1", "J1"],
  J2: ["J2", "J2"],
  "IN-01": ["Giriş · IN-01", "Infeed · IN-01"],
  R1: ["Robot · R1", "Robot · R1"],
  "OUT-01": ["Aktarma bandı", "Transfer conveyor"],
  "PKG-01": ["Ambalaj · PKG-01", "Packing · PKG-01"],
  "OUT-02": ["Ürün çıkışı", "Product outfeed"],
};
function carton(scene) {
  const g = new THREE.Group();
  scene.add(g);
  const paper = mat(0xbb945d, 0.05, 0.8),
    tape = mat(0xe2cc9f, 0.03, 0.68);
  block(g, 0, 0.04, 0, 0.72, 0.08, 0.68, paper);
  for (const x of [-0.34, 0.34]) block(g, x, 0.3, 0, 0.045, 0.53, 0.68, paper);
  for (const z of [-0.32, 0.32]) block(g, 0, 0.3, z, 0.69, 0.53, 0.045, paper);
  const lid = block(g, 0, 0.585, 0, 0.72, 0.045, 0.68, paper);
  const strip = block(g, 0, 0.61, 0, 0.12, 0.014, 0.68, tape);
  return { g, lid, strip };
}
function packaging(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const blue = mat(0x457b95, 0.35, 0.45),
    glass = new THREE.MeshStandardMaterial({
      color: 0x9bd0e1,
      transparent: true,
      opacity: 0.33,
      roughness: 0.2,
    });
  const belt = conveyor("PKG-01-belt", 0, 0, 3.1, 0, Math.PI);
  g.add(belt.group);
  for (const a of [-1.4, 1.4])
    for (const b of [-0.75, 0.75])
      block(g, a, 1.53, b, 0.11, 2.9, 0.11, M.frame);
  for (const b of [-0.75, 0.75]) block(g, 0, 2.96, b, 2.9, 0.12, 0.12, M.frame);
  for (const a of [-1.4, 1.4]) block(g, a, 2.96, 0, 0.12, 0.12, 1.5, M.frame);
  block(g, 0, 1.52, 0.75, 2.75, 2.74, 0.035, glass);
  block(g, 0, 2.58, 0, 1.5, 0.42, 0.85, blue);
  const press = block(g, 0, 2.15, 0, 1.1, 0.16, 0.78, M.steel);
  block(g, 0, 2.39, 0, 0.2, 0.44, 0.2, M.darkSteel);
  block(g, 1.21, 1.65, -0.93, 0.52, 0.6, 0.18, M.darkSteel);
  block(g, 1.21, 1.76, -1.04, 0.41, 0.31, 0.045, blue);
  for (let i = 0; i < 3; i++)
    block(g, 1.06 + i * 0.14, 1.45, -1.04, 0.09, 0.06, 0.04, M.steel);
  const status = glow(0x579bc2);
  cylinder(g, -1.35, 3.16, 0.75, 0.065, 0.25, status);
  return { id: "PKG-01", group: g, status, press };
}
function product(scene) {
  const p = new THREE.Group();
  scene.add(p);
  block(p, 0, 0.035, 0, 0.42, 0.07, 0.4, M.plate);
  cylinder(p, 0, 0.215, 0, 0.17, 0.29, glow(0x27badc));
  block(p, 0, 0.365, 0, 0.17, 0.028, 0.17, M.plate);
  return { p, box: carton(scene) };
}
export function mountHybrid(container, onSelect) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd1dce2);
  scene.fog = new THREE.Fog(0xd1dce2, 42, 75);
  const camera = new THREE.PerspectiveCamera(39, 1, 0.1, 100);
  camera.position.set(-6.9, 12.2, -16.9);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.prepend(renderer.domElement);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(-3.85, 0.25, -1.45);
  controls.enableDamping = true;
  controls.minDistance = 4;
  controls.maxDistance = 42;
  controls.maxPolarAngle = 1.35;
  controls.update();
  controls.saveState();
  scene.add(new THREE.HemisphereLight(0xf2f9ff, 0x71818d, 2.1));
  const sun = new THREE.DirectionalLight(0xfff4de, 3.4);
  sun.position.set(-7, 14, -7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -15,
    right: 15,
    top: 13,
    bottom: -13,
  });
  sun.shadow.normalBias = 0.02;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xd2e9fb, 1.0);
  fill.position.set(6, 8, 8);
  scene.add(fill);
  const bay = new THREE.Group();
  scene.add(bay);
  block(bay, -3.8, -0.16, -0.8, 23.8, 0.23, 13.3, M.floor);
  let grid = new THREE.GridHelper(24, 48, 0x98aeb9, 0xb9c9d1);
  grid.position.set(-3.5, -0.032, -0.7);
  grid.material.transparent = true;
  grid.material.opacity = 0.34;
  scene.add(grid);
  block(bay, 0, -0.015, 0, 7.9, 0.08, 6.9, M.platform);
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
  devices.forEach((d) => scene.add(d.group));
  const feed = conveyor("IN-01", -4.38, -2.65, 2.12, 0, 0),
    transfer = conveyor("OUT-01", -5.83, -4.72, 3.1, 0, Math.PI),
    robot = createTransferRobot(-3.9, -4.04),
    pkg = packaging(-8.9, -4.72),
    exit = conveyor("OUT-02", -11.0, -4.72, 2.0, 0, Math.PI);
  scene.add(feed.group, transfer.group, robot.group, pkg.group, exit.group);
  const fixture = mat(0x476572, 0.5, 0.42),
    fence = mat(0x9ababd, 0.5, 0.45);
  // Packaging cell side guarding and carton stock magazine.
  for (const x of [-10.23, -7.57]) {
    for (const z of [-5.5, -4.0])
      block(bay, x, 1.2, z, 0.09, 2.4, 0.09, fixture);
    for (let z = -5.48; z <= -4.05; z += 0.16)
      block(bay, x, 1.48, z, 0.028, 1.55, 0.025, fence);
    for (const y of [0.72, 1.5, 2.25])
      block(bay, x, y, -4.75, 0.04, 0.035, 1.5, fixture);
  }
  block(bay, -8.8, 0.84, -5.72, 1.16, 0.2, 1.1, fixture);
  for (let i = 0; i < 5; i++)
    block(
      bay,
      -8.8,
      1.03 + i * 0.085,
      -5.72,
      1.0,
      0.065,
      0.87,
      mat(0xbe9a68, 0.05, 0.85),
    );
  for (const x of [-9.38, -8.22])
    block(bay, x, 1.28, -5.72, 0.09, 0.95, 1.12, fixture);
  block(bay, -12.22, 0.86, -4.72, 0.68, 0.22, 1.04, M.darkSteel);
  for (const z of [-5.08, -4.36])
    block(bay, -12.22, 0.43, z, 0.18, 0.84, 0.18, M.frame);
  block(bay, -12.22, 0.979, -4.72, 0.68, 0.05, 1.0, M.steel);
  block(bay, -10.48, 1.52, -5.35, 0.45, 0.56, 0.21, M.darkSteel);
  block(bay, -10.48, 1.59, -5.22, 0.35, 0.23, 0.05, mat(0x538ba3));

  block(bay, -10.9, 0.12, -3.2, 1.35, 0.2, 1.2, mat(0xb97064));
  for (const x of [-11.53, -10.27])
    block(bay, x, 0.27, -3.2, 0.08, 0.24, 1.2, mat(0xb97064));
  for (const z of [-3.78, -2.62])
    block(bay, -10.9, 0.27, z, 1.25, 0.24, 0.08, mat(0xb97064));
  for (const z of [-5.68, -3.78])
    block(bay, -8.0, 0.041, z, 8.2, 0.017, 0.06, mat(0x579bc2));
  for (const x of [-12.15, -3.8])
    block(bay, x, 0.041, -4.73, 0.055, 0.017, 1.9, mat(0x579bc2));
  const ext = [feed, transfer, pkg, exit, { id: "R1", group: robot.group }];
  const labels = new Map(),
    objects = new Map();
  let language = "tr",
    focusId = null,
    lastState = null;
  for (const d of [...devices, ...ext]) {
    const e = document.createElement("button");
    e.className = "station-label" + (ext.includes(d) ? " simulated" : "");
    e.dataset.asset = d.id;
    const title = document.createElement("b"),
      state = document.createElement("span");
    title.textContent = LABELS[d.id][0];
    state.textContent = "—";
    e.append(title, state);
    e.onclick = () => {
      onSelect(d.id);
      focus(d.id);
    };
    container.append(e);
    labels.set(d.id, { d, e, title, state });
  }
  const tracker = document.createElement("div");
  tracker.className = "tracked-tag";
  tracker.hidden = true;
  container.append(tracker);
  let selectedObject = null;
  const pool = [];
  function get(id) {
    let p = objects.get(id);
    if (!p) {
      p = pool.pop() || product(scene);
      objects.set(id, p);
    }
    return p;
  }
  function release(o) {
    robot.releaseProduct(o.p, scene);
  }
  function travelFraction(c, time, start, end, asset) {
    const stops = (c.stops || []).filter((s) => s.asset === asset);
    const total = stops.reduce(
      (sum, s) =>
        sum + Math.max(0, Math.min(end, s.end) - Math.max(start, s.start)),
      0,
    );
    const spent = stops.reduce(
      (sum, s) =>
        sum +
        Math.max(0, Math.min(time, end, s.end) - Math.max(start, s.start)),
      0,
    );
    return THREE.MathUtils.clamp(
      (time - start - spent) / Math.max(1, end - start - total),
      0,
      1,
    );
  }
  function moveCycle(c, time) {
    const o = get(c.id);
    o.p.visible = true;
    o.box.g.visible = false;
    release(o);
    o.p.rotation.set(0, 0, 0);
    let position = pick.clone(),
      phase = "feed",
      closed = false,
      tool = null;
    if (time < c.route[0])
      position = lerp(feedStart, pick, (time - c.feed) / (c.route[0] - c.feed));
    else if (time < c.route[6]) {
      let i = 0;
      while (i < 5 && time >= c.route[i + 1]) i++;
      position = polyline(
        routePoints[i],
        routePoints[i + 1],
        corners[i],
        (time - c.route[i]) / (c.route[i + 1] - c.route[i]),
      );
      phase = "route";
    } else if (time < c.robot) {
      phase = "queueRobot";
      position = pick.clone();
    } else if (time < c.grip) {
      phase = "approach";
      tool = lerp(
        robot.parked,
        pick.clone().add(point(0, 0, 0.43)),
        (time - c.robot) / (c.grip - c.robot),
      );
    } else if (time < c.lift) {
      phase = "grip";
      closed = true;
      tool = lerp(
        pick.clone().add(point(0, 0, 0.43)),
        pick.clone().add(point(0, 0, 1.03)),
        (time - c.grip) / (c.lift - c.grip),
      );
    } else if (time < c.across) {
      phase = "carry";
      closed = true;
      tool = lerp(
        pick.clone().add(point(0, 0, 1.03)),
        place.clone().add(point(0, 0, 1.03)),
        travelFraction(c, time, c.lift, c.across, "R1"),
      );
    } else if (time < c.release) {
      phase = "place";
      closed = true;
      tool = lerp(
        place.clone().add(point(0, 0, 1.03)),
        place.clone().add(point(0, 0, 0.43)),
        (time - c.across) / (c.release - c.across),
      );
    } else if (time < c.arrive) {
      phase = "transfer";
      position = lerp(
        place,
        delivery,
        (time - c.release) / (c.arrive - c.release),
      );
    } else if (time < c.pack) {
      phase = "queuePack";
      position = delivery;
    } else if (time < c.insert) {
      phase = "insert";
      position = lerp(delivery, pack, (time - c.pack) / (c.insert - c.pack));
      o.box.g.visible = true;
      o.box.g.position.copy(pack);
    } else if (time < c.seal) {
      phase = "seal";
      position = pack;
      o.box.g.visible = true;
      o.box.g.position.copy(pack);
      pkg.press.position.y =
        2.15 -
        0.55 *
          Math.sin(
            Math.PI * travelFraction(c, time, c.insert, c.seal, "PKG-01"),
          );
    } else if (time < c.done) {
      phase = "output";
      position = lerp(
        pack,
        c.hold ? hold : out,
        (time - c.seal) / (c.done - c.seal),
      );
      o.box.g.visible = true;
      o.box.g.position.copy(position);
    } else {
      phase = c.hold ? "hold" : "done";
      position = c.hold ? hold : out;
      o.box.g.visible = true;
      o.box.g.position.copy(position);
    }
    if (tool) {
      robot.pose(tool, closed);
      if (closed) robot.gripProduct(o.p);
      else o.p.position.copy(position);
    } else o.p.position.copy(position);
    const sealed = time >= c.seal;
    o.box.lid.visible = sealed;
    o.box.strip.visible = sealed;
    if (sealed) o.p.visible = false;
    return { object: o, phase, tool };
  }
  function update(raw, active, time, selectedId, review, selectedDevice) {
    lastState = { raw, active, time };
    const tr = language === "tr";
    for (const d of devices) {
      const ix = d.id.slice(1);
      const running =
        raw &&
        (d.id[0] === "C"
          ? raw.state[d.id]
          : raw.state["EA" + ix] ||
            raw.state["BA" + ix] ||
            raw.state["VA" + ix]);
      const st =
          review === d.id
            ? "review"
            : raw
              ? running
                ? "on"
                : "off"
              : "unknown",
        color =
          st === "review" ? S.review : st === "on" ? S.active : S.inactive;
      setGlow(d.statusMaterial, color);
      if (d.id[0] === "C") {
        setGlow(d.runLight, running ? S.active : S.inactive);
        setGlow(d.sensorLight, raw?.state["LS" + ix] ? S.active : S.inactive);
        setGlow(d.arrowMaterial, running ? S.active : S.paper);
        d.workpiece.visible = false;
      } else {
        d.slide.position.x =
          raw?.state["ES" + ix] || raw?.state["EA" + ix] ? 0.4 : -0.12;
        d.actuator.position.y =
          raw?.state["BS" + ix] || raw?.state["BA" + ix] ? -0.24 : 0;
        setGlow(d.vacuum, raw?.state["VA" + ix] ? S.active : S.inactive);
      }
      setLabel(d.id, st, selectedDevice);
    }
    const keep = new Set(active.map((c) => c.id));
    for (const [id, o] of objects)
      if (!keep.has(id)) {
        release(o);
        o.p.visible = false;
        o.box.g.visible = false;
        objects.delete(id);
        pool.push(o);
      }
    robot.pose(robot.parked, false);
    pkg.press.position.y = 2.15;
    selectedObject = null;
    const busy = {};
    for (const c of active) {
      const r = moveCycle(c, time);
      if (c.id === selectedId) selectedObject = r.object;
      const phase = r.phase;
      if (phase === "feed") busy["IN-01"] = "on";
      if (["approach", "grip", "carry", "place", "queueRobot"].includes(phase))
        busy.R1 = (c.stops || []).some(
          (s) => s.asset === "R1" && s.start <= time && time < s.end,
        )
          ? "review"
          : "on";
      if (["transfer", "queuePack"].includes(phase)) busy["OUT-01"] = "on";
      if (["insert", "seal"].includes(phase))
        busy["PKG-01"] = (c.stops || []).some(
          (s) => s.asset === "PKG-01" && s.start <= time && time < s.end,
        )
          ? "review"
          : "on";
      if (["output", "done", "hold"].includes(phase))
        busy["OUT-02"] = phase === "hold" ? "review" : "on";
    }
    for (const d of ext) {
      const st = busy[d.id] || "off";
      setLabel(d.id, st, selectedDevice);
      if (d.statusMaterial)
        setGlow(
          d.statusMaterial,
          st === "review" ? S.review : st === "on" ? 0x5a9ec4 : S.inactive,
        );
      if (d.status)
        setGlow(
          d.status,
          st === "review" ? S.review : st === "on" ? 0x5a9ec4 : S.inactive,
        );
    }
    tracker.textContent =
      active.find((c) => c.id === selectedId)?.barcode?.slice(-4) || "";
  }
  function setLabel(id, status, selected) {
    const l = labels.get(id),
      tr = language === "tr";
    l.e.classList.toggle("warning", status === "review");
    l.e.classList.toggle("unknown", status === "unknown");
    l.e.classList.toggle("running", status === "on");
    l.e.classList.toggle("selected", id === selected);
    l.state.textContent =
      status === "review"
        ? tr
          ? "İnceleme"
          : "Review"
        : status === "on"
          ? tr
            ? "Aktif"
            : "Active"
          : status === "unknown"
            ? tr
              ? "Kayıt yok"
              : "No record"
            : tr
              ? "Bekliyor"
              : "Idle";
  }
  function focus(id) {
    focusId = id || null;
    container.classList.toggle("focused", !!id);
    if (!id) {
      controls.reset();
      return;
    }
    const d = labels.get(id)?.d;
    if (!d) return;
    const p = d.group.position;
    controls.target.copy(p).add(point(0, 0, 1));
    camera.position
      .copy(p)
      .add(
        id === "R1"
          ? new THREE.Vector3(-6.0, 4.4, -4.8)
          : new THREE.Vector3(-2.2, 5.0, -6.9),
      );
    controls.update();
  }
  const v = new THREE.Vector3();
  function resize() {
    let w = container.clientWidth,
      h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container);
  resize();
  function draw() {
    requestAnimationFrame(draw);
    if (!container.clientWidth || !container.clientHeight) return;
    controls.update();
    renderer.render(scene, camera);
    for (const [id, l] of labels) {
      v.copy(l.d.group.position);
      v.y =
        id === "PKG-01" ? 3.5 : id === "R1" ? 2.25 : id[0] === "J" ? 2.1 : 1.35;
      v.project(camera);
      const x = (v.x * 0.5 + 0.5) * container.clientWidth,
        y = (-v.y * 0.5 + 0.5) * container.clientHeight;
      l.e.style.transform =
        "translate(" + x + "px," + y + "px) translate(-50%,-50%)";
      l.e.hidden =
        v.z > 1 ||
        x < 20 ||
        x > container.clientWidth - 20 ||
        y < 44 ||
        y > container.clientHeight - 35 ||
        (focusId && focusId !== id);
    }
    if (selectedObject) {
      const obj = selectedObject.box.g.visible
        ? selectedObject.box.g
        : selectedObject.p;
      obj.getWorldPosition(v);
      v.y += 0.8;
      v.project(camera);
      const x = (v.x * 0.5 + 0.5) * container.clientWidth,
        y = (-v.y * 0.5 + 0.5) * container.clientHeight;
      tracker.style.transform =
        "translate(" + x + "px," + y + "px) translate(-50%,-50%)";
      tracker.hidden =
        x < 10 ||
        x > container.clientWidth - 10 ||
        y < 10 ||
        y > container.clientHeight - 10;
    } else tracker.hidden = true;
  }
  draw();
  return {
    update,
    focus,
    language(v) {
      language = v;
      for (const [id, l] of labels)
        l.title.textContent = LABELS[id][v === "tr" ? 0 : 1];
    },
  };
}
