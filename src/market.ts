import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  scene,
  geo,
  mats,
  part as b,
  line,
  group,
  staticRoot as S,
} from "./core";
let tree: T.Object3D, crate: T.Object3D;
export async function marketAssets() {
  let gltf = new GLTFLoader();
  let [forest, fruit, lime, pomegranate, box] = await Promise.all(
    [
      "models/tree.glb",
      "models/apple.glb",
      "models/lime.glb",
      "models/pomegranate.glb",
      "wooden_crate_01/wooden_crate_01.gltf",
    ].map((s) => gltf.loadAsync("./" + s)),
  );
  tree = forest.scene;
  crate = box.scene;
  for (let o of [tree, crate])
    o.traverse((m) => {
      if (m instanceof T.Mesh) {
        m.castShadow = m.receiveShadow = true;
      }
    });
  for (let [k, f] of Object.entries({ apple: fruit, lime, pomegranate }))
    f.scene.traverse((m) => {
      if (m instanceof T.Mesh) {
        geo[k] = m.geometry;
        mats[k] = m.material;
      }
    });
  mats.canopy = mats.cloth.clone();
  mats.canopy.side = T.DoubleSide;
  mats.shutter = new T.MeshStandardMaterial({
    roughness: 0.53,
    metalness: 0.51,
  });
  mats.windows = new T.MeshStandardMaterial({
    metalness: 0.67,
    roughness: 0.21,
    envMapIntensity: 1.3,
  });
  for (let i = 0; i < 3; i++) {
    let g = new T.PlaneGeometry(1, 1, 60, 30),
      p = g.attributes.position;
    for (let j = 0; j < p.count; j++) {
      let x = p.getX(j),
        z = 0.5 - p.getY(j),
        sag = 1 - 4 * x * x;
      p.setXYZ(
        j,
        x,
        -0.54 * z -
          (0.16 + i * 0.083) * sag * z -
          0.17 * Math.sin(z * Math.PI) +
          0.026 * Math.sin(x * 36 + z * 3) * z +
          0.042 * Math.sin(x * 74) * z * z,
        z + 0.019 * Math.sin(x * 15) * z,
      );
    }
    g.computeVertexNormals();
    geo["tarp" + i] = g;
  }
  for (let [x, z] of [
    [-9, -7.94],
    [-9.8, -8.21],
    [9.24, 1.73],
    [9.27, -4],
    [8.9, 5.41],
    [-9, 3.65],
    [-9.46, 3.81],
    [-9, -12.29],
  ]) {
    for (let i = 0; i < 2 + (Math.abs(Math.round(z)) % 3); i++) {
      let m = crate.clone();
      m.position.set(x, 0.062 + i * 0.34, z);
      m.rotation.y = 1.52 + Math.sin(i * z) * 0.094;
      scene.add(m);
    }
  }
}
export function streetTree(x: number, z: number) {
  const o = tree.clone();
  o.position.set(x, -0.086, z);
  o.scale.setScalar(1.59);
  o.rotation.y = z;
  scene.add(o);
}
export function stall(p: T.Object3D, z: number, shop: number) {
  let f = 4,
    iron = "#6f6963",
    side = shop % 2 ? 1 : -1;
  let front = group(p, 0, 0, f);
  let cloth = [
    "#ddc299",
    "#ad5146",
    "#e9dfc3",
    "#928062",
    "#a04b37",
    "#ede0c9",
    "#667778",
  ][shop % 7];
  let length = shop === 0 || z === 6 ? 2.04 : 2.79 + (shop % 4) * 0.34;
  b(
    front,
    0,
    3.121,
    0.29,
    6.82,
    1,
    length,
    cloth,
    "tarp" + (shop % 3),
    "canopy",
  );
  for (let u of [-1, 1]) {
    let x = u * 3.31;
    line(front, [x, 2.58, length + 0.28], [x, 3.14, 0.26], 0.04, iron);
    line(
      front,
      [x, 2.58, length + 0.28],
      [x * 0.87, 0.044, length - 0.42],
      0.046,
      "#ba8f59",
    );
    line(front, [x, 2.58, length + 0.28], [x, 4.26, 0.18], 0.014, "#5c5442");
    b(front, x, 1.41, 0.49, 0.175, 2.83, 0.062, iron, "box", "shutter");
    for (let j = 0; j < 3; j++)
      b(front, x, 1.2 + j * 0.182, 0.54, 0.186, 0.053, 0.043, "#423933");
    if (shop !== 0) {
      let X = u * 2.54;
      for (let j = 0; j < (u === side ? 39 : 12); j++)
        b(
          front,
          X,
          3.078 - j * 0.071,
          0.669,
          1.38,
          0.081,
          0.066,
          j % 2 ? "#687476" : "#7a8481",
          "box",
          "shutter",
        ).rotation.x = 0.26;
    }
  }
  for (let j = 0; j < 4; j++) {
    let y = 4.11 + j * 0.099;
    for (let k = 0; k < 16; k++) {
      let t = k / 16;
      line(
        front,
        [-3.55 + t * 7.1, y - 0.51 * Math.sin(Math.PI * t), 0.57],
        [
          -3.55 + (t + 0.0625) * 7.1,
          y - 0.51 * Math.sin(Math.PI * (t + 0.0625)),
          0.57,
        ],
        0.014,
        "#261e15",
      );
    }
  }
  let ac = group(front, side * 2.23, 6.03, 0.48);
  b(ac, 0, 0, 0, 1.024, 0.702, 0.44, "#dbd6bd", "box", "wall");
  b(ac, -0.14, 0, 0.232, 0.54, 0.067, 0.54, "#393933", "tube").rotation.x =
    1.571;
  for (let j = 0; j < 21; j++)
    b(ac, -0.145, (j - 10) * 0.027, 0.27, 0.58, 0.009, 0.021, "#ddd8c1");
  for (let j = 0; j < 4; j++)
    b(ac, 0.282, 0.154 - j * 0.053, 0.231, 0.19, 0.026, 0.02, "#776f62");
  line(
    front,
    [side * 3.11, 0.18, 0.73],
    [side * 3.11, 5.62, 0.73],
    0.077,
    iron,
  );
  b(
    front,
    -side * 3.05,
    1.77,
    0.64,
    0.284,
    0.482,
    0.183,
    "#637374",
    "box",
    "shutter",
  );
  b(front, -side * 3.05, 1.861, 0.746, 0.175, 0.153, 0.048, "#292c2b");
  if (shop === 2) {
    for (let i = 0; i < 2; i++) {
      let x = i * 1.29 - 1.17;
      b(front, x, 0.428, 1.6, 0.128, 0.856, 0.128, iron, "tube");
      b(front, x, 0.86, 1.6, 1.1, 0.084, 1.1, "#9b6944", "tube", "wood");
      for (let j = -1; j <= 1; j++)
        b(
          front,
          x + j * 0.23,
          1,
          1.58,
          0.11,
          0.187,
          0.11,
          "#b1a56d",
          "coat",
          "glass",
        );
      b(front, x, 0.532, 2.43, 0.43, 0.075, 0.43, "#986c46", "tube");
      for (let a = 0; a < 4; a++)
        line(
          front,
          [
            x + 0.16 * Math.cos(1.57 * a),
            0.51,
            2.43 + 0.16 * Math.sin(1.57 * a),
          ],
          [
            x + 0.21 * Math.cos(1.57 * a),
            0.05,
            2.43 + 0.21 * Math.sin(1.57 * a),
          ],
          0.043,
          iron,
        );
    }
  }
}
export function streetWear() {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 2048;
  const c = canvas.getContext("2d")!;
  let seed = 77;
  function next() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (let s of [-1, 1]) {
    for (let i of [0, 1]) {
      const t = 384 + s * (94 + i * 135);
      for (let j = 0; j < 96; j++) {
        c.fillStyle = "rgba(31,24,17,.019)";
        c.fillRect(
          t + next() * 21,
          next() * 2010,
          next() * 6 + 2,
          80 + next() * 575,
        );
      }
    }
    let end = s < 0 ? 0 : 768;
    let g = c.createLinearGradient(end, 0, end - s * 119, 0);
    g.addColorStop(0, "rgba(200,166,119,.68)");
    g.addColorStop(0.39, "rgba(170,147,104,.18)");
    g.addColorStop(1, "rgba(168,144,103,0)");
    c.fillStyle = g;
    c.fillRect(end, 0, -119 * s, 2048);
  }
  for (let j = 0; j < 64; j++) {
    let x = next() * 768,
      y = next() * 2048;
    c.beginPath();
    c.moveTo(x, y);
    let d = next() - 0.5;
    for (let i = 0; i < 13; i++) {
      x += d * 16 + next() * 14 - 7;
      y += next() * 11 - 3;
      c.lineTo(x, y);
    }
    c.strokeStyle = "rgba(39,25,16,.49)";
    c.lineWidth = 0.65 + next() * 1.8;
    c.stroke();
  }
  for (let i = 0; i < 8400; i++) {
    c.fillStyle = i % 2 ? "rgba(35,28,24,.34)" : "rgba(214,197,162,.34)";
    c.fillRect(next() * 768, next() * 2048, next() * 3, 1.6);
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const m = new T.Mesh(
    new T.PlaneGeometry(9.8, 60),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.013;
  scene.add(m);
  for (let x of [-4.58, 4.58])
    for (let z of [-20, -8, 8, 24]) {
      b(S, x, 0.021, z, 0.46, 0.019, 0.78, "#383430");
      for (let j = -6; j <= 6; j++)
        b(
          S,
          x,
          0.034,
          z + j * 0.058,
          0.43,
          0.018,
          0.022,
          "#69665d",
          "box",
          "shutter",
        );
    }
}
