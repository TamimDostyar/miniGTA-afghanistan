import { registerCart, carts } from "./carts";
import { streetTree, stall, streetWear } from "./market";
import * as T from "three";
import {
  staticRoot as S,
  part as b,
  scene,
  group,
  line,
  block,
  pick,
  rand,
  mats,
  geo,
  moving,
  batch,
} from "./core";
const earth = [
    "#e1af82",
    "#f5cd98",
    "#dfbea1",
    "#b98362",
    "#faddb1",
    "#dfd1bd",
    "#c59976",
  ],
  dark = "#352823",
  wood = "#935327",
  blue = "#1c747a",
  glass = "#324b53",
  iron = "#423d38";
const signs = [
  "نانوایی",
  "میوه فروشی",
  "چای‌خانه",
  "خیاطی",
  "رستورانت",
  "دواخانه",
  "کتاب فروشی",
  "بازار",
  "درملتون",
  "کابل",
];
const palette = [
  "#994025",
  "#146450",
  "#245983",
  "#93303b",
  "#ab5227",
  "#12736d",
  "#413457",
  "#38758b",
  "#255743",
  "#784630",
];
const boards = new Map<number, T.Material>();
function sign(
  p: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  i: number,
) {
  if (!boards.has(i)) {
    let cv = document.createElement("canvas");
    cv.width = 1024;
    cv.height = 256;
    let ctx = cv.getContext("2d")!;
    ctx.fillStyle = palette[i];
    ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = "#ffdb91";
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 1004, 236);
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, 984, 216);
    ctx.fillStyle = "#fff1c9";
    ctx.font = '700 162px "Noto Naskh Arabic"';
    ctx.textAlign = "center";
    ctx.direction = "rtl";
    ctx.fillText(signs[i], 512, 172, 708);
    for (let u of [103, 921]) {
      ctx.save();
      ctx.translate(u, 128);
      for (let j = 0; j < 8; j++) {
        ctx.rotate(Math.PI / 4);
        ctx.strokeRect(-42, -42, 84, 84);
      }
      ctx.restore();
    }
    for (let n = 0; n < 3300; n++) {
      ctx.fillStyle = n % 2 ? "rgba(40,26,20,.16)" : "rgba(236,214,181,.16)";
      ctx.fillRect(
        (n * 187.305) % 1024,
        (n * 23.79) % 256,
        0.75 + Math.cos(n) * 0.5,
        2 + Math.sin(n) * 2,
      );
    }
    let map = new T.CanvasTexture(cv);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
    boards.set(
      i,
      new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0x393533 }),
    );
  }
  p.updateWorldMatrix(true, false);
  let m = new T.Mesh(new T.PlaneGeometry(w, 1.03), boards.get(i));
  m.position.set(x, y, z).applyMatrix4(p.matrixWorld);
  p.getWorldQuaternion(m.quaternion);
  scene.add(m);
}
export function tree(x: number, z: number, y = 0) {
  const g = group(S, x, y, z, rand() * 6);
  block(x, z, 0.34, 0.34, y + 3);
  if (Math.abs(x) < 24 && Math.abs(z) < 144) {
    streetTree(x, z);
    return;
  }
  b(g, 0, 2.1, 0, 0.37, 4.2, 0.37, "#5a4532", "coat");
  for (let i = 0; i < 10; i++) {
    let X = rand() * 4 - 2,
      Z = rand() * 4 - 2,
      Y = 4 + rand() * 2.6;
    line(g, [0, 2, 0], [X, Y, Z], 0.12, "#69503b");
    for (let j = 0; j < 7; j++)
      b(
        g,
        X + Math.sin(j) * 1.32,
        Y + Math.sin(j * 13.7) * 0.99,
        Z + Math.cos(j) * 1.28,
        1.43,
        1.32,
        1.36,
        pick(["#737b32", "#61752d", "#858b3b", "#506026"]),
        "leaf",
      ).rotation.y = i * j;
    b(
      g,
      X,
      Y,
      Z,
      3.2,
      2.92,
      3.23,
      pick(["#727838", "#55642c", "#8c9238", "#52602f", "#6b8136"]),
      "leaf",
    ).rotation.y = i;
  }
}
function facade(
  x: number,
  z: number,
  w: number,
  h: number,
  d: number,
  a: number,
  shop = -1,
) {
  let p = group(S, x, 0, z, a),
    f = d / 2,
    col = pick(earth);
  let bake = x === -15 && z === -1;
  if (bake) bakery(p, w, h, d, col);
  else {
    block(x, z, d, w, h + 0.35);
    b(p, 0, h / 2, 0, w, h, d, col, "box", "wall");
  }
  b(p, 0, h, 0, w + 0.37, 0.23, d + 0.37, "#d2b493");
  b(p, 0, h + 0.28, f - 0.09, w, 0.49, 0.2, col);
  let n = Math.floor(w / 2.4);
  for (let j = 0; j < n; j++) {
    let X = w * ((j + 0.5) / n - 0.5);
    for (let y = shop >= 0 ? 5.5 : 1.7; y < h - 0.65; y += 3.1) {
      b(p, X, y, f + 0.045, 1.59, 1.9, 0.124, dark);
      b(
        p,
        X,
        y,
        f + 0.12,
        1.41,
        1.69,
        0.04,
        pick([glass, "#596b69", "#253738", "#55483d"]),
        "box",
        rand() > 0.84 ? "lamp" : "windows",
      );
      b(p, X, y, f + 0.16, 0.064, 1.7, 0.065, col);
      b(p, X, y + 0.4, f + 0.16, 1.46, 0.076, 0.066, col);
      b(p, X, y - 0.99, f + 0.16, 1.86, 0.127, 0.43, col);
    }
  }
  if (h > 6 && rand() > 0.34) {
    b(p, 0, 4.3, f + 0.538, w * 0.87, 0.202, 1.14, col);
    for (let j = 0; j < 18; j++)
      b(p, (j / 17 - 0.5) * w * 0.86, 4.79, f + 1.07, 0.047, 0.94, 0.047, iron);
    b(p, 0, 5.23, f + 1.07, w * 0.89, 0.075, 0.075, iron);
  }
  if (rand() > 0.42) {
    b(
      p,
      1,
      h + 0.71,
      1,
      1.46,
      1.42,
      1.46,
      pick(["#498298", "#d6cdbc", "#3b4140"]),
      "tube",
    );
    b(p, 1, h + 1.45, 1, 1.11, 0.12, 1.11, iron, "tube");
  }
  if (shop < 0) return;
  if (!bake) b(p, 0, 1.6, f + 0.1, w - 0.3, 3.2, 0.22, dark);
  for (let j = -2; j <= 2; j++) {
    if (bake && Math.abs(j) < 2) continue;
    b(
      p,
      j * w * 0.17,
      1.47,
      f + 0.23,
      w * 0.145,
      2.81,
      0.09,
      j === 0 ? "#201915" : "#647172",
      "box",
      "windows",
    );
    b(p, j * w * 0.17, 2.33, f + 0.3, w * 0.16, 0.074, 0.11, wood);
    for (let k = 0; k < 6; k++)
      b(
        p,
        (j - 0.48 + k * 0.19) * w * 0.17,
        2.61,
        f + 0.29,
        0.032,
        0.53,
        0.11,
        wood,
      );
  }
  for (let s of [-1, 1]) {
    b(p, s * (w * 0.5 - 0.16), 1.7, f + 0.2, 0.31, 3.4, 0.59, col);
    b(p, s * 2, 1.52, f + 0.53, 0.868, 2.76, 0.15, "#c08859", "box", "wood");
  }
  b(p, 0, 3.61, f + 0.2, w - 0.26, 1.15, 0.367, dark);
  sign(p, 0, 3.61, f + 0.41, w - 0.46, shop);
  if (Math.abs(x) === 15) stall(p, z, shop);
  else
    for (let j = 0; j < 15; j++) {
      let c = j % 2 ? palette[shop] : "#f6d699",
        X = ((j - 7) * (w - 0.18)) / 15;
      b(p, X, 2.956, f + 1.45, (w - 0.16) / 15, 0.069, 2.34, c).rotation.x =
        0.176;
      b(p, X, 2.65, f + 2.59, (w - 0.16) / 15, 0.243, 0.062, c);
    }
  for (let s of [-1, 1])
    line(
      p,
      [s * (w * 0.5 - 0.24), 2, f + 0.24],
      [s * (w * 0.5 - 0.24), 2.73, f + 2.57],
      0.057,
      iron,
    );
  if (shop === 3 || shop === 7)
    for (let j = -1; j <= 1; j++) rug(p, j * 1.51, 1.46, f + 0.71);
}
function rug(p: T.Object3D, x: number, y: number, z: number) {
  let c = pick(["#9b2923", "#a73e30", "#214255"]);
  b(p, x, y, z, 1.38, 2.22, 0.054, c);
  for (let s of [-1, 1]) {
    b(p, x + s * 0.59, y, z + 0.032, 0.078, 2.17, 0.014, "#d89a4b");
    b(p, x, y + s * 0.99, z + 0.032, 1.2, 0.084, 0.02, "#edbb6b");
  }
  for (let j = -1; j <= 1; j++)
    for (let k = 0; k < 3; k++)
      b(
        p,
        x,
        y + j * 0.594,
        z + 0.037 + k * 0.01,
        0.416 - k * 0.13,
        0.416 - k * 0.13,
        0.017,
        [dark, "#d79c57", c][k],
      ).rotation.z = 0.785;
}
function cart(x: number, z: number, bread = false) {
  let p = group(moving, x, 0, z, Math.PI / 2);
  registerCart(p);
  b(p, 0, 0.713, 0, 2.59, 0.19, 1.08, "#efc487", "box", "wood");
  for (let s of [-1, 1]) {
    for (let u of [-1, 1])
      b(p, s * 1.11, 0.37, u * 0.37, 0.089, 0.74, 0.094, dark);
    b(p, s * 0.81, 0.357, 0.512, 0.69, 0.69, 0.72, iron, "ring");
    for (let j = 0; j < 6; j++)
      b(p, s * 0.81, 0.357, 0.51, 0.024, 0.63, 0.023, wood).rotation.z =
        j * 0.524;
  }
  for (let j = -1; j <= 1; j++) {
    for (let s of [-1, 1]) {
      b(
        p,
        j * 0.84 + s * 0.395,
        0.88,
        0,
        0.046,
        0.237,
        1.01,
        "#f6d7a4",
        "box",
        "wood",
      );
      b(
        p,
        j * 0.84,
        0.88,
        s * 0.51,
        0.827,
        0.193,
        0.046,
        "#f7cea2",
        "box",
        "wood",
      );
    }
    if (bread)
      for (let k = 0; k < 3; k++)
        for (let l = 0; l < 2; l++)
          b(
            p,
            j * 0.84 + (k - 1) * 0.251,
            0.902 + l * 0.074,
            l * 0.26 - 0.138,
            1,
            1,
            0.96,
            pick(["#ecaf58", "#f6c271", "#d6924a"]),
            "naan",
          ).rotation.x = -0.19;
    else if (j === 0 && z === -6) {
      for (let k = 0; k < 3; k++)
        for (let l = 0; l < 6 - k; l++)
          for (let m = 0; m < 7 - k; m++) {
            let n = Math.sin(13 * l + 31 * m + 7 * k),
              size = 1.26 + n * 0.102;
            let a = b(
              p,
              (l - (5 - k) / 2) * 0.122 + n * 0.016,
              0.815 + k * 0.083 + n * 0.012,
              (m - (6 - k) / 2) * 0.125 + n * 0.016,
              size,
              size,
              size,
              "#fffaf1",
              "apple",
              "apple",
            );
            a.rotation.set(0.41 * n, m * l, 0.29 * Math.sin(m * k));
          }
    } else if (z === -6) {
      const fruit = j === -1 ? "lime" : "pomegranate",
        size = j === -1 ? 1.82 : 1.09;
      for (let k = 0; k < 3; k++)
        for (let l = 0; l < 6 - k; l++)
          for (let m = 0; m < 7 - k; m++) {
            let a = b(
              p,
              j * 0.84 +
                (l - (5 - k) / 2) * 0.124 +
                0.022 * Math.sin(m + l * 2),
              0.815 + k * 0.084 + 0.015 * Math.cos(l + k),
              (m - (6 - k) / 2) * 0.128 + 0.013 * Math.sin(l + m),
              size,
              size,
              size,
              "#ffffff",
              fruit,
              fruit,
            );
            a.rotation.y = m * l + 2 * k;
            a.rotation.x = 0.39 * Math.sin(m * 3 + l);
            a.rotation.z = 0.32 * Math.sin(l * k + m);
          }
    } else
      for (let k = 0; k < 48; k++) {
        let r = j < 0 ? 0.244 : 0.137;
        b(
          p,
          j * 0.84 + (rand() - 0.5) * 0.61,
          0.944 + 0.18 * (1 - Math.abs((k % 6) - 2.5) / 3) + rand() * 0.047,
          (rand() - 0.5) * 0.792,
          r,
          r,
          j < 0 ? r * 1.37 : r,
          pick(
            [
              ["#598136", "#819638"],
              ["#b62012", "#e2411e"],
              ["#f1a128", "#e67f10"],
            ][j + 1],
          ),
          "ball",
        );
      }
  }
}
export function mountain() {
  for (let layer = 0; layer < 3; layer++) {
    let g = new T.PlaneGeometry(1, 1, 360, 32),
      v = g.attributes.position;
    for (let i = 0; i < v.count; i++) {
      let a = v.getX(i) * Math.PI * 2,
        t = v.getY(i) + 0.5,
        r = 480 + layer * 245 + 260 * t + Math.sin(a * 18) * 29 + rand() * 22;
      let h =
        70 +
        layer * 103 +
        Math.sin(a * 7 + layer) * 52 +
        Math.sin(a * 19 + layer) * 23 +
        Math.sin(a * 39) * 10 +
        rand() * 14;
      v.setXYZ(i, Math.sin(a) * r, t * h - 16, Math.cos(a) * r);
    }
    g.computeVertexNormals();
    let m = new T.Mesh(
      g,
      new T.MeshStandardMaterial({
        color: ["#a68770", "#857777", "#76778e"][layer],
        flatShading: true,
        side: T.DoubleSide,
      }),
    );
    scene.add(m);
  }
}
export const sun = new T.DirectionalLight(0xffdfa8, 2.5),
  sky = new T.HemisphereLight(0xfffaff, 0xeed8cb, 1.65);
