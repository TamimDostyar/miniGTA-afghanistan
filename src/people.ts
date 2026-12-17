import { shoppingBag } from "./bag";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { group, moving, clamp, mats, part, cam, dist, contact } from "./core";
const far = new Map<string, T.BufferGeometry>();
const parts = new Map<string, T.BufferGeometry>(),
  textures: Record<string, T.Texture> = {};
const hues = [
  "#ede4d3",
  "#84878a",
  "#536276",
  "#afa18b",
  "#30343b",
  "#848778",
  "#ada8a0",
  "#93aaba",
];
const queue: (() => void)[] = [];
let loaded = false;
function skin(name: string, g: T.BufferGeometry) {
  let indices = [],
    weights = [],
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      s = x > 0 ? 1 : 0;
    let bone = 0,
      second = 0,
      mix = 0;
    if (name === "Sleeve" || (name.endsWith("Face") && y < 1.1)) {
      bone = 4 + s * 2;
      second = bone + 1;
      mix = clamp((1.205 - y) / 0.165, 0, 1);
    } else if (
      name === "Tunban" ||
      name === "MShoes" ||
      (name === "Perahan" && y < 0.93) ||
      (name === "Veil" && y < 0.92)
    ) {
      bone = 8 + s * 2;
      second = bone + 1;
      mix = clamp((0.56 - y) / 0.18, 0, 1);
      if (y > 0.74 || name === "Veil" || name === "Perahan") {
        second = bone;
        bone = 0;
        mix =
          clamp((0.925 - y) / 0.24, 0, 1) *
          (name === "Veil" ? 0.49 : name === "Perahan" ? 0.82 : 1);
      }
    } else if (y > 1.48) {
      bone = 1;
      second = 2;
      mix = clamp((y - 1.48) / 0.065, 0, 1);
    } else if (y > 0.94) {
      bone = 0;
      second = 1;
      mix = clamp((y - 0.94) / 0.31, 0, 1);
    }
    indices.push(bone, second, 0, 0);
    weights.push(1 - mix, mix, 0, 0);
  }
  g.setAttribute("skinIndex", new T.Uint16BufferAttribute(indices, 4));
  g.setAttribute("skinWeight", new T.Float32BufferAttribute(weights, 4));
}
export async function loadPeople() {
  const loader = new T.TextureLoader();
  await Promise.all([
    ...["wardrobe", "distance"].map((file) =>
      new GLTFLoader().loadAsync("./models/" + file + ".glb").then((g) =>
        g.scene.traverse((o) => {
          if (!(o instanceof T.Mesh)) return;
          let name = o.name.replace(/[._]?00\d$/, "");
          if (name === "Scarf") {
            const pos = o.geometry.attributes.position,
              idx = o.geometry.index!,
              out = [];
            for (let j = 0; j < idx.count; j += 3) {
              let a = idx.getX(j),
                y = pos.getY(a),
                x = Math.abs(pos.getX(a)),
                z = pos.getZ(a);
              let cut =
                z < -0.085 &&
                Math.pow(x / 0.069, 2) + Math.pow((y - 1.616) / 0.094, 2) < 1;
              if (!cut) out.push(a, idx.getX(j + 1), idx.getX(j + 2));
            }
            o.geometry.setIndex(out);
          }
          skin(name, o.geometry);
          (file === "distance" ? far : parts).set(o.name, o.geometry);
        }),
      ),
    ),
    ...Object.entries({
      MFace: "young_lightskinned_male_diffuse.jpg",
      Older: "middleage_lightskinned_male_diffuse.jpg",
      FFace: "young_lightskinned_female_diffuse.jpg",
      Hair: "short01_diffuse.png",
      Brows: "eyebrow001.png",
      Eyes: "brown_eye.jpg",
      MShoes: "shoes01_diffuse.jpg",
    }).map(async ([key, url]) => {
      let map = await loader.loadAsync("./people/" + url);
      map.flipY = false;
      map.colorSpace = T.SRGBColorSpace;
      textures[key] = map;
    }),
  ]);
  loaded = true;
  queue.forEach((f) => f());
  queue.length = 0;
}
let driverId = 200;
export function seatedDriver(parent: T.Object3D) {
  const n = human(driverId++, 0, 0, true);
  parent.add(n.root);
  n.root.position.set(-0.4, -0.407, -0.397);
  n.root.scale.setScalar(0.982);
  n.animate(0, 1, 0, true);
  return n.root;
}
export function human(i: number, x: number, z: number, driver = false) {
  const root = group(moving, x, 0, z),
    pivot = group(root),
    female = !driver && i % 3 === 1,
    veil = female && i % 4 === 1,
    older = i % 5 === 2,
    hat = i === 0 || i % 3 === 2;
  const bones: T.Bone[] = [];
  const shade = contact(root, 0.97, 0.71, 0.021);
  shade.visible = !driver;
  function joint(parent: number, x: number, y: number, z: number) {
    let b = new T.Bone();
    b.position.set(x, y, z);
    bones.push(b);
    (bones[parent] || pivot).add(b);
  }
  joint(-1, 0, 0.91, 0);
  joint(0, 0, 0.14, 0);
  joint(1, 0, 0.44, 0);
  joint(2, 0, 0.14, 0);
  for (let s of [-1, 1]) {
    joint(1, s * 0.195, 0.345, 0);
    joint(bones.length - 1, s * 0.069, -0.276, 0.014);
  }
  for (let s of [-1, 1]) {
    joint(0, 0.105 * s, 0, 0);
    joint(bones.length - 1, 0, -0.442, -0.012);
  }
  pivot.updateMatrixWorld(true);
  const skeleton = new T.Skeleton(bones);
  const bag = shoppingBag(bones[7]);
  bag.visible = !driver && i % 7 === 3;
  const garments = new Map<string, T.SkinnedMesh>();
  let outfit = i % hues.length;
  function dress(n: number) {
    outfit = n;
    garments.forEach((m, k) => {
      if (
        ["Perahan", "Tunban", "Collar", "Sleeve"].includes(
          k.replace(/[._]?00\d$/, ""),
        )
      )
        (m.material as T.MeshStandardMaterial).color.set(hues[n]);
      if (k === "Waistcoat") m.visible = n % 2 === 0;
      if (k === "Pakol") m.visible = [0, 2, 3].includes(n);
    });
  }
  function build() {
    const shade = ["#edccae", "#dec1a3", "#f7ddbc", "#d3b8a0", "#c9a384"][
      i % 5
    ];
    const scarf = ["#5b3046", "#2c5259", "#822834", "#927b64", "#303031"][
      i % 5
    ];
    for (let [key, g] of parts) {
      let k = key.replace(/[._]?00\d$/, "");
      if (veil && !["Veil", "Shawl", "Panel", "MShoes", "Tunban"].includes(k))
        continue;
      if (!veil && ["Veil", "Shawl", "Panel"].includes(k)) continue;
      if (
        (k.startsWith("F") && !female) ||
        (k.startsWith("M") && k !== "MShoes" && female)
      )
        continue;
      if (
        (k === "Scarf" && !female) ||
        (k === "Beard" && (female || i % 5 === 3)) ||
        (k === "Waistcoat" && (female || i % 4 === 3)) ||
        (k === "Pakol" && (!hat || driver)) ||
        (k === "Wrap" && (hat || female || i % 2 === 0 || driver))
      )
        continue;
      let tex =
        textures[
          k === "MFace" && older
            ? "Older"
            : k.replace(/^[MF](?=Hair|Eyes|Brows)/, "")
        ];
      let color =
        k === "MShoes"
          ? "#34291f"
          : k.endsWith("Face")
            ? shade
            : k === "Beard"
              ? older
                ? "#8a8278"
                : "#281f1c"
              : k === "MHair" || k.endsWith("Brows")
                ? "#3b2d28"
                : tex
                  ? "#ffffff"
                  : k === "Veil" || k === "Shawl"
                    ? "#487fcd"
                    : k === "Panel"
                      ? "#213f6a"
                      : k === "Scarf"
                        ? scarf
                        : k === "Wrap"
                          ? older
                            ? "#d9c7a6"
                            : "#393536"
                          : k === "Pakol"
                            ? "#83654b"
                            : k === "Waistcoat"
                              ? ["#392d28", "#483b34", "#232831"][i % 3]
                              : female
                                ? "#37353a"
                                : hues[outfit];
      let mat =
        tex || k === "Beard"
          ? new T.MeshStandardMaterial({ map: tex || null, roughness: 0.71 })
          : mats.cloth.clone();
      if (k === "Panel") {
        let cv = document.createElement("canvas");
        cv.width = 120;
        cv.height = 80;
        let ctx = cv.getContext("2d")!;
        ctx.fillStyle = "#192b42";
        ctx.fillRect(0, 0, 120, 80);
        ctx.strokeStyle = "#7493b6";
        ctx.lineWidth = 1.65;
        for (let j = -80; j < 200; j += 6) {
          ctx.beginPath();
          ctx.moveTo(j, 0);
          ctx.lineTo(j + 80, 80);
          ctx.moveTo(j, 0);
          ctx.lineTo(j - 80, 80);
          ctx.stroke();
        }
        mat.map = new T.CanvasTexture(cv);
        mat.map.wrapS = mat.map.wrapT = T.RepeatWrapping;
        mat.map.repeat.set(0.9, 3.14);
        color = "#345677";
      }
      mat.color.set(color);
      mat.side = T.DoubleSide;
      if (k === "MHair" || k.endsWith("Brows")) mat.alphaTest = 0.23;
      if (k === "MShoes") mat.roughness = 0.54;
      let mesh = new T.SkinnedMesh(driver ? (far.get(key) ?? g) : g, mat);
      mesh.bind(skeleton, new T.Matrix4());
      mesh.castShadow = !driver;
      mesh.receiveShadow = true;
      mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 0.98, 0), 1.15);
      pivot.add(mesh);
      garments.set(key, mesh);
    }
    root.scale.set(
      i === 0 ? 1 : 0.92 + (i % 8) * 0.021,
      driver ? 0.982 : i === 0 ? 1 : (female ? 0.914 : 0.96) + (i % 5) * 0.017,
      1,
    );
    if (i === 0) dress(outfit);
  }
  if (loaded) build();
  else queue.push(build);
  let reduced = false;
  let phase = i * 4.04,
    blend = 0;
  function animate(
    t: number,
    dt: number,
    v: number,
    sit = false,
    greet = false,
  ) {
    const distant = dist(root.position, cam.position) > 9;
    if (!driver && reduced !== distant) {
      reduced = distant;
      garments.forEach((mesh, k) => {
        mesh.geometry = (reduced ? far : parts).get(k) ?? parts.get(k)!;
        mesh.castShadow = !reduced;
      });
    }
    if (!driver) shade.visible = !sit && root.position.y < 0.121;
    blend += (Math.min(1, v / 1.55) - blend) * Math.min(1, dt * 11);
    phase += dt * (3.42 + v * 1.47);
    bones[0].position.y =
      0.91 +
      Math.abs(Math.sin(phase)) * 0.029 * blend +
      0.003 * Math.sin(t * 2 + i);
    bones[0].rotation.z = 0.027 * Math.cos(phase) * blend;
    bones[1].rotation.set(-blend * 0.077, 0.105 * Math.sin(phase) * blend, 0);
    bones[2].rotation.y = 0.155 * Math.sin(t * 0.98 + i);
    for (let j = 0; j < 2; j++) {
      const a = phase + j * Math.PI,
        swing = Math.sin(a) * blend;
      bones[8 + j * 2].rotation.x = sit
        ? 1.43
        : swing * Math.min(0.34 + v * 0.058, 0.75) + 0.1 * blend;
      bones[9 + j * 2].rotation.x = sit
        ? -1.39
        : -Math.max(0, Math.cos(a)) * 0.82 * blend;
      bones[4 + j * 2].rotation.z = (j ? 1 : -1) * (0.021 + 0.035 * blend);
      bones[4 + j * 2].rotation.x = sit
        ? 0.62
        : greet && j
          ? 0.97
          : -swing * 0.46;
      bones[5 + j * 2].rotation.x =
        greet && j ? 1.24 : sit ? 0.46 : 0.081 + v * 0.058 * blend;
    }
    bag.rotation.x =
      -bones[6].rotation.x -
      bones[7].rotation.x +
      0.12 * blend * Math.cos(phase);
    bag.rotation.z = -0.12;
  }
  function push() {
    for (let a of [4, 6]) {
      bones[a].rotation.x = 0.61;
      bones[a + 1].rotation.x = 0.59;
    }
    bones[1].rotation.x = -0.12;
  }
  function fall(t: number) {
    let k = Math.min(1, t / 0.61);
    shade.visible = false;
    root.rotation.order = "YXZ";
    root.rotation.x = 1.54 * k * k;
    root.position.y = 0.158 * k;
    bones[1].rotation.x = -0.19 * k;
    bones[2].rotation.y = 0.86 * k;
    bones[8].rotation.x = 0.34 * k;
    bones[9].rotation.x = -0.6 * k;
    bones[4].rotation.z = -0.98 * k;
    bones[6].rotation.z = 0.51 * k;
  }
  return { root, bag, dress, animate, female, push, fall };
}
