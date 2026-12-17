import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import "@fontsource/noto-naskh-arabic/arabic-700.css";
export const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(62, 1, 0.055, 3200),
  renderer = new T.WebGLRenderer({ antialias: true });
document.body.prepend(renderer.domElement);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
export function resize(scale = 1) {
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  renderer.setPixelRatio(scale);
  renderer.setSize(innerWidth, innerHeight);
}
resize();
let seed = 1781;
export const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
  pick = <A>(a: A[]) => a[Math.floor(rand() * a.length)],
  clamp = T.MathUtils.clamp;
const loader = new T.TextureLoader();
export const mats: Record<string, T.MeshStandardMaterial> = {};
export const geo: Record<string, T.BufferGeometry> = {
  box: new T.BoxGeometry(),
  ball: new T.SphereGeometry(0.5, 12, 9),
  leaf: new T.IcosahedronGeometry(0.5, 0),
  tube: new T.CylinderGeometry(0.5, 0.5, 1, 12),
  coat: new T.CylinderGeometry(0.34, 0.5, 1, 14),
  ring: new T.TorusGeometry(0.43, 0.07, 6, 20),
};
export async function load() {
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.07;
  renderer.shadowMap.type = T.PCFSoftShadowMap;

  await Promise.all([
    document.fonts.load('700 80px "Noto Naskh Arabic"', "کابل"),
    new GLTFLoader().loadAsync("./models/naan.glb").then((g) =>
      g.scene.traverse((m) => {
        if (m instanceof T.Mesh) geo.naan = m.geometry;
      }),
    ),
    ...Object.entries({
      cloth: "cotton_jersey_diff.jpg",
      paving: "concrete_floor_worn_02_diff.jpg",
      street: "road.jpg",
      wall: "plaster.jpg",
      wood: "weathered_brown_planks.jpg",
      rock: "rocky_terrain_02.jpg",
      flag: "flag.svg",
    }).map(async ([key, url]) => {
      const map = await loader.loadAsync("./" + url);
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 4;
      map.wrapS = map.wrapT = T.RepeatWrapping;
      mats[key] = new T.MeshStandardMaterial({
        map,
        side: key === "flag" ? T.DoubleSide : T.FrontSide,
      });
    }),
    new HDRLoader().loadAsync("./day.hdr").then((t) => {
      t.mapping = T.EquirectangularReflectionMapping;
      scene.environment = t;
    }),
  ]);
  await Promise.all(
    Object.entries({
      cloth: "cotton_jersey",
      paving: "concrete_floor_worn_02",
      street: "worn_asphalt",
      wall: "rough_plaster_03",
    }).map(async ([k, url]) => {
      let m = mats[k],
        [normal, arm] = await Promise.all(
          ["nor_gl", "arm"].map(async (suffix) => {
            let t = await loader.loadAsync("./" + url + "_" + suffix + ".jpg");
            t.wrapS = t.wrapT = T.RepeatWrapping;
            t.anisotropy = 4;
            return t;
          }),
        );
      m.normalMap = normal;
      m.aoMap = arm;
      m.roughnessMap = arm;
      m.normalScale.setScalar(k === "cloth" ? 0.38 : 0.66);
    }),
  );
}
mats.plain = new T.MeshStandardMaterial();
mats.glass = new T.MeshStandardMaterial({
  transparent: true,
  opacity: 0.29,
  depthWrite: false,
});
mats.lamp = new T.MeshStandardMaterial();
export const staticRoot = new T.Group(),
  moving = new T.Group();
export function group(parent: T.Object3D, x = 0, y = 0, z = 0, a = 0) {
  let g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = a;
  parent.add(g);
  return g;
}
export function part(
  p: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  c: string,
  k = "box",
  mat = "plain",
) {
  const m = new T.Object3D();
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  m.userData = { key: k + ":" + mat, color: new T.Color(c) };
  p.add(m);
  return m;
}
export function line(
  p: T.Object3D,
  a: number[],
  b: number[],
  r: number,
  c: string,
) {
  const u = new T.Vector3(...a),
    v = new T.Vector3(...b),
    mid = u.clone().lerp(v, 0.5);
  const m = part(p, mid.x, mid.y, mid.z, r, u.distanceTo(v), r, c, "tube");
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.sub(u).normalize());
  return m;
}
const live = new Map<string, T.InstancedMesh>();
const cells: { mesh: T.InstancedMesh; x: number; z: number; range: number }[] =
  [];