export function start() {
  scene.background = new T.Color("#86c5eb");
  scene.fog = new T.FogExp2(0xe3d9d1, 0.0018);
  scene.add(sun, sky, sun.target, moving);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -23,
    right: 23,
    top: 23,
    bottom: -23,
    far: 165,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.008;
  sun.shadow.bias = -0.00009;
  mountain();
  b(S, 0, -0.23, -112, 620, 0.4, 396, "#d7ba91");
  b(S, 0, -0.23, 208, 620, 0.4, 204, "#d7ba91");
  for (let i = -24; i < 30; i++)
    b(S, 0, -0.093, 10 * i, 10, 0.2, 10, "#b7a795", "box", "street");
  for (let s of [-1, 1])
    for (let j = -4; j <= 4; j++) {
      let z = j * 7 - 1;
      facade(
        s * 15,
        z,
        6.98,
        pick([7, 7.3, 10.5]),
        8,
        (-s * Math.PI) / 2,
        s === -1 ? (10 - j) % 10 : (j + 6) % 10,
      );
    }
  cart(-9.14, 0, true);
  cart(-9.14, -6);
  for (let i = -6; i < 6; i++) {
    let z = i * 5;
    for (let s of [-1, 1]) {
      b(S, s * 8, -0.039, z, 6, 0.176, 4.979, "#e2d8cc", "box", "paving");
      for (let k = 0; k < 5; k++)
        b(
          S,
          s * 5,
          0.049,
          z + k - 2,
          0.24,
          0.149,
          0.992,
          "#d7d6d2",
          "box",
          "paving",
        );
    }
    b(S, 0, 0.013, z, 0.113, 0.009, 2, "#b3a897", "box", "wall");
  }
  for (let j = -2; j < 2; j++) pole(5.45, j * 24 - 8);
  tree(6, -14);
  tree(-6.21, -30);
}
export function pole(x: number, z: number) {
  block(x, z, 0.23, 0.23, 8);
  b(S, x, 4, z, 0.235, 8, 0.234, "#766150", "tube");
  b(S, x, 7.62, z, 2.29, 0.124, 0.163, iron);
  line(S, [x, 5.7, z], [x - 2, 6.48, z], 0.088, iron);
  b(S, x - 2, 6.49, z, 0.88, 0.136, 0.377, "#ddd3b3", "box", "lamp");
  for (let j = -1; j <= 1; j++) {
    let a = x + j * 0.936;
    for (let k = 0; k < 8; k++)
      line(
        S,
        [a, 7.73 - Math.sin(k * 0.393) * 0.89, z + k * 3],
        [a, 7.73 - Math.sin((k + 1) * 0.393) * 0.89, z + k * 3 + 3],
        0.029,
        iron,
      );
    line(S, [a, 7.72, z], [-11, 6.99, z + j * 2], 0.025, iron);
  }
}
export const locations = [
  ["Mandawi Bazaar", -7, 0],
  ["Taxi stand", -4, -1],
  ["Tea garden", 98, -67],
  ["Home", -142, 5],
  ["Garage", 137, 19],
  ["River bridge", 60, 85],
  ["Mosque", -91, -103],
  ["City centre", 125, -159],
  ["Hill lookout", 0, -282],
  ["Carpet lane", -121, 161],
  ["Riverside", 5, 111],
  ["Orchard", -202, -178],
] as const;
export const points = locations.map(([name, x, z]) => ({ name, x, z }));
export const roads = [-240, -120, 0, 120, 240],
  cross = [-240, -144, -48, 48, 144, 240];
