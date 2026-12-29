import * as THREE from "three";

/** Illustration-only transfer robot for the extended process-layout scenario.
 * The inverse kinematics are solely for rendering a virtual arm, not real-world robotic control.
 */
const steel = new THREE.MeshStandardMaterial({
  color: 0x8ea7b5,
  metalness: 0.7,
  roughness: 0.35,
});
const dark = new THREE.MeshStandardMaterial({
  color: 0x274452,
  metalness: 0.4,
  roughness: 0.54,
});
const paint = new THREE.MeshStandardMaterial({
  color: 0xe6a740,
  metalness: 0.25,
  roughness: 0.4,
});
const blue = new THREE.MeshStandardMaterial({
  color: 0x397ca8,
  metalness: 0.34,
  roughness: 0.48,
});
const clampMat = new THREE.MeshStandardMaterial({
  color: 0xb5c6cd,
  metalness: 0.75,
  roughness: 0.3,
});

function mesh(geometry, material, parent) {
  const object = new THREE.Mesh(geometry, material);
  object.castShadow = true;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}
function box(parent, w, h, d, x, y, z, material) {
  const object = mesh(new THREE.BoxGeometry(w, h, d), material, parent);
  object.position.set(x, y, z);
  return object;
}
function cylinder(parent, radius, height, x, y, z, material) {
  const object = mesh(
    new THREE.CylinderGeometry(radius, radius, height, 24),
    material,
    parent,
  );
  object.position.set(x, y, z);
  return object;
}
const UP = new THREE.Vector3(0, 1, 0);
function orientLink(object, a, b) {
  const direction = b.clone().sub(a);
  object.position.copy(a).addScaledVector(direction, 0.5);
  object.quaternion.setFromUnitVectors(UP, direction.clone().normalize());
  object.scale.y = direction.length();
}

export function createTransferRobot(x, z) {
  const root = new THREE.Group();
  root.name = "R1 scenario transfer robot";
  root.position.set(x, 0, z);

  box(root, 0.86, 0.12, 0.78, 0, 0.06, 0, dark);
  for (const dx of [-0.31, 0.31])
    for (const dz of [-0.26, 0.26])
      cylinder(root, 0.055, 0.055, dx, 0.15, dz, steel);
  cylinder(root, 0.31, 0.2, 0, 0.22, 0, steel);
  cylinder(root, 0.26, 0.37, 0, 0.48, 0, blue);
  cylinder(root, 0.4, 0.19, 0, 0.73, 0, dark);
  const shoulder = new THREE.Vector3(0, 0.97, 0);
  const baseJoint = mesh(new THREE.SphereGeometry(0.275, 24, 16), paint, root);
  baseJoint.position.copy(shoulder);
  const upper = box(root, 0.27, 1, 0.26, 0, 0, 0, paint);
  const lower = box(root, 0.2, 1, 0.22, 0, 0, 0, paint);
  const elbow = mesh(new THREE.SphereGeometry(0.185, 24, 16), dark, root);
  const wrist = mesh(new THREE.SphereGeometry(0.13, 20, 14), blue, root);
  const gripper = new THREE.Group();
  root.add(gripper);
  cylinder(gripper, 0.11, 0.2, 0, -0.06, 0, steel);
  box(gripper, 0.5, 0.075, 0.24, 0, -0.18, 0, dark);
  const jawL = box(gripper, 0.055, 0.23, 0.16, -0.21, -0.28, 0, clampMat);
  const jawR = box(gripper, 0.055, 0.23, 0.16, 0.21, -0.28, 0, clampMat);

  const armLengthA = 1.33,
    armLengthB = 1.36;
  function pose(worldTool, closed = false) {
    const local = worldTool.clone().sub(root.position);
    const vector = local.clone().sub(shoulder);
    const rawDistance = Math.max(0.01, vector.length());
    const distance = THREE.MathUtils.clamp(
      rawDistance,
      0.19,
      armLengthA + armLengthB - 0.02,
    );
    const direction = vector.normalize();
    const tip = shoulder.clone().addScaledVector(direction, distance);
    const planeUp = UP.clone().addScaledVector(direction, -UP.dot(direction));
    if (planeUp.lengthSq() < 1e-5) planeUp.set(0, 0, 1);
    planeUp.normalize();
    const along =
      (armLengthA ** 2 - armLengthB ** 2 + distance ** 2) / (2 * distance);
    const perpendicular = Math.sqrt(Math.max(0, armLengthA ** 2 - along ** 2));
    const hinge = shoulder
      .clone()
      .addScaledVector(direction, along)
      .addScaledVector(planeUp, perpendicular);
    orientLink(upper, shoulder, hinge);
    orientLink(lower, hinge, tip);
    elbow.position.copy(hinge);
    wrist.position.copy(tip);
    gripper.position.copy(tip);
    jawL.position.x = closed ? -0.195 : -0.27;
    jawR.position.x = closed ? 0.195 : 0.27;
    return tip.clone().add(root.position);
  }
  const parked = new THREE.Vector3(x - 0.38, 1.68, z + 0.53);
  pose(parked);
  /** Bind the same scene product to the gripper; not an independent moving proxy. */
  function gripProduct(product) {
    gripper.updateWorldMatrix(true, false);
    gripper.attach(product);
    // The product's base is 0.43m below the wrist pivot; jaws surround its top.
    product.position.set(0, -0.43, 0);
    product.rotation.set(0, 0, 0);
    product.updateWorldMatrix(true, false);
  }
  function releaseProduct(product, scene, position) {
    if (product.parent === gripper) {
      product.updateWorldMatrix(true, false);
      scene.attach(product);
    }
    if (position) product.position.copy(position);
    product.rotation.set(0, 0, 0);
    product.updateWorldMatrix(true, false);
  }
  function hasProduct(product) {
    return product.parent === gripper;
  }
  return {
    group: root,
    pose,
    parked,
    gripProduct,
    releaseProduct,
    hasProduct,
    gripper,
  };
}
