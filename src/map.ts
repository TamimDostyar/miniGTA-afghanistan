import { roads, cross, points } from "./world";
import { type Point } from "./core";
export function map(
  cv: HTMLCanvasElement,
  p: Point,
  a: number,
  goal: Point | undefined,
  full = false,
) {
  const c = cv.getContext("2d")!,
    w = cv.width,
    h = cv.height,
    k = full ? w / 635 : w / 143;
  c.resetTransform();
  c.fillStyle = "#293735";
  c.fillRect(0, 0, w, h);
  c.translate(w / 2, h / 2);
  c.scale(k, k);
  if (!full) c.translate(-p.x, -p.z);
  c.fillStyle = "#235d70";
  c.fillRect(-320, 86, 640, 20);
  c.fillStyle = "#47583d";
  c.fillRect(12, -133, 96, 74);
  c.fillStyle = "#928376";
  for (let x of roads) c.fillRect(x - 5, -300, 10, 600);
  for (let z of cross) c.fillRect(-300, z - 5, 600, 10);
  c.fillRect(58, 84, 4, 24);
  c.fillStyle = "#182422";
  c.fillRect(-300, -302, 600, 45);
  for (let q of points) {
    c.fillStyle = q === goal ? "#ffc05b" : "#f6deb0";
    c.beginPath();
    c.arc(q.x, q.z, full ? 3.5 : 1.5, 0, 7);
    c.fill();
    if (full && q !== points[1]) {
      c.font = "bold 12px system-ui";
      c.textAlign = "center";
      c.strokeStyle = "#172424";
      c.lineWidth = 4;
      c.strokeText(q.name, q.x, q.z - 9);
      c.fillText(q.name, q.x, q.z - 9);
    }
  }
  if (goal) {
    c.strokeStyle = "#ffb646";
    c.lineWidth = full ? 2 : 1;
    c.setLineDash([3, 2]);
    c.beginPath();
    c.moveTo(p.x, p.z);
    c.lineTo(goal.x, goal.z);
    c.stroke();
    c.setLineDash([]);
  }
  c.translate(p.x, p.z);
  c.rotate(-a);
  c.fillStyle = "#fff";
  c.beginPath();
  let r = full ? 8 : 6;
  c.moveTo(0, -r);
  c.lineTo(r * 0.74, r);
  c.lineTo(0, r * 0.63);
  c.lineTo(-r * 0.74, r);
  c.fill();
}
