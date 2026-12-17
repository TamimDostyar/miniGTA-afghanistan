import * as T from "three";
import { people, traffic, populate } from "./population";
import { blocked, dist, clamp, type Point } from "./core";
import { sample, voice } from "./audio";
import { carts, knock, debrisStep, resetCarts } from "./carts";
import type { vehicle } from "./actors";
type Car = ReturnType<typeof vehicle>;
type Person = (typeof people)[number];
const vector = (x: number, z: number) => new T.Vector3(x, 0, z);
function bump(n: Person, t: number) {
  if (n.contact) return;
  n.contact = true;
  n.react = 1.45;
  n.pause = 1.8;
  if (t - n.lastBump < 7) {
    voice("twice", n.root.position);
    n.lastBump = -100;
  } else {
    if (!n.female) voice("bump", n.root.position);
    n.lastBump = t;
  }
}
export function walkClear(p: Point, x: number, z: number, t: number) {
  for (let n of people) {
    if (n.dead) continue;
    let q = n.root.position,
      d = dist({ x, z }, q);
    if (d < 0.65 && d < dist(p, q)) {
      bump(n, t);
      return false;
    }
  }
  return true;
}
function strike(n: Person, vel: T.Vector3, t: number, user: boolean) {
  let q = n.root.position;
  if (vel.length() < 6) {
    if (user) bump(n, t);
    n.pause = 1;
    return false;
  }
  n.dead = true;
  n.fallen = 0;
  n.root.rotation.y = Math.atan2(vel.x, vel.z);
  sample("door", q, 0.68, 0.68);
  for (let o of people)
    if (!o.dead && dist(q, o.root.position) < 12) {
      o.attention = 8;
      o.watch = q;
    }
  return true;
}
export function tip(
  x: number,
  z: number,
  r: number,
  dx: number,
  dz: number,
  speed: number,
) {
  if (speed < 1.25) return false;
  for (let c of carts) {
    if (c.spilled) continue;
    const [l, b, h, u] = c.bounds;
    if (Math.hypot(x - clamp(x, l, h), z - clamp(z, b, u)) < r + 0.08) {
      knock(c, dx, dz, speed);
      return true;
    }
  }
  return false;
}
function hull(c: Car, speed: number) {
  let a = c.root.rotation.y,
    back = vector(Math.sin(a), Math.cos(a)),
    right = vector(back.z, -back.x);
  return {
    c,
    p: c.root.position,
    back,
    right,
    w: c.bus ? 1.03 : 0.91,
    h: c.bus ? 2.5 : 2.19,
    vel: back.clone().multiplyScalar(-speed).add(c.drift),
  };
}
type Hull = ReturnType<typeof hull>;
function width(h: Hull, u: T.Vector3) {
  return Math.abs(h.back.dot(u)) * h.h + Math.abs(h.right.dot(u)) * h.w;
}
function pair(a: Hull, b: Hull) {
  if (dist(a.p, b.p) > 5.6 || Math.abs(a.p.y - b.p.y) > 1.7) return;
  let d = b.p.clone().sub(a.p),
    depth = Infinity,
    axis = a.back;
  for (let u of [a.back, b.back, a.right, b.right]) {
    const gap = width(a, u) + width(b, u) - Math.abs(d.dot(u));
    if (gap <= 0) return;
    if (gap < depth) {
      depth = gap;
      axis = u;
    }
  }
  const n = axis.clone().multiplyScalar(d.dot(axis) < 0 ? -1 : 1);
  const closing = a.vel.clone().sub(b.vel).dot(n);
  a.p.addScaledVector(n, -0.501 * depth);
  b.p.addScaledVector(n, 0.501 * depth);
  if (closing < 0.35) return;
  sample(
    "crash",
    a.p,
    Math.min(1.5, closing * 0.15),
    0.72 + Math.random() * 0.27,
  );
  for (const [h, sign] of [
    [a, -1],
    [b, 1],
  ] as const) {
    h.vel.addScaledVector(n, sign * closing * 0.625);
    h.c.freeze = 0.79;
    h.c.spin = clamp(
      sign * closing * 0.105 * (d.dot(h.right) + 0.18),
      -1.4,
      1.4,
    );
    h.c.body.rotation.x = 0.108;
  }
  return closing;
}
export function streetPhysics(cars: Car[]) {
  const all = [...cars, ...traffic],
    roots = all.map((c) => c.root);
  let offer = 0;
  function reset() {
    resetCarts();
    offer = 0;
    for (let c of all) {
      c.drift.setScalar(0);
      c.spin = c.freeze = 0;
      c.armed = false;
    }
    for (let n of people) {
      n.root.position.copy(n.spawn);
      n.root.rotation.x = 0;
      n.dead = n.contact = false;
      n.watch = null;
      n.attention = n.gaze = n.greeted = n.pause = n.react = 0;
      n.lastBump = -100;
    }
  }
  function tick(
    dt: number,
    t: number,
    p: T.Vector3,
    drive: number,
    v: number,
    a: number,
    night: boolean,
    free: boolean,
  ) {
    populate(
      dt,
      t,
      p,
      cars.map((c) => c.root.position),
      night,
    );
    let damage = 0;
    const active = cars[drive];
    offer -= dt;
    for (let n of people) {
      if (n.dead) continue;
      const q = n.root.position,
        d = dist(q, p);
      if (d > (active ? 2.91 : 0.82)) n.contact = false;
      if (
        !active &&
        free &&
        d < 3.35 &&
        d > 0.4 &&
        (p.x - q.x) * Math.sin(a) + (p.z - q.z) * Math.cos(a) > 0.972 * d
      ) {
        if (n.attention > 0 && n.watch !== p) continue;
        n.gaze += dt;
        if (n.gaze > 1.16 && n.greeted <= 0 && voice("greeting", q)) {
          n.watch = p;
          n.attention = 2.4;
          n.greeted = 22;
          n.react = 1.3;
        }
      } else n.gaze = 0;
    }
    if (
      !active &&
      free &&
      offer <= 0 &&
      dist(cars[0].root.position, p) < 4.6 &&
      voice("taxi", cars[0].root.position)
    )
      offer = 39;
    let hs = all.map((c, i) => {
      let ai = traffic[i - cars.length];
      c.freeze -= dt;
      let q = c.root.position,
        x = q.x + c.drift.x * dt,
        z = q.z + c.drift.z * dt;
      if (!blocked(x, z, 0.95)) {
        q.x = x;
        q.z = z;
      } else c.drift.setScalar(0);
      c.drift.multiplyScalar(Math.exp(-dt * 2.36));
      c.root.rotation.y += c.spin * dt;
      c.spin *= Math.exp(-dt * 3.1);
      return hull(c, c === active ? v : ai?.v || 0);
    });
    for (let [i, h] of hs.entries()) {
      for (let j = 0; j < i; j++) {
        let impact = pair(h, hs[j]);
        if (impact && (i === drive || j === drive)) damage += impact * 0.93;
      }
    }
    for (let [i, h] of hs.entries()) {
      let { c, vel, back, right, w, h: half } = h,
        ai = traffic[i - cars.length],
        speed = vel.length();
      if (ai && speed > 1)
        tip(
          h.p.x - back.x * 1.34,
          h.p.z - back.z * 1.34,
          0.94,
          -back.x,
          -back.z,
          speed,
        );
      function resolve(q: T.Vector3, n?: Person) {
        if (dist(q, h.p) > 3.3 || Math.abs(q.y - h.p.y) > 1.5) return;
        const d = q.clone().sub(h.p),
          x = d.dot(right),
          z = d.dot(back),
          dx = w + 0.302 - Math.abs(x),
          dz = half + 0.302 - Math.abs(z);
        if (dx <= 0 || dz <= 0) return;
        const normal = (dx < dz ? right : back)
          .clone()
          .multiplyScalar(Math.sign(dx < dz ? x : z) || 1);
        const toward = vel.dot(normal);
        if (n && toward > 0.12 && strike(n, vel, t, c === active)) {
          vel.multiplyScalar(0.78);
          return;
        }
        if (c === active) h.p.addScaledVector(normal, -Math.min(dx, dz));
        else q.addScaledVector(normal, Math.min(dx, dz));
        if (toward > 0) {
          vel.addScaledVector(normal, -toward);
          c.freeze = 0.38;
        }
      }
      if (!active) resolve(p);
      for (let n of people) if (!n.dead) resolve(n.root.position, n);
      if (c === active) {
        v = -vel.dot(back);
        c.drift.copy(vel).addScaledVector(back, v);
      } else if (ai) {
        ai.v = c.freeze > 0 ? 0 : Math.max(0, -vel.dot(back));
        c.drift.copy(vel).addScaledVector(back, ai.v);
      } else c.drift.copy(vel);
      const now = ai ? ai.v : c === active ? Math.abs(v) : 0;
      if (now > 1.1) c.armed = true;
      if (c.armed && now < 0.37) {
        sample("impatient", h.p, 0.78, 0.85 + (i % 7) * 0.05);
        c.armed = false;
      }
    }
    debrisStep(roots);
    return { v, damage };
  }
  return { tick, reset };
}
