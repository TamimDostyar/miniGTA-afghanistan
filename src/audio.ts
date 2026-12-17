import { clamp, cam, dist, type Point } from "./core";
let ctx: AudioContext,
  master: GainNode,
  city: GainNode,
  speech: GainNode,
  motor: GainNode,
  market: GainNode,
  engine: AudioBufferSourceNode;
export const levels = { effects: 0.53, city: 0.47, voices: 0.94 };
const files = new Map<string, AudioBuffer>();
const pools = new Map<string, string[]>();
let playing: AudioBufferSourceNode | undefined;
export const events: string[] = [];
function log(id: string) {
  if (import.meta.env.DEV) {
    events.push(id);
    if (events.length > 100) events.shift();
  }
}
function source(id: string, loop = false) {
  const buf = files.get(id);
  if (!ctx || !buf) return;
  let s = ctx.createBufferSource();
  s.buffer = buf;
  s.loop = loop;
  return s;
}
function gain(out: AudioNode, val: number) {
  let g = ctx.createGain();
  g.gain.value = val;
  g.connect(out);
  return g;
}
export function unlock() {
  if (ctx) {
    ctx.resume();
    return;
  }
  ctx = new AudioContext();
  master = gain(ctx.destination, levels.effects);
  city = gain(ctx.destination, levels.city);
  speech = gain(ctx.destination, levels.voices);
  motor = gain(master, 0);
  market = gain(city, 0);
  const load = async (id: string, path = id + ".mp3") => {
    try {
      let response = await fetch("./audio/" + path);
      if (!response.ok) throw Error(path);
      files.set(id, await ctx.decodeAudioData(await response.arrayBuffer()));
      if (id === "idle") {
        engine = source(id, true)!;
        engine.connect(motor);
        engine.start();
      }
      if (id === "market") {
        const s = source(id, true)!;
        s.connect(market);
        s.start();
      }
    } catch (err) {
      console.warn("Audio unavailable", id, err);
    }
  };
  for (const id of [
    "horn",
    "impatient",
    "crash",
    "spill",
    "door",
    "ignition",
    "idle",
    "market",
  ])
    void load(id);
  fetch("./audio/voices.json")
    .then((r) => r.json())
    .then((v) => {
      for (let [k, paths] of Object.entries(v as Record<string, string[]>))
        if (paths.length) {
          const ids = paths.map((path, i) => {
            const id = k + i;
            void load(id, path);
            return id;
          });
          pools.set(k, ids);
        }
    });
}
export function sample(
  id: string,
  where?: Point,
  level = 1,
  rate = 1,
  talk = false,
) {
  const pool = pools.get(id)?.filter((key) => files.has(key));
  const s = source(
    pool?.length ? pool[Math.floor(Math.random() * pool.length)] : id,
  );
  if (!s) return;
  const d = where ? dist(cam.position, where) : 0;
  if (d > 68) return;
  const p = ctx.createStereoPanner();
  if (where)
    p.pan.value = clamp(
      ((where.x - cam.position.x) * cam.matrixWorld.elements[0] +
        (where.z - cam.position.z) * cam.matrixWorld.elements[2]) /
        (d + 1),
      -0.87,
      0.87,
    );
  s.playbackRate.value = rate;
  s.connect(p).connect(
    gain(talk ? speech : master, level / (1 + Math.max(0, d - 4) * 0.113)),
  );
  s.start();
  log(id);
  return s;
}
export function voice(id: string, q?: Point) {
  if (playing && id !== "bump" && id !== "twice") return false;
  if (playing) playing.stop();
  let s = sample(id, q, 1, 1, true);
  if (s) {
    playing = s;
    s.onended = () => {
      if (playing === s) playing = undefined;
    };
    return true;
  }
  return false;
}
export function tone(f: number, length = 0.14, level = 0.16, end = f, pan = 0) {
  if (!ctx) return;
  let o = ctx.createOscillator(),
    g = ctx.createGain(),
    p = ctx.createStereoPanner(),
    t = ctx.currentTime;
  p.pan.value = clamp(pan, -1, 1);
  o.type = "triangle";
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(end, t + length);
  g.gain.setValueAtTime(level, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(g).connect(p).connect(master);
  o.start();
  o.stop(t + length);
}
let foot = 0,
  braked = false;
export function sound(
  dt: number,
  v: number,
  drive: boolean,
  river: number,
  passing: number,
  pan: number,
  brake: boolean,
  paused: boolean,
) {
  if (!ctx) return;
  const time = ctx.currentTime,
    area = Math.hypot(
      cam.position.x,
      Math.max(0, Math.abs(cam.position.z) - 25),
    );
  master.gain.value = paused ? 0 : levels.effects;
  city.gain.value = paused ? 0 : levels.city;
  speech.gain.value = paused ? 0 : levels.voices;
  motor.gain.setTargetAtTime(
    drive ? 0.37 : 0.035 + passing * 0.12,
    time,
    0.083,
  );
  if (engine)
    engine.playbackRate.setTargetAtTime(
      drive ? 0.89 + Math.abs(v) * 0.106 : 0.94 + passing * 0.62,
      time,
      0.117,
    );
  market.gain.setTargetAtTime(
    (0.09 + 0.91 * clamp(1 - (area - 9) / 34, 0, 1)) *
      (playing ? 0.36 : drive ? 0.53 : 1),
    time,
    0.22,
  );
  if (brake && !braked) tone(1180, 0.46, 0.057, 480);
  braked = brake;
  foot += dt * Math.abs(v);
  if (!drive && foot > 0.83) {
    tone(114, 0.121, 0.19, 34);
    foot = 0;
  }
  if (Math.random() < dt * 0.139) tone(2200, 0.29, 0.034, 3400, Math.sin(time));
}
