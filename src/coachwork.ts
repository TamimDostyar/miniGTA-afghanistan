import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { group } from "./core";
type P = [number, number, number];
const cache = new Map<boolean, Record<string, T.BufferGeometry>>();
const colors: Record<string, string> = {
  trim: "#17191c",
  rubber: "#191b1e",
  rim: "#bec3c9",
  door: "#e8e8e4",
  paint: "#e8b619",
  glass: "#526876",
  lamp: "#f2f3e8",
  stop: "#aa1117",
  amber: "#ff8415",
  interior: "#383438",
  plate: "#dfded2",
};
function geometry(bus: boolean) {
  if (cache.has(bus)) return cache.get(bus)!;
  const layers: Record<string, T.BufferGeometry[]> = {};
  function add(key: string, g: T.BufferGeometry) {
    if (g.index) g = g.toNonIndexed();
    (layers[key] ??= []).push(g);
  }
  function rounded(
    mat: string,
    w: number,
    h: number,
    d: number,
    r: number,
    x: number,
    y: number,
    z: number,
    rx = 0,
    rz = 0,
  ) {
    add(
      mat,
      new RoundedBoxGeometry(w, h, d, 2, r)
        .rotateX(rx)
        .rotateZ(rz)
        .translate(x, y, z),
    );
  }
  function panel(
    mat: string,
    n: number,
    m: number,
    fn: (u: number, v: number) => P,
  ) {
    let g = new T.PlaneGeometry(1, 1, n, m),
      v = g.attributes.position;
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++)
        v.setXYZ(j * (n + 1) + i, ...fn(i / n, j / m));
    g.computeVertexNormals();
    add(mat, g);
  }
  function seam(mat: string, r: number, pts: P[]) {
    add(
      mat,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))),
        Math.max(6, pts.length * 2),
        r,
        6,
      ),
    );
  }
  const height = bus ? 2.135 : 1.446;
  function side(z: number) {
    return 0.868 - 0.157 * Math.pow(z / 2.19, 14);
  }
  function shoulder(z: number) {
    return 0.864 + 0.038 * z - 0.141 * Math.pow(z / 2.3, 8);
  }
  function arch(z: number) {
    let f = Math.abs(Math.abs(z) - 1.32);
    return f > 0.371 ? 0.196 : 0.321 + Math.sqrt(Math.max(0, 0.139 - f * f));
  }
  function skin(z: number, y: number) {
    return (
      side(z) +
      0.031 * Math.sin((y - 0.22) * 4.73) -
      0.015 * Math.exp(-((y - 0.505) ** 2) * 2750)
    );
  }
  const front = bus ? -1.86 : -1.106,
    back = bus ? 1.94 : 1.268;
  function cab(h: number) {
    return [
      front + (bus ? 0.147 : 0.726) * h - 0.09 * Math.sin(h * Math.PI),
      back - (bus ? 0.061 : 0.532) * h + 0.074 * Math.sin(h * Math.PI),
    ];
  }
  function belt(h: number, z: number) {
    return 0.849 - 0.138 * h + 0.029 * Math.sin(h * Math.PI) - 0.025 * z * z;
  }
  function point(s: number, h: number, z: number): P {
    return [s * belt(h, z), shoulder(z) * (1 - h) + (height - 0.035) * h, z];
  }
  for (let s of [-1, 1]) {
    panel("paint", 108, 14, (u, t) => {
      let z = -2.172 + u * 4.344,
        y = arch(z) * (1 - t) + shoulder(z) * t;
      return [s * skin(z, y), y, z];
    });
    const start = bus ? -1.64 : -0.895,
      end = bus ? 1.6 : 1.03;
    for (let [l, r] of [
      [start, 0.082],
      [0.094, end],
    ]) {
      panel("door", 32, 15, (u, t) => {
        let z = l + (r - l) * u,
          y = (arch(z) + 0.022) * (1 - t) + shoulder(z) * t;
        return [s * (skin(z, y) + 0.006), y, z];
      });
      let z = r - 0.146;
      rounded(
        "trim",
        0.041,
        0.052,
        0.177,
        0.022,
        s * (skin(z, 0.734) + 0.02),
        0.72 + 0.032 * z,
        z,
      );
    }
    for (let z of [start, 0.087, end])
      seam(
        "trim",
        0.005,
        Array.from({ length: 8 }, (_, j) => {
          let y = arch(z) + ((shoulder(z) - arch(z)) * j) / 7;
          return [s * (skin(z, y) + 0.01), y, z];
        }),
      );
    seam(
      "trim",
      0.016,
      Array.from({ length: 15 }, (_, j) => {
        let z = -0.96 + j * 0.137;
        return [s * (skin(z, 0.511) + 0.012), 0.505 + 0.018 * z, z];
      }),
    );
    for (let u of [-1, 1]) {
      seam(
        "trim",
        0.012,
        Array.from({ length: 22 }, (_, j) => {
          let a = (j * Math.PI) / 21;
          return [
            s * 0.89,
            0.318 + 0.366 * Math.sin(a),
            1.32 * u + 0.372 * Math.cos(a),
          ];
        }),
      );
    }
    panel("glass", 24, 10, (u, h) => {
      let [l, r] = cab(h);
      return point(s, h, l + (r - l) * u);
    });
    for (let h of [0, 1])
      seam(
        "trim",
        0.019,
        Array.from({ length: 12 }, (_, j) => {
          let [l, r] = cab(h);
          return point(s, h, l + ((r - l) * j) / 11);
        }),
      );
    for (let fraction of bus
      ? [0, 0.29, 0.55, 0.78, 1]
      : [0, 0.512, 0.917, 1]) {
      seam(
        fraction === 1 ? "paint" : "trim",
        fraction === 1 ? 0.061 : fraction === 0.917 ? 0.014 : 0.032,
        Array.from({ length: 9 }, (_, j) => {
          let h = j / 8,
            [l, r] = cab(h);
          return point(s, h, l + (r - l) * fraction);
        }),
      );
    }
    rounded(
      "trim",
      0.219,
      0.109,
      0.141,
      0.047,
      s * 0.935,
      0.933,
      front + 0.203,
      0,
      -s * 0.124,
    );
    rounded("rim", 0.174, 0.078, 0.018, 0.008, s * 0.943, 0.94, front + 0.27);
    rounded(
      "interior",
      0.508,
      0.69,
      0.164,
      0.078,
      s * 0.399,
      0.855,
      -0.228,
      0.15,
    );
    rounded("interior", 0.275, 0.189, 0.147, 0.061, s * 0.398, 1.245, -0.167);
    rounded("interior", 0.51, 0.163, 0.533, 0.068, s * 0.399, 0.554, -0.484);
    rounded(
      "lamp",
      0.447,
      0.144,
      0.133,
      0.052,
      s * 0.567,
      0.611,
      -2.133,
      0,
      -s * 0.057,
    );
    rounded("amber", 0.091, 0.121, 0.141, 0.032, s * 0.754, 0.625, -2.119);
    rounded("stop", 0.474, 0.185, 0.12, 0.043, s * 0.567, 0.685, 2.149);
    rounded("amber", 0.41, 0.041, 0.125, 0.017, s * 0.573, 0.729, 2.154);
    for (let j = 0; j < 9; j++)
      rounded(
        "rim",
        0.008,
        0.092,
        0.011,
        0.003,
        s * (0.382 + 0.036 * j),
        0.61,
        -2.201,
      );
  }
  for (let u of [-1, 1]) {
    panel("paint", 26, 10, (t, h) => {
      let x = t * 2 - 1,
        z = u * 2.172;
      return [
        x * skin(z, 0.64),
        0.218 + h * (shoulder(z) - 0.218) + 0.026 * (1 - x * x) * h,
        z + u * 0.047 * (1 - x * x),
      ];
    });
    panel("paint", 26, 12, (t, h) => {
      let x = t * 2 - 1,
        z = u * 2.172 * (1 - h) + (u < 0 ? front : back) * h;
      return [
        x * skin(z, shoulder(z)),
        shoulder(z) + 0.04 * (1 - x * x) - 0.022 * x * x * Math.pow(1 - h, 3),
        z + u * 0.047 * (1 - x * x) * (1 - h),
      ];
    });
    panel("glass", 26, 12, (t, h) => {
      let x = 2 * t - 1,
        z = cab(h)[u < 0 ? 0 : 1];
      let p = point(x, h, z);
      p[2] += u * 0.076 * (1 - x * x) * Math.sin(h * Math.PI);
      p[1] += 0.031 * (1 - x * x);
      return p;
    });
    rounded("door", 1.724, 0.193, 0.299, 0.082, 0, 0.362, 2.071 * u);
    rounded("trim", 1.685, 0.037, 0.275, 0.018, 0, 0.449, 2.106 * u);
    rounded(
      "plate",
      0.412,
      0.138,
      0.039,
      0.014,
      0,
      u < 0 ? 0.382 : 0.632,
      2.236 * u,
    );
  }
  panel("paint", 25, 18, (u, v) => {
    let x = u * 2 - 1,
      [l, r] = cab(1),
      z = l + (r - l) * v;
    return [
      x * belt(1, z),
      height - 0.035 + 0.055 * (1 - x * x) + 0.026 * Math.sin(v * Math.PI),
      z,
    ];
  });
  rounded("trim", 0.674, 0.137, 0.086, 0.037, 0, 0.616, -2.194);
  for (let j = -1; j <= 1; j++)
    rounded("rim", 0.652, 0.011, 0.027, 0.005, 0, 0.621 + j * 0.042, -2.244);
  rounded("trim", 0.609, 0.052, 0.04, 0.018, 0, 0.289, -2.219);
  rounded("interior", 1.65, 0.183, 0.454, 0.071, 0, 0.801, -0.952);
  rounded("trim", 0.521, 0.187, 0.299, 0.079, -0.397, 0.899, -0.883);
  for (let s of [-1, 1]) {
    add(
      "rim",
      new T.TorusGeometry(0.064, 0.004, 5, 30).translate(
        -0.398 + s * 0.093,
        0.922,
        -0.731,
      ),
    );
    seam("stop", 0.003, [
      [-0.398 + s * 0.093, 0.92, -0.723],
      [-0.428 + s * 0.093, 0.951, -0.723],
    ]);
    seam("trim", 0.011, [
      [0.67 * s, 0.863, -1.038],
      [0.36 * s, 0.869, -1.03],
      [0.048 * s, 0.881, -1.038],
    ]);
  }
  rounded("trim", 0.263, 0.078, 0.057, 0.021, 0, 1.319, -0.58);
  rounded("rim", 0.241, 0.065, 0.011, 0.005, 0, 1.318, -0.549);
  rounded("interior", 1.64, 0.159, 3.36, 0.05, 0, 0.286, 0);
  rounded("interior", 1.45, 0.594, 0.22, 0.09, 0, 0.808, 0.894, 0.192);
  add(
    "trim",
    new T.TorusGeometry(0.172, 0.018, 9, 36)
      .rotateX(-0.368)
      .translate(-0.403, 1, -0.73),
  );
  rounded("interior", 0.318, 0.066, 0.08, 0.025, -0.403, 0.999, -0.73);
  const result = Object.fromEntries(
    Object.entries(layers).map(([k, gs]) => [k, mergeGeometries(gs)]),
  );
  cache.set(bus, result);
  return result;
}
const tyre = new T.LatheGeometry(
  [
    [0.204, -0.093],
    [0.285, -0.099],
    [0.312, -0.082],
    [0.319, -0.06],
    [0.319, -0.04],
    [0.313, -0.039],
    [0.313, -0.034],
    [0.32, -0.032],
    [0.32, 0.032],
    [0.313, 0.034],
    [0.313, 0.039],
    [0.319, 0.041],
    [0.319, 0.067],
    [0.312, 0.082],
    [0.283, 0.099],
    [0.204, 0.093],
  ].map(([x, y]) => new T.Vector2(x, y)),
  40,
).rotateZ(Math.PI / 2);
const rim = mergeGeometries([
  new T.CylinderGeometry(0.053, 0.053, 0.062, 24).rotateZ(1.57).toNonIndexed(),
  new T.TorusGeometry(0.196, 0.016, 8, 36).rotateY(Math.PI / 2).toNonIndexed(),
  ...Array.from({ length: 5 }, (_, i) =>
    new RoundedBoxGeometry(0.031, 0.21, 0.051, 1, 0.014)
      .translate(0, 0.099, 0)
      .rotateX(i * 1.25664),
  ),
]);
export function buildCar(
  body: T.Group,
  paint: T.Group,
  root: T.Group,
  c: string,
  taxi: boolean,
  bus: boolean,
) {
  let materials: Record<string, T.MeshStandardMaterial> = {};
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#e1decf";
  ctx.fillRect(0, 0, 384, 128);
  ctx.strokeStyle = "#32312c";
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 372, 116);
  ctx.fillStyle = "#211e1a";
  ctx.textAlign = "center";
  ctx.font = '700 52px "Noto Naskh Arabic"';
  ctx.fillText("کابل", 192, 51);
  ctx.font = "bold 53px sans-serif";
  ctx.fillText("KBL  " + (taxi ? "7544" : bus ? "6159" : "4087"), 192, 109);
  let tag = new T.CanvasTexture(canvas);
  tag.colorSpace = T.SRGBColorSpace;
  for (let dir of [-1, 1]) {
    let p = new T.Mesh(
      new T.PlaneGeometry(0.404, 0.134),
      new T.MeshStandardMaterial({ map: tag }),
    );
    p.position.set(0, dir < 0 ? 0.382 : 0.632, 2.259 * dir);
    p.rotation.y = dir < 0 ? Math.PI : 0;
    body.add(p);
  }
  for (let [k, g] of Object.entries(geometry(bus))) {
    let gloss = ["paint", "door", "glass", "lamp", "stop"].includes(k);
    let mat = (materials[k] = new T.MeshStandardMaterial({
      color: k === "paint" || (k === "door" && !taxi) ? c : colors[k],
      metalness: k === "rim" ? 0.8 : gloss ? 0.24 : 0,
      roughness: gloss ? 0.219 : k === "rim" ? 0.25 : 0.81,
      side: T.DoubleSide,
    }));
    if (k === "glass") {
      mat.transparent = true;
      mat.opacity = 0.35;
      mat.depthWrite = false;
    }
    if (k === "paint" || k === "door") {
      mat.envMapIntensity = 2.1;
      mat.onBeforeCompile = (shader) => {
        shader.vertexShader =
          "varying vec3 localP;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\nlocalP=position;",
          );
        shader.fragmentShader =
          "varying vec3 localP;\n" +
          shader.fragmentShader.replace(
            "#include <map_fragment>",
            "float dirt = (1.-smoothstep(.15,.57,localP.y))*(.21+.1*sin(localP.x*91.+localP.z*45.)+.07*sin(localP.y*97.+localP.z*3.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.155,.095),dirt);",
          );
      };
    }
    let m = new T.Mesh(g, mat);
    m.receiveShadow = true;
    m.castShadow = k !== "glass";
    m.userData.color = mat.color;
    (k === "paint" || (k === "door" && !taxi) ? paint : body).add(m);
  }
  let wheels = [-1, 1].flatMap((s) =>
    [-1, 1].map((u) => {
      let w = group(root, s * 0.789, 0.303, u * 1.32);
      for (let [g, color, offset] of [
        [
          new T.CylinderGeometry(0.2, 0.2, 0.11, 24).rotateZ(1.57),
          "#363638",
          0.017,
        ],
        [tyre, "#202022", 0],
        [rim, "#ced2d5", 0.097],
      ] as const) {
        let m = new T.Mesh(
          g,
          new T.MeshStandardMaterial({
            color,
            side: T.DoubleSide,
            metalness: offset ? 0.68 : 0,
            roughness: offset ? 0.28 : 0.86,
          }),
        );
        m.position.x = offset * s;
        m.castShadow = true;
        w.add(m);
      }
      return w;
    }),
  );
  return { wheels, materials };
}
