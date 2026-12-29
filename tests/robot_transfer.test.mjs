import assert from "node:assert/strict";
import * as THREE from "three";
import { createTransferRobot } from "../frontend/src/robot-transfer.js";
const robot = createTransferRobot(-3.9, -4.04);
const targets = [
  new THREE.Vector3(-3.17, 1.33, -2.65),
  new THREE.Vector3(-3.17, 1.93, -2.65),
  new THREE.Vector3(-4.47, 1.93, -4.72),
  new THREE.Vector3(-4.47, 1.33, -4.72),
];
for (const target of targets) {
  const reached = robot.pose(target, true);
  assert.ok(
    reached.distanceTo(target) < 1e-8,
    "Illustrative arm should reach programmed pose",
  );
}
console.log(
  "PASS: virtual transfer robot reaches all displayed pick/place poses",
);

const scene = new THREE.Scene();
scene.add(robot.group);
const product = new THREE.Group();
scene.add(product);
const first = new THREE.Vector3(-3.17, 1.4, -2.65);
const second = new THREE.Vector3(-4.47, 2.0, -4.72);
robot.pose(first, true);
robot.gripProduct(product);
assert.equal(robot.hasProduct(product), true);
const world = product.getWorldPosition(new THREE.Vector3());
assert.ok(
  world.distanceTo(first.clone().add(new THREE.Vector3(0, -0.43, 0))) < 1e-8,
);
robot.pose(second, true);
assert.ok(
  product
    .getWorldPosition(new THREE.Vector3())
    .distanceTo(second.clone().add(new THREE.Vector3(0, -0.43, 0))) < 1e-8,
);
const outfeed = new THREE.Vector3(-4.47, 0.97, -4.72);
robot.releaseProduct(product, scene, outfeed);
assert.equal(robot.hasProduct(product), false);
assert.ok(
  product.getWorldPosition(new THREE.Vector3()).distanceTo(outfeed) < 1e-8,
);
robot.pose(first, false);
assert.ok(
  product.getWorldPosition(new THREE.Vector3()).distanceTo(outfeed) < 1e-8,
);
console.log(
  "PASS: the same product stays attached to the moving robot, releases at OUT-01, and remains there",
);