export function batch(dynamic = false) {
  const root = dynamic ? moving : staticRoot;
  root.updateMatrixWorld();
  const sets = new Map<string, T.Object3D[]>();
  root.traverseVisible((o) => {
    const k = o.userData.key;
    if (!k) return;
    const e = o.matrixWorld.elements;
    const id = dynamic
      ? k
      : k + ":" + Math.round(e[12] / 80) + ":" + Math.round(e[14] / 80);
    if (!sets.has(id)) sets.set(id, []);
    sets.get(id)!.push(o);
  });
  if (dynamic) live.forEach((m) => (m.count = 0));
  sets.forEach((arr, id) => {
    const [k, mat, x, z] = id.split(":");
    let m = live.get(id);
    if (!m || m.instanceMatrix.count < arr.length) {
      if (m) {
        scene.remove(m);
        m.dispose();
      }
      m = new T.InstancedMesh(
        geo[k],
        mats[mat],
        dynamic ? Math.max(128, arr.length * 2) : arr.length,
      );
      scene.add(m);
      m.castShadow = mat !== "glass";
      m.receiveShadow = true;
      if (dynamic) {
        m.frustumCulled = false;
        live.set(id, m);
      } else
        cells.push({
          mesh: m,
          x: +x * 80,
          z: +z * 80,
          range: Math.max(Math.abs(+x), Math.abs(+z)) > 4 ? 2500 : 310,
        });
    }
    m.count = arr.length;
    arr.forEach((o, i) => {
      m!.setMatrixAt(i, o.matrixWorld);
      m!.setColorAt(i, o.userData.color);
    });
    m.instanceMatrix.needsUpdate = true;
    m.instanceColor!.needsUpdate = true;
  });
}
export function cull(x: number, z: number) {
  for (const c of cells)
    c.mesh.visible = Math.hypot(c.x - x, c.z - z) < c.range;
}
export const keys = new Set<string>();
onblur = () => keys.clear();
onkeyup = (e) => keys.delete(e.code);
export type Point = { x: number; z: number };
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export const blocks: number[][] = [];
export function block(x: number, z: number, w: number, d: number, h = 6) {
  blocks.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, h]);
}
export function blocked(x: number, z: number, r = 0.31, y = 0) {
  return (
    Math.abs(x) > 298 ||
    Math.abs(z) > 298 ||
    blocks.some(
      (b) =>
        x > b[0] - r &&
        x < b[2] + r &&
        z > b[1] - r &&
        z < b[3] + r &&
        y < b[4],
    )
  );
}
export function camera(
  target: T.Vector3,
  a: number,
  pitch: number,
  length: number,
) {
  let step = new T.Vector3(
      Math.sin(a) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(a) * Math.cos(pitch),
    ),
    pos = target.clone();
  for (let i = 0; i < length; i += 0.12) {
    const q = pos.clone().addScaledVector(step, 0.12);
    if (
      q.y < 0.15 + Math.max(0, -q.z - 247) * 0.34 ||
      blocked(q.x, q.z, 0.15, q.y)
    )
      break;
    pos.copy(q);
  }
  cam.position.copy(pos);
  cam.lookAt(target.clone().sub(step));
}
const shadeCanvas = document.createElement("canvas");
shadeCanvas.width = shadeCanvas.height = 128;
const pen = shadeCanvas.getContext("2d")!;
const falloff = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
falloff.addColorStop(0, "rgba(21,16,10,.82)");
falloff.addColorStop(0.41, "rgba(31,22,14,.52)");
falloff.addColorStop(1, "rgba(31,22,14,0)");
pen.fillStyle = falloff;
pen.fillRect(0, 0, 128, 128);
const shadeMat = new T.MeshBasicMaterial({
  map: new T.CanvasTexture(shadeCanvas),
  transparent: true,
  depthWrite: false,
});
const shadePlane = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
export function contact(
  parent: T.Object3D,
  width: number,
  length: number,
  y: number,
) {
  const m = new T.Mesh(shadePlane, shadeMat);
  m.scale.set(width, 1, length);
  m.position.y = y;
  parent.add(m);
  return m;
}
