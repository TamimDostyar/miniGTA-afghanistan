import * as T from "three";
import { group } from "./core";
const film = new T.MeshPhysicalMaterial({
  color: 0xe2eee4,
  transparent: true,
  opacity: 0.63,
  depthWrite: false,
  side: T.DoubleSide,
  roughness: 0.34,
  clearcoat: 0.32,
  clearcoatRoughness: 0.36,
});
const shell = new T.PlaneGeometry(1, 1, 72, 24);
const v = shell.attributes.position;
for (let j = 0; j < v.count; j++) {
  let a = (v.getX(j) + 0.5) * Math.PI * 2,
    h = v.getY(j) + 0.5;
  let w = 0.035 + 0.104 * Math.pow(Math.sin(h * Math.PI * 0.99), 0.43);
  let crease =
    0.007 * Math.sin(17 * a + 7 * h) * Math.cos(6 * a - 8 * h) +
    0.003 * Math.cos(29 * a - 11 * h);
  v.setXYZ(
    j,
    Math.sin(a) * (w * 0.67 + crease),
    -0.126 - h * 0.269 + 0.016 * Math.cos(2 * a) * (1 - h) + crease,
    Math.cos(a) * (w + crease),
  );
}
shell.computeVertexNormals();
export function shoppingBag(parent: T.Object3D) {
  let p = group(parent, 0.043, -0.402, -0.012);
  p.add(new T.Mesh(shell, film));
  for (let s of [-1, 1]) {
    let curve = new T.CatmullRomCurve3([
      new T.Vector3(0.026 * s, -0.158, -0.074),
      new T.Vector3(0.018 * s, -0.042, -0.036),
      new T.Vector3(0, 0, 0),
      new T.Vector3(0.022 * s, -0.036, 0.036),
      new T.Vector3(0.026 * s, -0.158, 0.079),
    ]);
    p.add(new T.Mesh(new T.TubeGeometry(curve, 19, 0.008, 6), film));
  }
  return p;
}
