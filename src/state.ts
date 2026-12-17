import { points } from "./world";
export const food: Record<string, number> = {
  Naan: 15,
  "Green tea": 20,
  "Kabuli pulao": 135,
  Mantu: 100,
  Bolani: 35,
  Kebabs: 115,
  Pomegranates: 60,
  Grapes: 45,
  Watermelon: 90,
};
export const fresh = () => ({
  x: -7,
  z: 2,
  a: -0.16,
  minutes: 990,
  cash: 1500,
  clothes: 0,
  items: {} as Record<string, number>,
  cars: [
    { x: -3.82, z: -1, a: Math.PI, fuel: 76, health: 100, color: "#f9b412" },
    { x: 4, z: 5, a: 0, fuel: 87, health: 100, color: "#c1c4c4" },
  ],
  drive: -1,
  jobs: 0,
  found: [0],
  job: "",
  target: -1,
  reward: 0,
});
export type Save = ReturnType<typeof fresh>;
export function read(): Save | null {
  try {
    let s: Save = JSON.parse(localStorage.kabul2018);
    if (
      !s ||
      !Array.isArray(s.cars) ||
      s.cars.length !== 2 ||
      ![
        s.minutes,
        s.cash,
        s.clothes,
        s.jobs,
        s.reward,
        s.target,
        s.drive,
      ].every(Number.isFinite) ||
      ![-1, 0, 1].includes(s.drive) ||
      !Array.isArray(s.found) ||
      !s.items ||
      typeof s.items !== "object" ||
      !Object.entries(s.items).every(
        ([key, n]) =>
          Object.hasOwn(food, key) && Number.isSafeInteger(n) && n >= 0,
      ) ||
      !Number.isInteger(s.clothes) ||
      s.clothes < 0 ||
      s.clothes >= 6 ||
      !s.found.every((i) => Number.isInteger(i) && points[i]) ||
      s.minutes < 0 ||
      s.minutes >= 1440 ||
      s.cash < 0 ||
      !["", "Pickup", "Passenger", "Delivery"].includes(s.job) ||
      (s.job && !points[s.target])
    )
      return null;
    if (
      ![s, ...s.cars].every(
        (o) =>
          [o.x, o.z, o.a].every(Number.isFinite) &&
          Math.max(Math.abs(o.x), Math.abs(o.z)) < 301,
      ) ||
      !s.cars.every(
        (c) =>
          Number.isFinite(c.fuel) &&
          Number.isFinite(c.health) &&
          /^#[\da-f]{6}$/i.test(c.color),
      )
    )
      return null;
    return s;
  } catch {
    return null;
  }
}
export const settings = { quality: 2, sensitivity: 1, fov: 62 };
export const controls = [
  ["W / S", "Forward / reverse"],
  ["A / D", "Turn with camera / steer"],
  ["Mouse drag", "Look around"],
  ["Shift / Space", "Sprint / jump or handbrake"],
  ["E / F", "Interact / enter or exit"],
  ["C / V", "Camera distance / first person"],
  ["H / L / R", "Horn / lights / recover"],
  ["M / Tab", "Map / inventory"],
  ["J", "End current job"],
  ["P / U", "Photo mode / toggle HUD"],
  ["K", "Toggle fullscreen"],
  ["Esc", "Pause or back"],
];
