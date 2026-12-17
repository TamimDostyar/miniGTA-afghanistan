import { carts, moveCart } from "./carts";
import { vehicle, human } from "./actors";
import { rand, pick, dist, blocked, clamp, type Point } from "./core";
import { roads, cross } from "./world";
import * as T from "three";
export const people = Array.from({ length: 94 }, (_, i) => {
  let x = (i % 2 ? 1 : -1) * (5.76 + (i % 6) * 0.48),
    z = rand() * 74 - 37,
    lo = -32,
    hi = 32,
    still = false;
  if (i >= 40) {
    x = pick(roads) + pick([-7, 7]);
    let base = pick([-192, -96, 0, 192]);
    z = base + rand() * 60 - 30;
    lo = base - 32;
    hi = base + 32;
  }
  if (i >= 80) {
    [x, z] = [
      [-9.95, -6],
      [-10, -0.5],
      [-8.9, -3.1],
      [8, -4],
      [9, -4],
      [97, -66],
      [101, -66],
      [139, 15],
      [136, 19],
      [-92, -103],
      [-88, -99],
      [58, 84],
      [61, 84],
      [6, 110],
    ][i - 80];
    still = true;
  }
  let crossing = i >= 70 && i < 76;
  if (crossing) {
    z = (i % 2 ? 41 : -41) + ((i % 3) - 1) * 0.61;
    x = ((i % 3) - 1) * 5;
  }
  if (i < 40 && x < 0 && z > -3 && z < 8) z -= 12;
  const jay = [20, 25, 30, 33].indexOf(i);
  if (jay >= 0) {
    crossing = true;
    z = [-25, -15, 14, 25][jay];
    x = i % 2 ? 6 : -6;
  }
  if (i === 6) {
    x = -6.21;
    z = -5.45;
    still = true;
  }
  if (i === 9) {
    x = 6.15;
    z = -1.5;
    still = true;
  }
  let n = human(i === 6 ? 13 : i === 9 ? 16 : i + 1, x, z),
    dir = rand() > 0.5 ? 1 : -1;
  n.root.rotation.y = still ? (x < 0 ? -1.57 : 1.57) : dir > 0 ? Math.PI : 0;
  if (i === 85 || i === 86) n.root.position.y = -0.27;
  return {
    ...n,
    jay: jay >= 0,
    spawn: n.root.position.clone(),
    dead: false,
    fallen: 0,
    watch: null as Point | null,
    attention: 0,
    contact: false,
    lastBump: -100,
    gaze: 0,
    greeted: 0,
    crossing,
    dir,
    lo,
    hi,
    still,
    speed: 1 + rand() * 0.54,
    pause: 0,
    home: x,
    react: 0,
  };
});
const loops = [
  [-120, 0, -144, 48],
  [0, 120, -48, 144],
  [-120, 120, -48, 48],
  [-240, 240, -240, 240],
  [-240, 0, 48, 240],
  [0, 240, -240, -48],
];
export const traffic = loops.flatMap(([l, r, t, d], i) => {
  const s = i % 2 ? -1.81 : 1.81;
  let path = [
    [l - s, t - s],
    [r + s, t - s],
    [r + s, d + s],
    [l - s, d + s],
  ];
  if (i % 2 === 0) path.reverse();
  return Array.from({ length: 4 }, (_, j) => {
    let [x, z] = path[j],
      next = (j + 1) % 4,
      [X, Z] = path[next],
      k = 0.23 + rand() * 0.54;
    let taxi = (i + j) % 4 === 0;
    let car = vehicle(
      x + (X - x) * k,
      z + (Z - z) * k,
      Math.atan2(x - X, z - Z),
      taxi ? "#efb318" : pick(["#ede9db", "#bbbbbb", "#77888f", "#d9dacf"]),
      taxi,
      (i + j) % 5 === 1,
    );
    return { ...car, path, next, v: 4, max: 6 + rand() * 3, wait: 0 };
  });
});
export function populate(
  dt: number,
  t: number,
  focus: Point,
  parked: Point[],
  night: boolean,
) {
  for (let [index, n] of people.entries()) {
    const p = n.root.position;
    n.root.visible = dist(p, focus) < 50;
    n.react -= dt;
    n.pause -= dt;
    n.greeted -= dt;
    if (n.dead) {
      if (n.fallen < 0.65) n.fall((n.fallen += dt));
      continue;
    }
    let cart = carts.find((c) => c.porter === index && !c.spilled);
    if (n.watch && (n.attention -= dt) > 0) {
      n.root.rotation.y = Math.atan2(p.x - n.watch.x, p.z - n.watch.z);
      n.animate(t, dt, 0);
      continue;
    }
    n.watch = null;
    if (cart) {
      const q = cart.root.position,
        side = Math.sign(cart.home.z);
      if (Math.abs(q.z) > 28) n.dir = -side;
      if (Math.abs(q.z) < 10) n.dir = side;
      let speed = dist(q, focus) < 1.85 || dist(p, focus) < 0.84 ? 0 : 0.78;
      moveCart(cart, q.z + n.dir * dt * speed, n.dir);
      p.set(q.x, 0.055, q.z - n.dir * 1.42);
      n.root.rotation.y = n.dir > 0 ? Math.PI : 0;
      n.bag.visible = false;
      n.animate(t, dt, speed);
      n.push();
      continue;
    }
    if (n.crossing) {
      if (p.x >= 7) n.dir = -1;
      if (p.x <= -7) n.dir = 1;
      let wait =
        Math.abs(p.x) > 5 &&
        p.x * n.dir < 0 &&
        traffic.some(
          (c) =>
            Math.abs(c.root.position.x) < 4 &&
            Math.abs(c.root.position.z - p.z) < (n.jay ? 4 : 10),
        );
      if (
        !wait &&
        parked.every((q) => dist(q, p) > 2.94) &&
        dist(p, focus) > 1.04
      )
        p.x += dt * n.dir * n.speed;
      n.root.rotation.y = (-n.dir * Math.PI) / 2;
    } else if (!n.still) {
      if (p.z >= n.hi) n.dir = -1;
      if (p.z <= n.lo) n.dir = 1;
      let z = p.z + n.dir * n.speed * dt,
        x = p.x + (n.home - p.x) * dt;
      if (n.root.visible) {
        for (let q of [...parked, focus]) {
          if (dist(q, p) < 1.8 && Math.abs(q.x - p.x) < 0.76)
            x += Math.sign(p.x - q.x || 1) * dt * 1.6;
        }
        for (let o of people) {
          if (o === n || o.dead || !o.root.visible) continue;
          let q = o.root.position;
          if (Math.abs(z - q.z) < 0.85 && Math.abs(x - q.x) < 0.52)
            x += Math.sign(x - q.x || n.dir) * dt * 0.89;
        }
      }
      if (blocked(x, z, 0.23)) {
        n.dir *= -1;
        if (!blocked(p.x + 0.4, p.z, 0.23)) p.x += 0.4;
        else if (!blocked(p.x - 0.4, p.z, 0.23)) p.x -= 0.4;
      } else if (n.pause <= 0 && dist(p, focus) > 0.77) {
        p.z = z;
        p.x = x;
        if (rand() < dt * 0.031) n.pause = 1.8;
      }
      let angle = (n.dir > 0 ? Math.PI : 0) - n.root.rotation.y;
      n.root.rotation.y +=
        Math.atan2(Math.sin(angle), Math.cos(angle)) * Math.min(1, dt * 7);
    }
    if (n.root.visible)
      n.animate(
        t,
        dt,
        n.still || n.pause > 0 || dist(p, focus) < 0.8 ? 0 : n.speed,
        n === people[85] || n === people[86],
        n.react > 0 || (n.still && Math.sin(t * 2 + p.x) > 0.63),
      );
  }
  for (let car of traffic) {
    let p = car.root.position,
      [x, z] = car.path[car.next],
      dx = x - p.x,
      dz = z - p.z,
      D = Math.hypot(dx, dz);
    if (D < 0.35) {
      car.next = (car.next + 1) % 4;
      continue;
    }
    dx /= D;
    dz /= D;
    car.root.visible = dist(p, focus) < 118;
    let goal = D < 7 ? 4 : car.max;
    function avoid(q: Point, r: number) {
      let a = (q.x - p.x) * dx + (q.z - p.z) * dz,
        l = Math.abs((q.z - p.z) * dx - (q.x - p.x) * dz);
      if (a > 0 && l < 1.87 && a < 14)
        goal = Math.min(goal, Math.max(0, (a - r) * 1.26));
    }
    avoid(focus, 3.58);
    parked.forEach((q) => avoid(q, 5));
    for (let o of traffic) if (o !== car) avoid(o.root.position, 5.64);
    for (let n of people)
      if (!n.dead && n.root.visible) avoid(n.root.position, 3.74);
    let junction = (Math.abs(dx) > 0.7 ? roads : cross).some((k) => {
      let l = Math.abs(dx) > 0.7 ? (k - p.x) * dx : (k - p.z) * dz;
      return l > 5 && l < 9;
    });
    if (junction && t % 14 < 7 === Math.abs(dx) > 0.7) goal = 0;
    car.wait = goal < 0.1 ? car.wait + dt : 0;
    if (car.wait > 17 && dist(p, focus) > 35) goal = 1;
    if (car.freeze > 0) goal = 0;
    car.v += clamp(goal - car.v, -dt * 6, dt * 2.3);
    let step = Math.min(D, dt * car.v);
    p.x += dx * step;
    p.z += dz * step;
    let a = Math.atan2(-dx, -dz);
    car.root.rotation.y +=
      Math.atan2(
        Math.sin(a - car.root.rotation.y),
        Math.cos(a - car.root.rotation.y),
      ) * Math.min(1, dt * 7);
    if (car.root.visible) car.update(car.v, 0, dt, goal === 0, night);
  }
}
