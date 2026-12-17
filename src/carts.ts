import R from "@dimforge/rapier3d-compat";
import * as T from "three";
import { moving, group, part, line, blocks, clamp } from "./core";
import { sample } from "./audio";
export const initPhysics = () => R.init();
type Cart = {
  root: T.Group;
  home: T.Vector3;
  angle: number;
  bounds: number[];
  original: number[];
  spilled: boolean;
  porter: number;
};
export const carts: Cart[] = [];
let world: R.World | undefined;
const bodies: {
  node: T.Object3D;
  body: R.RigidBody;
  parent: T.Object3D;
  scale: T.Vector3;
  at: T.Vector3;
  rot: T.Quaternion;
  offset: number;
}[] = [];
const proxies: R.RigidBody[] = [];
export function registerCart(root: T.Group, porter = -1) {
  const p = root.position,
    bounds = [p.x - 0.55, p.z - 1.32, p.x + 0.55, p.z + 1.32, 1.18];
  blocks.push(bounds);
  carts.push({
    root,
    home: p.clone(),
    angle: root.rotation.y,
    bounds,
    original: bounds.slice(),
    spilled: false,
    porter,
  });
}
export function pushcart(x: number, z: number, porter: number) {
  const g = group(moving, x, 0.05, z, Math.PI / 2);
  g.scale.setScalar(0.82);
  part(g, 0, 0.78, 0, 1.26, 0.122, 0.8, "#c89868", "box", "wood");
  for (let s of [-1, 1]) {
    part(g, 0, 0.897, s * 0.39, 1.31, 0.203, 0.04, "#d8af72", "box", "wood");
    part(g, s * 0.634, 0.897, 0, 0.054, 0.203, 0.8, "#cc986a", "box", "wood");
    line(
      g,
      [-1.22, 1.18, s * 0.285],
      [0.33, 0.643, s * 0.285],
      0.049,
      "#735337",
    );
    for (let j of [-1, 1]) {
      part(
        g,
        j * 0.433,
        0.37,
        s * 0.365,
        0.714,
        0.714,
        0.713,
        "#252425",
        "ring",
      );
      for (let k = 0; k < 6; k++)
        part(
          g,
          j * 0.433,
          0.37,
          s * 0.365,
          0.023,
          0.631,
          0.026,
          "#8c8a82",
        ).rotation.z = (k * Math.PI) / 6;
      line(
        g,
        [j * 0.433, 0.37, s * 0.365],
        [j * 0.433, 0.75, s * 0.365],
        0.056,
        "#736865",
      );
    }
  }
  for (let j = -4; j <= 4; j++)
    for (let k = -2; k <= 2; k++)
      part(
        g,
        j * 0.128,
        0.856,
        0.136 * k,
        1.34,
        1.34,
        1.34,
        "#fff3da",
        "apple",
        "apple",
      ).rotation.y = k * j;
  for (const part of g.children)
    if (part.scale.y === 0.631) part.userData.spoke = true;
  registerCart(g, porter);
}
export function moveCart(c: Cart, z: number, dir: number) {
  let p = c.root.position;
  const rotation = ((z - p.z) * dir) / 0.29;
  for (const s of c.root.children)
    if (s.userData.spoke) s.rotation.z -= rotation;
  p.z = z;
  c.root.rotation.y = dir > 0 ? -Math.PI / 2 : Math.PI / 2;
  c.bounds.splice(0, 4, p.x - 0.41, z - 0.58, p.x + 0.41, z + 0.58);
}
export function resetCarts() {
  for (let m of bodies) {
    m.parent.add(m.node);
    m.node.scale.copy(m.scale);
    m.node.position.copy(m.at);
    m.node.quaternion.copy(m.rot);
  }
  bodies.length = proxies.length = 0;
  world?.free();
  world = undefined;
  for (let c of carts) {
    c.spilled = false;
    c.root.position.copy(c.home);
    c.root.rotation.set(0, c.angle, 0);
    c.bounds.splice(0, 5, ...c.original);
  }
}
function prepare() {
  const w = (world = new R.World({ x: 0, y: -9.81, z: 0 }));
  w.timestep = 1 / 60;
  w.createCollider(
    R.ColliderDesc.cuboid(25, 0.5, 48)
      .setTranslation(0, -0.485, 0)
      .setFriction(0.85),
  );
  for (let side of [-1, 1]) {
    w.createCollider(
      R.ColliderDesc.cuboid(3, 0.04, 42).setTranslation(8 * side, 0.013, 0),
    );
    w.createCollider(
      R.ColliderDesc.cuboid(0.1, 2, 42).setTranslation(10.92 * side, 2, 0),
    );
  }
  return w;
}
export function knock(c: Cart, dx: number, dz: number, speed: number) {
  if (c.spilled) return;
  const w = world ?? prepare();
  c.spilled = true;
  c.bounds.splice(0, 5, 400, 400, 400, 400, 0);
  sample("spill", c.root.position, 1.5, 0.83);
  const magnitude = clamp(speed * 0.45, 1.69, 6.3);
  function launch(node: T.Object3D, load: boolean) {
    const parent = node.parent!,
      scale = node.scale.clone(),
      at = node.position.clone(),
      rot = node.quaternion.clone();
    if (load) moving.attach(node);
    let p = node.position,
      q = node.quaternion;
    const radius = node.userData.key?.startsWith("ball")
      ? node.scale.x / 2
      : 0.056;
    const offset = load && !node.userData.key?.match(/ball|naan/) ? radius : 0;
    const rb = w.createRigidBody(
      R.RigidBodyDesc.dynamic()
        .setTranslation(p.x, p.y + offset, p.z)
        .setRotation(q)
        .setLinearDamping(load ? 0.31 : 0.81)
        .setAngularDamping(load ? 1.42 : 0.78)
        .setCcdEnabled(true),
    );
    if (load) {
      let bread = node.userData.key.startsWith("naan");
      w.createCollider(
        (bread
          ? R.ColliderDesc.cuboid(0.119, 0.026, 0.28)
          : R.ColliderDesc.ball(radius)
        )
          .setMass(bread ? 0.31 : 0.153)
          .setRestitution(bread ? 0.11 : 0.32)
          .setFriction(0.77),
        rb,
      );
      rb.setAngvel({ x: Math.random() * 8, y: 1, z: -Math.random() * 9 }, true);
    } else {
      let k = node.scale.x;
      w.createCollider(
        R.ColliderDesc.cuboid(
          (c.porter >= 0 ? 0.65 : 1.294) * k,
          0.129,
          0.514 * k,
        )
          .setTranslation(0, 0.754 * k, 0)
          .setMass(48)
          .setFriction(0.86),
        rb,
      );
      for (let i of [-1, 1])
        for (let j of [-1, 1])
          w.createCollider(
            R.ColliderDesc.ball(0.263 * k)
              .setTranslation(
                i * (c.porter >= 0 ? 0.43 : 0.88) * k,
                0.27 * k,
                j * 0.36 * k,
              )
              .setMass(2),
            rb,
          );
      rb.setAngvel({ x: dz * 6.4, y: 0.78, z: -dx * 6.4 }, true);
    }
    rb.setLinvel(
      {
        x: dx * magnitude + (load ? (Math.random() - 0.5) * 4 : 0),
        y: load ? 1.15 + Math.random() * 2.22 : 1.56,
        z: dz * magnitude + (load ? (Math.random() - 0.5) * 4 : 0),
      },
      true,
    );
    bodies.push({ node, body: rb, parent, scale, at, rot, offset });
  }
  for (let child of [...c.root.children])
    if (/^(apple|lime|pomegranate|ball|naan):/.test(child.userData.key))
      launch(child, true);
  launch(c.root, false);
}
export function debrisStep(cars: T.Group[]) {
  if (!world) return;
  cars.forEach((car, i) => {
    let rb = proxies[i],
      p = car.position;
    if (!rb) {
      rb = world!.createRigidBody(
        R.RigidBodyDesc.kinematicPositionBased().setTranslation(p.x, 0.6, p.z),
      );
      world!.createCollider(R.ColliderDesc.cuboid(0.88, 0.42, 2.19), rb);
      proxies.push(rb);
    }
    if (Math.hypot(rb.translation().x - p.x, rb.translation().z - p.z) > 1)
      rb.setTranslation({ x: p.x, y: 0.63, z: p.z }, true);
    rb.setNextKinematicTranslation({ x: p.x, y: p.y + 0.62, z: p.z });
    rb.setNextKinematicRotation(car.quaternion);
  });
  world.step();
  for (const { body, node, offset } of bodies) {
    if (body.isSleeping()) continue;
    const p = body.translation(),
      q = body.rotation();
    node.position.set(p.x, p.y - offset, p.z);
    node.quaternion.set(q.x, q.y, q.z, q.w);
  }
  for (let c of carts)
    if (c.spilled) {
      let p = c.root.position;
      c.bounds.splice(
        0,
        5,
        p.x - 0.63,
        p.z - 0.65,
        p.x + 0.63,
        p.z + 0.65,
        0.84,
      );
    }
}
