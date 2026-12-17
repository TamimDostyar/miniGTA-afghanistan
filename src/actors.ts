import { buildCar } from "./coachwork";
import { moving, group, contact, clamp } from "./core";
import * as T from "three";
export { human, seatedDriver } from "./people";

export function vehicle(
  x: number,
  z: number,
  a: number,
  c: string,
  taxi = false,
  bus = false,
) {
  const root = group(moving, x, 0, z, a),
    body = group(root),
    paint = group(body);
  contact(root, 3.12, 5.69, 0.014);
  const { wheels, materials } = buildCar(body, paint, root, c, taxi, bus);
  let light = new T.SpotLight(0xffeeab, 0, 28, 0.55, 0.6);
  light.position.set(0, 0.9, -2);
  light.target.position.set(0, 0, -14);
  if (taxi || x === 4) {
    root.add(light, light.target);
  }
  function update(
    v: number,
    steer: number,
    dt: number,
    stop = false,
    on = false,
  ) {
    body.rotation.z = clamp(-steer * v * 0.006, -0.08, 0.08);
    body.rotation.x +=
      (clamp((stop ? 0.05 : 0) - v * 0.001, -0.04, 0.05) - body.rotation.x) *
      dt *
      6;
    for (let w of wheels) {
      w.rotation.order = "YXZ";
      w.rotation.x -= (v * dt) / 0.33;
      w.rotation.y = w.position.z < 0 ? steer : 0;
    }
    materials.stop.emissive.set(stop ? "#ff2111" : "#180000");
    materials.lamp.emissive.setScalar(on ? 4 : 0);
    light.intensity = on ? 150 : 0;
  }
  return {
    drift: new T.Vector3(),
    spin: 0,
    freeze: 0,
    armed: false,
    bus,
    root,
    body,
    paint,
    update,
    taxi,
    light,
  };
}