export function ground(x: number, z: number) {
  return Math.max(0, -z - 247) * 0.34;
}
let water: T.Mesh, flag: T.Mesh;
export function animateWorld(t: number) {
  water.position.y = -0.42 + Math.sin(t) * 0.036;
  let h = water.geometry.attributes.position;
  for (let j = 0; j < h.count; j++)
    h.setZ(
      j,
      0.061 * Math.sin(h.getX(j) * 1.8 + t + h.getY(j)) +
        0.039 * Math.cos(h.getY(j) * 3 + t),
    );
  h.needsUpdate = true;
  water.geometry.computeVertexNormals();
  let v = flag.geometry.attributes.position;
  for (let j = 0; j < v.count; j++)
    v.setZ(j, Math.sin(v.getX(j) * 4 - t * 3) * 0.113 * (v.getX(j) + 1.5));
  v.needsUpdate = true;
}
function house() {
  const p = group(S, -142, 0, 5);
  function wall(x: number, z: number, w: number, d: number, h = 3.3) {
    b(p, x, h / 2, z, w, h, d, "#f4d4a8", "box", "wall");
    block(x - 142, z + 5, w, d, h);
  }
  wall(0, -6, 15, 0.3);
  wall(-7.5, 0, 0.3, 12);
  wall(0, 6, 15, 0.3);
  wall(7.5, -4, 0.3, 4);
  wall(7.5, 4, 0.3, 4);
  wall(-2, -4, 0.2, 4);
  wall(-2, 4, 0.2, 4);
  b(p, 0, 3.41, 0, 16, 0.22, 13, "#957356");
  for (let j = -6; j <= 6; j += 2) b(p, j, 3.21, 0, 0.17, 0.21, 12, wood);
  b(p, 0, 0.019, 0, 15, 0.065, 12, "#f6dbb0", "box", "wood");
  for (let j = -2; j <= 2; j++) {
    rug(p, j * 1.41, 1.65, -5.8);
  }
  for (let k = 0; k < 2; k++) {
    let g = group(p, 2, 0.072, 0);
    g.rotation.x = -1.571;
    g.scale.setScalar(4 - k * 0.2);
    rug(g, 0, 0, 0);
  }
  for (let j = -1; j <= 1; j++) {
    b(p, j * 1.25 + 2, 0.276, 3.5, 1.19, 0.366, 0.831, "#a2322b");
    b(p, j * 1.25 + 2, 0.58, 3.796, 1.19, 0.546, 0.221, "#7f2d27");
  }
  table(p, 2, 1.7);
  b(p, -4.7, 0.36, -3.51, 2, 0.63, 3.51, wood);
  b(p, -4.7, 0.721, -3.51, 2, 0.23, 3.51, "#ebdac2");
  b(p, -4.7, 0.896, -4.847, 1.47, 0.25, 0.657, "#eee5da", "ball");
  for (let j = 0; j < 4; j++) {
    b(p, -6.71, 0.54, 1.77 + j, 1.16, 1.06, 0.97, wood, "box", "wood");
    b(p, -6.71, 1.095, 1.77 + j, 1.34, 0.08, 1, "#dfceb2");
  }
  for (let s of [-1, 1]) {
    wall(10, 12 * s, 24, 0.32, 2.5);
    wall(14, s * 7, 0.31, 10, 2.5);
    b(p, 13.87, 1.21, s * 3, 0.32, 2.42, 2.12, blue);
  }
  tree(-132, 14);
  tree(-132, -3);
}
function table(p: T.Object3D, x: number, z: number) {
  b(p, x, 0.29, z, 0.29, 0.58, 0.29, dark, "tube");
  b(p, x, 0.591, z, 1.25, 0.081, 1.25, wood, "tube");
  b(p, x, 0.78, z, 0.313, 0.34, 0.313, "#b3beb8", "ball");
  b(p, x, 0.97, z, 0.123, 0.09, 0.123, iron, "tube");
  line(p, [x, 0.751, z], [x + 0.272, 0.939, z], 0.063, "#ced1c2");
  for (let s of [-1, 1])
    b(
      p,
      x - 0.296,
      0.713,
      z + 0.243 * s,
      0.112,
      0.162,
      0.112,
      "#abb065",
      "tube",
    );
}
function special() {
  house();
  let park = group(S, 98, 0, -67);
  b(park, -28, 0.021, -27, 92, 0.089, 73, "#98974b");
  for (let j = 0; j < 45; j++) tree(18 + rand() * 62, -128 + rand() * 69);
  for (let j = -2; j <= 2; j++) {
    table(park, j * 3, 0);
    b(park, j * 3, 0.33, 1, 2, 0.46, 0.58, wood);
  }
  b(park, 0, 3, -3, 18, 0.29, 10, blue);
  for (let s of [-1, 1])
    for (let j of [-7, 1]) b(park, s * 8, 1.5, j, 0.174, 3, 0.174, wood);
  sign(park, 0, 2.95, 2.21, 4, 2);
  let garage = group(S, 137, 0, 19);
  b(garage, 0, 4.6, 0, 16, 0.55, 19, "#f6ead2");
  b(garage, 0, 4.81, 0, 16.1, 0.22, 19.1, "#bb3e2b");
  for (let s of [-1, 1]) {
    b(garage, 0, 2.2, s * 5, 0.638, 4.4, 0.675, iron);
    b(garage, 0, 0.962, s * 5, 1.28, 1.93, 1.45, "#d84627");
    b(garage, -0.668, 1.37, s * 5, 0.096, 0.61, 1.038, glass);
    block(137, 19 + s * 5, 1.43, 1.52);
    for (let j = 0; j < 5; j++)
      b(garage, 8, 0.117 + j * 0.235, s * 4, 0.88, 0.23, 0.88, iron, "tube");
  }
  let m = group(S, -91, 0, -103);
  b(m, 26, 0.01, 7, 91, 0.13, 76, "#ecdabc");
  b(m, 0, 5, -13, 30, 10, 17, "#eed5a6", "box", "wall");
  block(-91, -116, 30, 17, 16);
  b(m, 0, 10, -13, 14, 14, 14, "#2e999c", "ball");
  for (let j = -3; j <= 3; j++) {
    b(m, j * 3.8, 3.33, -4.31, 3.3, 6.6, 0.53, blue);
    b(m, j * 3.8, 2.45, -4, 2.61, 4.89, 0.2, dark);
    b(m, j * 3.8, 4.89, -4, 2.61, 2.61, 0.21, dark, "ball");
    for (let k = 0; k < 6; k++)
      b(
        m,
        j * 3.8 - 1.54 + k * 0.61,
        7.54,
        -4.37,
        0.39,
        0.39,
        0.13,
        k % 2 ? blue : "#b49248",
      ).rotation.z = 0.785;
  }
  for (let s of [-1, 1]) {
    b(m, 16 * s, 10, -5, 2.32, 20, 2.32, "#e4c59d", "coat");
    for (let j of [4, 8, 14, 18])
      b(m, 16 * s, j, -5, 2.68, 0.51, 2.68, blue, "tube");
    b(m, 16 * s, 20, -5, 2.43, 3.68, 2.43, blue, "ball");
    tree(-91 + 16 * s, -90);
  }
  b(S, 131, 9, -161, 0.14, 18, 0.14, iron, "tube");
  flag = new T.Mesh(new T.PlaneGeometry(3, 2, 24, 2), mats.flag);
  flag.position.set(132.5, 16.93, -161);
  scene.add(flag);
}
export function expand() {
  geo.slope = new T.BoxGeometry();
  let v = geo.slope.attributes.position;
  for (let i = 0; i < v.count; i++)
    v.setY(i, v.getY(i) - v.getZ(i) * 0.34 * 56);
  b(S, 0, 9.02, -275, 610, 1, 56, "#cea57e", "slope", "rock");
  for (let x of roads) {
    b(S, x, 9.06, -275, 10, 1, 56, "#968777", "slope");
    for (let i = -29; i <= 29; i++) {
      let z = i * 10;
      if (!x || z < -245) continue;
      b(S, x, -0.093, z, 10, 0.2, 10, "#b7a795", "box", "street");
      if (cross.every((k) => Math.abs(k - z) > 6))
        b(S, x, 0.013, z, 0.119, 0.01, 3, "#ddd4bd");
    }
    for (let z = -224; z < 236; z += 24) {
      if (
        cross.some((k) => Math.abs(k - z) < 6) ||
        Math.abs(z - 96) < 15 ||
        (!x && Math.abs(z) < 40)
      )
        continue;
      pole(x + 5.52, z);
      if (rand() > 0.51 && cross.every((k) => Math.abs(k - z) > 6))
        tree(x - 7, z);
    }
  }
  for (let z of cross)
    for (let i = -29; i <= 29; i++) {
      let x = i * 10;
      b(S, x, -0.086, z, 10, 0.2, 10, "#b8a99d", "box", "street");
      if (x % 120 !== 0) b(S, x, 0.022, z, 3, 0.008, 0.13, "#e5d7be");
    }
  for (let x = -294; x <= 294; x += 12) {
    let p = group(S, x, ground(x, -296), -296);
    b(p, 0, 4, 0, 12, 9 + rand() * 5, 9, pick(earth), "box", "wall");
    for (let s of [-1, 1]) {
      b(S, s * 302, 4, x, 9, 13, 12, pick(earth), "box", "wall");
      b(S, x, 4, 302, 12, 12, 9, pick(earth), "box", "wall");
    }
  }
  for (let j = 0; j < 1800; j++) {
    let angle = rand() * Math.PI * 2,
      r = 315 + rand() * 223,
      h = 6 + rand() * 28 + (r - 315) * 0.125;
    b(
      S,
      Math.sin(angle) * r,
      h / 2,
      Math.cos(angle) * r,
      9 + rand() * 15,
      h,
      17,
      pick(earth),
    );
  }
  for (let x of roads)
    for (let s of [-1, 1])
      for (let z of [-192, -96, 0, 192]) {
        let X = x + 60 * s;
        if (Math.abs(X) === 60 && z === -96) continue;
        let market = !x && !z;
        for (let j = -2; j <= 2; j++) {
          if (
            market ||
            (x === -120 && s === -1 && !z && Math.abs(j) <= 1) ||
            (x === 120 && s === 1 && !z && j >= 0)
          )
            continue;
          let shop = x === 0 || z === -192 || (x === -120 && z === 192);
          facade(
            x + s * 18,
            z + 15 * j,
            13.1 + rand() * 1.81,
            shop
              ? z === -192
                ? 13.5 + Math.floor(rand() * 3) * 3.1
                : 7.4
              : 4.13 + Math.floor(rand() * 2) * 3.1,
            15,
            -s * 1.571,
            shop ? Math.floor(rand() * 10) : -1,
          );
        }
        if (Math.abs(X) > 260) continue;
        for (let n = 0; n < 3; n++) {
          let xx = x + s * (33 + 10 * n);
          for (let j of [-26, -7, 16, 31]) {
            if (rand() < 0.16) {
              tree(xx, z + j);
              continue;
            }
            let h = 4 + rand() * 5;
            b(S, xx, h / 2, z + j, 9, h, 12, pick(earth), "box", "wall");
            block(xx, z + j, 9, 12, h);
            b(S, xx, h, z + j, 9.45, 0.24, 12.45, "#cdab89");
            b(
              S,
              xx,
              1.43,
              z + j + 6.07,
              2.78,
              2.86,
              0.19,
              pick([blue, wood, "#386249"]),
            );
            for (let u of [-1, 1])
              b(S, xx + u * 2.91, 2, z + j + 6.07, 1.64, 1.53, 0.23, glass);
          }
        }
      }
  for (let x = -288; x <= 288; x += 24) {
    for (let s of [-1, 1]) {
      if (rand() > 0.4 && x % 120) tree(x, 96 + s * 16);
      if (x % 120 && Math.abs(x - 60) > 16) {
        b(S, x, 3, 96 + s * 33, 19, 6, 10, pick(earth), "box", "wall");
        block(x, 96 + s * 33, 19, 10);
      }
    }
  }
  water = new T.Mesh(
    new T.PlaneGeometry(600, 20, 300, 20),
    new T.MeshStandardMaterial({
      color: 0x538e95,
      roughness: 0.22,
      metalness: 0.05,
    }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.z = 96;
  scene.add(water);
  for (let s of [-1, 1]) {
    b(S, 0, -0.58, 96 + s * 10, 600, 1.3, 0.64, "#bea989");
    for (let j = -29; j <= 29; j++)
      b(S, j * 10, -0.028, 96 + s * 16, 10, 0.138, 10, "#d8c9ad");
  }
  let last = -300;
  for (let x of [...roads, 60, 305].sort((a, b) => a - b)) {
    let w = x === 60 ? 2.3 : 5;
    block((last + x - w) / 2, 96, x - w - last, 19, 0.52);
    last = x + w;
    if (x === 60) b(S, x, 0.011, 96, 4.6, 0.19, 22, wood, "box", "wood");
    for (let s of [-1, 1]) {
      b(S, x + w * s, 0.87, 96, 0.143, 0.126, 21, iron);
      for (let j = -10; j <= 10; j++)
        b(S, x + w * s, 0.416, 96 + j, 0.089, 0.91, 0.089, iron);
    }
  }
  for (let j = 0; j < 3; j++) {
    let z = -13 - j * 7;
    for (let k = 0; k < 10; k++)
      b(
        S,
        -10.66 + k * 0.63,
        4.94 + Math.pow(k - 4.5, 2) * 0.026,
        z + (j % 2) * 0.3,
        0.678,
        0.044,
        3.2,
        k % 2 ? "#daa84c" : palette[j],
        "box",
      ).rotation.z = (k - 4.5) * 0.081;
  }
  for (let x of [-10, -7, 7, 10]) for (let z of [-38, -35, 35, 38]) cart(x, z);
  special();
}
const horizon = new T.ShaderMaterial({
  side: T.BackSide,
  depthWrite: false,
  uniforms: {
    topColor: { value: new T.Color() },
    low: { value: new T.Color() },
    sunDir: { value: new T.Vector3() },
    daylight: { value: 1 },
  },
  vertexShader: `
varying vec3 dir;
void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`,
  fragmentShader: `
varying vec3 dir;
uniform vec3 topColor,low,sunDir;
uniform float daylight;
void main(){
vec3 d=normalize(dir);
float spot=max(0.,dot(d,sunDir));
vec3 c=mix(low,topColor,smoothstep(-.05,.57,d.y));
c+=daylight*vec3(1.,.67,.32)*(.37*pow(spot,16.)+.72*pow(spot,280.)+4.*smoothstep(.9994,.9997,spot));
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
});
export function skyColors(p: T.Vector3, day: number, alt: number) {
  horizon.uniforms.topColor.value.copy(scene.background).multiplyScalar(0.76);
  horizon.uniforms.low.value.copy(scene.fog!.color);
  horizon.uniforms.daylight.value = day;
  horizon.uniforms.sunDir.value.copy(sun.position).sub(p).normalize();
}
function bicycle(x: number, z: number, a: number) {
  let g = group(S, x, 0.08, z, a);
  g.rotation.x = 0.105;
  for (let s of [-1, 1]) {
    b(g, s * 0.565, 0.34, 0, 0.69, 0.69, 0.32, "#272520", "ring");
    for (let i = 0; i < 9; i++)
      b(g, s * 0.565, 0.34, 0, 0.009, 0.61, 0.01, "#b3a88e").rotation.z =
        i * 0.349;
  }
  for (let [x1, y1, x2, y2] of [
    [-0.56, 0.34, -0.16, 0.85],
    [-0.56, 0.34, 0.04, 0.31],
    [0.04, 0.31, -0.21, 0.96],
    [-0.16, 0.85, 0.35, 0.84],
    [0.04, 0.31, 0.35, 0.84],
    [0.565, 0.34, 0.289, 1.05],
  ])
    line(g, [x1, y1, 0], [x2, y2, 0], 0.037, "#276468");
  b(g, -0.208, 0.97, 0, 0.244, 0.079, 0.172, iron, "ball");
  b(g, 0.29, 1.05, 0, 0.036, 0.036, 0.465, iron);
}
function finishMarket() {
  bicycle(-9.86, -10, 1.47);
  bicycle(8.22, 3, 1.91);
  for (let i of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      let x = i * 9.45,
        z = 9 + j * 0.616;
      b(S, x, 0.36, z, 0.592, 0.737, 0.595, "#dcc598", "coat");
      b(
        S,
        x,
        0.73,
        z,
        0.445,
        0.167,
        0.446,
        pick(["#d27224", "#bb3822", "#d49437", "#ffdf90"]),
        "ball",
      );
    }
    for (let j = 0; j < 8; j++) {
      let z = -19 + j * 0.55;
      b(S, i * 9.58, 1.06, z, 0.087, 2.05, 0.51, palette[j]);
      b(S, i * 9.57, 0.43, z, 0.128, 0.094, 0.512, "#eab76e");
    }
  }
  for (let j = 0; j < 3; j++) {
    let z = -13 - j * 7 + (j % 2) * 0.3;
    for (let u of [-1, 1]) {
      line(
        S,
        [-11, 5.52, z + u * 1.61],
        [-4.66, 5.52, z + u * 1.61],
        0.037,
        dark,
      );
      line(
        S,
        [-4.66, 5.52, z + u * 1.61],
        [5.46, 6.69, z + u * 1.61],
        0.021,
        dark,
      );
    }
  }
  let p = group(S, -9.21, 0, -4.34);
  b(p, 0, 0.42, 0, 0.79, 0.83, 0.76, "#edc599", "box", "wood");
  b(p, 0, 0.925, 0, 0.386, 0.194, 0.389, blue);
  b(p, 0, 1.063, 0, 0.591, 0.109, 0.591, "#bcb6a1", "tube");
  for (let j = 0; j < 3; j++)
    b(
      p,
      0,
      1.12,
      j * 0.13 - 0.13,
      1.08,
      1.08,
      1.08,
      "#f4ddd0",
      "pomegranate",
      "pomegranate",
    );
  for (let x of [-9.49, -8.85])
    for (let j = 0; j < 7; j++)
      b(
        carts[0].root,
        -0.98,
        0.85 + j * 0.044,
        x + 9.14,
        1,
        1,
        0.93,
        "#d89743",
        "naan",
      ).rotation.y = 0;
  for (let j = 0; j < 155; j++) {
    let x = (rand() > 0.5 ? 1 : -1) * (5.36 + rand() * 4.92);
    b(
      S,
      x,
      0.055,
      rand() * 62 - 31,
      0.061 + rand() * 0.17,
      0.012,
      0.107,
      pick(["#867258", "#9e7c54", "#d8ad6e"]),
      "leaf",
    );
  }
}
export function polish() {
  scene.add(new T.Mesh(new T.SphereGeometry(2080, 48, 24), horizon));
  mats.wall.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      "vec3 texel = texture2D(map,vMapUv).rgb; diffuseColor.rgb *= mix(vec3(0.51),texel,0.52);",
    );
  };
  mats.street.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      "diffuseColor.rgb *= vec3(0.095,0.109,0.122)+texture2D(map,vMapUv).rgb*0.84;",
    );
  };
  finishMarket();
  streetWear();
  crossing();
  for (let x = -275; x <= 275; x += 10) {
    if (roads.some((q) => Math.abs(x - q) < 10)) continue;
    for (let z of [-259, -273, -286]) {
      if (rand() < 0.24) continue;
      let y = ground(x, z),
        h = 4 + rand() * 3.2;
      b(S, x, y + h / 2 - 1, z, 8.9, h + 2, 9, pick(earth), "box", "wall");
      block(x, z, 9, 9, y + h);
      b(S, x, y + h, z, 9.32, 0.187, 9.52, "#ccb393");
      for (let j = -1; j <= 1; j++)
        b(S, x + j * 2.48, y + h - 1.68, z + 4.51, 1.19, 1.53, 0.22, glass);
    }
  }
  for (let x of [-120, 0, 120])
    for (let z of [-192, 192]) {
      for (let s of [-1, 1]) {
        let g = group(S, x + 10.16 * s, 0, z, (-s * Math.PI) / 2);
        for (let j = -4; j <= 4; j++)
          for (let i = 0; i < 3; i++) {
            b(g, j * 1.52, 5.47 + i * 2.97, 0.09, 1.435, 2.72, 0.11, "#326273");
            b(
              g,
              j * 1.52,
              6.22 + i * 2.97,
              0.152,
              1.435,
              0.076,
              0.05,
              "#bca883",
            );
          }
      }
    }
  for (let x = -288; x <= 288; x += 24)
    for (let s of [-1, 1]) {
      if (x % 120 && Math.abs(x - 60) > 16) {
        let z = 96 + s * 33;
        b(S, x, 6, z, 19.34, 0.213, 10.27, "#c8ac82");
        for (let j = -3; j <= 3; j++) {
          b(S, x + j * 2.47, 4, z - s * 5.03, 1.64, 1.89, 0.22, glass);
          b(S, x + j * 2.47, 4, z - s * 5.16, 0.066, 1.89, 0.065, "#cfbb9e");
        }
        b(S, x, 1.51, z - s * 5.13, 2.7, 3, 0.23, blue);
      }
    }
  for (let j = 0; j < 340; j++) {
    let x = rand() * 588 - 294,
      z = 96 + pick([-1, 1]) * (8.78 + rand());
    if (roads.every((q) => Math.abs(x - q) > 6) && Math.abs(x - 60) > 3)
      b(S, x, -0.43, z, 0.71, 0.491, 0.91, pick(earth), "leaf");
  }
  for (let x of [-115, -67]) for (let j = 0; j < 3; j++) tree(x, -72 - j * 9);
  for (let x of [-103, -79])
    for (let z of [-81, -94]) {
      b(S, x, 0.39, z, 3, 0.46, 0.68, wood);
      b(S, x, 0.82, z + 0.35, 3, 0.65, 0.11, wood);
    }
}
function bakery(p: T.Object3D, w: number, h: number, d: number, col: string) {
  b(p, 0, (h + 3.22) / 2, 0, w, h - 3.22, d, col, "box", "wall");
  for (let u of [-1, 1]) {
    b(p, u * 3.34, 1.61, 0, 0.28, 3.22, 8, col, "box", "wall");
    block(-15, -1 + u * 3.34, 8, 0.28, h);
    b(p, u * 2.45, 1.54, 4, 1.83, 3.08, 0.15, dark);
    block(-11, -1 + u * 2.45, 0.45, 1.83, h);
    for (let j = 0; j < 3; j++) {
      b(p, u * 2.45, 0.73 + j * 0.63, -1.21, 1.31, 0.116, 3.83, wood);
      for (let k = 0; k < 5; k++)
        b(
          p,
          u * 2.45,
          0.844 + j * 0.63,
          -2.52 + k * 0.61,
          1,
          1,
          1,
          "#df9a47",
          "naan",
        ).rotation.y = 1.57;
    }
    block(-16.21, -1 + u * 2.45, 3.83, 1.31, 2.1);
  }
  block(-19, -1, 0.28, 6.92, h);
  b(p, 0, 1.61, -3.91, w, 3.22, 0.22, col, "box", "wall");
  b(p, 0, 0.03, 0, w, 0.062, d, "#d1b58b");
  b(p, 0, 0.64, -2.8, 2.57, 1.32, 1.92, "#de9c67", "coat");
  b(p, 0, 1.32, -2.8, 1.21, 0.061, 1.21, "#552818", "tube");
  block(-17.8, -1, 2, 2.63, 1.37);
  b(p, 0, 3.11, 0, 1.76, 0.097, 0.186, "#ffe3a7", "box", "lamp");
  let lamp = new T.PointLight(0xffd592, 10, 6, 1.6);
  lamp.position.set(-14.91, 2.7, -1);
  scene.add(lamp);
  let signRoot = group(S, -7.88, 0, -4.36);
  line(S, [-11, 4.5, -4.36], [-6.4, 4.5, -4.36], 0.085, iron);
  for (let x of [-9.7, -7.2])
    line(S, [x, 4.5, -4.36], [x, 4, -4.36], 0.05, iron);
  b(signRoot, 0, 3.77, 0, 2.89, 1.13, 0.165, wood);
  sign(signRoot, 0, 3.77, 0.094, 2.81, 0);
}
function crossing() {
  for (let z of [-41, 41]) {
    for (let j = -5; j <= 5; j++)
      b(S, j * 0.839, 0.02, z, 0.39, 0.014, 2.39, "#d2c8ad");
    for (let u of [-1, 1]) {
      b(S, u * 5.4, 1.7, z, 0.13, 3.4, 0.13, iron, "tube");
      b(S, u * 5.4, 3, z, 0.79, 0.79, 0.09, blue);
      b(S, u * 5.4, 3, z, 0.476, 0.476, 0.096, "#efdfa9").rotation.z = 0.785;
    }
  }
}
