import { streetPhysics, tip, walkClear } from "./contacts";
import { initPhysics, carts, pushcart } from "./carts";
import { events, sample } from "./audio";
import { marketAssets } from "./market";
import { loadPeople } from "./people";
import * as T from "three";
import {
  cam,
  scene,
  renderer,
  keys,
  load,
  batch,
  camera,
  blocked,
  dist,
  clamp,
  cull,
  resize,
  mats,
  pick,
  type Point,
} from "./core";
import {
  start,
  sun,
  sky,
  polish,
  skyColors,
  expand,
  points,
  ground,
  animateWorld,
  roads,
  cross,
} from "./world";
import { human, vehicle, seatedDriver } from "./actors";
import { people, traffic } from "./population";
import { settings, read, fresh, food, controls, type Save } from "./state";
import { unlock, levels, tone, voice, sound } from "./audio";
import { map } from "./map";
import "./style.css";
const $ = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const ui = $("ui"),
  hud = $("hud");
hud.innerHTML =
  '<canvas width="320" height="320" id="mini"></canvas><div id="status"></div><div id="prompt"></div><div id="job"></div><div id="speed"></div><div id="pin"></div><div id="photo" hidden>WASD · Fly &nbsp; Q/E · Height &nbsp; Scroll · Zoom &nbsp; Enter · Capture &nbsp; U · Hide &nbsp; P · Return</div>';
let timeout = 0;
function notify(msg: string) {
  $("toast").textContent = msg;
  clearTimeout(timeout);
  timeout = window.setTimeout(() => ($("toast").textContent = ""), 2400);
}
async function init() {
  await load();
  await Promise.all([initPhysics(), loadPeople(), marketAssets()]);
  start();
  expand();
  polish();
  pushcart(6.75, -22, 18);
  pushcart(-6.88, 22, 27);
  batch();
  const hero = human(0, -7, 0),
    cars = [
      vehicle(-3.82, -1, Math.PI, "#f9b412", true),
      vehicle(4, 5, 0, "#c1c4c4"),
    ];
  for (let car of cars)
    (scene.attach(car.light), scene.attach(car.light.target));
  const physics = streetPhysics(cars);
  const drivers = cars.map((c) => seatedDriver(c.body));
  traffic.forEach((c) => seatedDriver(c.body));
  const rider = human(101, 0, 0);
  let s = fresh(),
    mode = "title",
    begun = false,
    pitch = 0.15,
    v = 0,
    vy = 0,
    steer = 0,
    lights = false,
    first = false,
    wide = false,
    hide = false,
    sit = false,
    photo = false,
    zoom = 62,
    manual = -1,
    greet = 0,
    orbit = 0,
    day = 1,
    scale = 1,
    elapsed = 0,
    autosave = 0,
    braking = false,
    heading = 0;
  let velocity = new T.Vector3(),
    fly = new T.Vector3(),
    prev = new T.Vector3(),
    follow = new T.Vector3();
  const active = () => (s.drive >= 0 ? cars[s.drive].root : hero.root);
  const pos = () => active().position;
  function place() {
    hero.root.position.set(s.x, ground(s.x, s.z) + 0.07, s.z);
    hero.dress(s.clothes);
    hero.root.rotation.y = s.a;
    cars.forEach((car, i) => {
      let d = s.cars[i];
      car.root.position.set(d.x, ground(d.x, d.z) + 0.025, d.z);
      car.root.rotation.y = d.a;
      car.paint.children.forEach((m) => m.userData.color.set(d.color));
    });
    prev.copy(pos());
    follow.copy(pos());
    heading = s.a;
  }
  function save(silent = false) {
    if (!begun || photo) return;
    s.x = hero.root.position.x;
    s.z = hero.root.position.z;
    cars.forEach(({ root }, i) =>
      Object.assign(s.cars[i], {
        x: root.position.x,
        z: root.position.z,
        a: root.rotation.y,
      }),
    );
    try {
      localStorage.kabul2018 = JSON.stringify(s);
      if (!silent) notify("Game saved on this device");
    } catch {
      notify("Storage unavailable");
    }
  }
  function apply() {
    scale =
      [0.62, 0.82, 1, Math.min(devicePixelRatio, 1.5)][settings.quality] || 1;
    resize(scale);
    sun.castShadow = settings.quality !== 0;
    cam.fov = settings.fov;
    cam.updateProjectionMatrix();
  }
  try {
    let data = JSON.parse(localStorage.kabulSettings);
    let { quality, sensitivity, fov } = data.settings;
    if ([0, 1, 2, 3].includes(quality)) settings.quality = quality;
    if (Number.isFinite(sensitivity))
      settings.sensitivity = clamp(sensitivity, 0.25, 2.5);
    if (Number.isFinite(fov)) settings.fov = clamp(fov, 45, 90);
    for (let k of ["effects", "city", "voices"] as const)
      if (Number.isFinite(data.levels[k]))
        levels[k] = clamp(data.levels[k], 0, 1);
  } catch {}
  onresize = apply;
  apply();
  place();
  function begin(data: Save) {
    s = data;
    physics.reset();
    begun = true;
    v = vy = steer = 0;
    velocity.setScalar(0);
    lights = sit = first = photo = hide = false;
    manual = -1;
    pitch = 0.15;
    place();
    unlock();
    close();
    save(true);
  }
  function close() {
    mode = "";
    ui.hidden = true;
    hud.hidden = hide;
    keys.clear();
  }
  function panel(name: string, title: string, content = "") {
    mode = name;
    keys.clear();
    document.exitPointerLock?.();
    ui.hidden = false;
    hud.hidden = true;
    ui.className = "";
    ui.innerHTML = "<section><h2>" + title + "</h2>" + content + "</section>";
    return ui.querySelector("section")!;
  }
  function button(
    label: string,
    fn: () => void,
    primary = false,
    disabled = false,
  ) {
    let btn = document.createElement("button");
    btn.innerHTML = label;
    btn.onclick = () => {
      tone(530, 0.08, 0.047);
      fn();
    };
    btn.disabled = disabled;
    if (primary) btn.className = "primary";
    ui.querySelector("section,nav")!.append(btn);
  }
  function back() {
    begun ? pause() : title();
  }
  function title() {
    begun = false;
    mode = "title";
    ui.className = "title";
    ui.hidden = false;
    hud.hidden = true;
    ui.innerHTML =
      '<nav><h1>KABUL</h1><div class="year">2018</div><p>Streets of Afghanistan</p></nav>';
    let old = read();
    button(
      "New Game <span>⟶</span>",
      () => {
        if (!old) return begin(fresh());
        panel(
          "confirm",
          "Start again?",
          "<p>This replaces the saved game on this device.</p>",
        );
        button("Start new game", () => begin(fresh()), true);
        button("Cancel", title);
      },
      !old,
    );
    button("Continue", () => old && begin(old), !!old, !old);
    options();
  }
  function options() {
    button("Settings", () => {
      panel(
        "settings",
        "Settings",
        '<label>Graphics<select id="quality">' +
          ["Low", "Medium", "High", "Ultra"]
            .map((k, i) => '<option value="' + i + '">' + k + "</option>")
            .join("") +
          "</select></label>",
      );
      function change() {
        apply();
        try {
          localStorage.kabulSettings = JSON.stringify({ settings, levels });
        } catch {}
      }
      let sel = $<HTMLSelectElement>("quality");
      sel.value = String(settings.quality);
      sel.onchange = () => {
        settings.quality = +sel.value;
        change();
      };
      function slider(
        name: string,
        value: number,
        min: number,
        max: number,
        set: (n: number) => void,
      ) {
        let label = document.createElement("label");
        label.textContent = name;
        let r = document.createElement("input");
        r.type = "range";
        r.min = String(min);
        r.max = String(max);
        r.step = ".01";
        r.value = String(value);
        r.oninput = () => {
          set(+r.value);
          change();
        };
        label.append(r);
        ui.querySelector("section")!.append(label);
      }
      slider(
        "Mouse sensitivity",
        settings.sensitivity,
        0.25,
        2.5,
        (n) => (settings.sensitivity = n),
      );
      slider("Field of view", settings.fov, 45, 90, (n) => (settings.fov = n));
      for (let k of ["effects", "city", "voices"] as const)
        slider(
          { effects: "Effects", city: "Ambience", voices: "Voices" }[k],
          levels[k],
          0,
          1,
          (n) => (levels[k] = n),
        );
      button("Back", back);
    });
    button("Controls", () => {
      panel(
        "controls",
        "Controls",
        controls
          .map(([k, f]) => '<div class="row"><b>' + k + "</b>" + f + "</div>")
          .join(""),
      );
      button("Back", back);
    });
    button("Credits", () => {
      panel(
        "credits",
        "Kabul · 2018",
        "<p>An original fictional district inspired by Kabul. Historical reference from Turquoise Mountain and Wikimedia Commons.</p><p>Made by Tamim Dostyar</p>",
      );
      button("Back", back);
    });
  }
  function pause() {
    if (photo) togglePhoto();
    panel("pause", "Kabul 2018");
    button("Resume", close, true);
    button("Save game", () => {
      save();
      close();
    });
    button("Photo mode", () => {
      close();
      togglePhoto();
    });
    options();
    button("Save and return to title", () => {
      save(true);
      s = fresh();
      place();
      title();
    });
  }
  function fullMap() {
    let box = panel(
      "map",
      "Kabul   ·   Select a landmark",
      '<canvas width="680" height="680"></canvas>',
    );
    box.className = "map";
    let cv = box.querySelector("canvas")!;
    map(cv, pos(), s.a, points[s.job ? s.target : manual], true);
    cv.onclick = (e) => {
      let r = cv.getBoundingClientRect(),
        q = {
          x: ((e.clientX - r.left) / r.width - 0.5) * 635,
          z: ((e.clientY - r.top) / r.height - 0.5) * 635,
        };
      manual = points.indexOf(
        [...points].sort((a, b) => dist(a, q) - dist(b, q))[0],
      );
      close();
      notify(
        s.job
          ? "Finish or cancel the current job first"
          : points[manual].name + " marked",
      );
    };
    button("Clear marker and close", () => {
      manual = -1;
      close();
    });
  }
  function inventory() {
    panel(
      "inventory",
      "Shopping bag",
      "<p>" +
        s.cash +
        " AFN &nbsp; · &nbsp; " +
        s.jobs +
        " jobs &nbsp; · &nbsp; " +
        s.found.length +
        " places found</p>",
    );
    for (let [item, n] of Object.entries(s.items))
      if (n)
        button(item + " × " + n + " <span>Consume</span>", () => {
          s.items[item]--;
          inventory();
        });
    button("Close", close);
  }
  function pay(amount: number, fn: () => void) {
    if (s.cash < amount) return notify("Not enough AFN");
    s.cash -= amount;
    fn();
    tone(897, 0.28);
    save(true);
  }
  function shop(i: number) {
    voice("vendor");
    panel(
      "shop",
      ["Bread & provisions", "Fruit cart", "Tea garden", "Kitchen"][i],
      "<small>" + s.cash + " AFN</small>",
    );
    for (let item of Object.keys(food).slice(
      ...([
        [0, 6],
        [6, 9],
        [1, 6],
        [2, 6],
      ][i] as [number, number]),
    ))
      button(item + "<span>" + food[item] + " AFN</span>", () =>
        pay(food[item], () => {
          s.items[item] = (s.items[item] || 0) + 1;
          greet = 1;
          close();
          notify(item + " added to your bag");
        }),
      );
    if (i === 2)
      button("Sit down and rest", () => {
        sit = true;
        hero.root.position.set(98, 0.1, -66);
        hero.root.rotation.y = 0;
        s.minutes = (s.minutes + 15) % 1440;
        close();
      });
    if (!s.job && i !== 2)
      button("Take a delivery · 120 AFN", () => {
        s.job = "Delivery";
        s.target = pick([2, 4, 7, 10]);
        s.reward = 120;
        close();
        notify("Parcel collected");
      });
    button("Leave", close);
  }
  function home() {
    panel("home", "Courtyard home");
    button("Sleep until morning", () => {
      s.minutes = 420;
      save(true);
      close();
    });
    button("Rest until sunset", () => {
      s.minutes = 1090;
      close();
    });
    button("Rest until night", () => {
      s.minutes = 1260;
      close();
    });
    button("Change clothes", () => {
      s.clothes = (s.clothes + 1) % 6;
      hero.dress(s.clothes);
      close();
    });
    button("Save game", () => {
      save();
      close();
    });
    button("Leave", close);
  }
  function garage() {
    let i = s.drive,
      d = s.cars[i];
    if (!d) return notify("Pull up in your car for service");
    panel("garage", "Garage", "<small>" + s.cash + " AFN</small>");
    let cost = Math.ceil((100 - d.fuel) * 1.75);
    button("Refuel · " + cost + " AFN", () =>
      pay(cost, () => {
        d.fuel = 100;
        close();
      }),
    );
    button("Repair · 90 AFN", () =>
      pay(90, () => {
        d.health = 100;
        close();
      }),
    );
    if (i === 1)
      for (let [n, c] of Object.entries({
        Ruby: "#842e29",
        Pearl: "#eee9e1",
        Blue: "#2d5065",
      }))
        button(n + " paint · 75 AFN", () =>
          pay(75, () => {
            d.color = c;
            cars[i].paint.children.forEach((m) => m.userData.color.set(c));
            close();
          }),
        );
    button("Leave", close);
  }
  function context(): [string, () => void] {
    let p = pos(),
      near = (i: number, r: number) => dist(p, points[i]) < r;
    if (sit)
      return [
        "Stand up",
        () => {
          sit = false;
          hero.root.position.z += 1;
        },
      ];
    if (
      s.job &&
      near(s.target, s.job === "Delivery" ? 9 : 13) &&
      (s.job === "Delivery" || s.drive === 0)
    ) {
      return [
        s.job === "Pickup"
          ? "Pick up passenger"
          : s.job === "Delivery"
            ? "Hand over parcel"
            : "Drop off passenger",
        () => {
          if (Math.abs(v) > 1) return notify("Stop first");
          if (s.job === "Pickup") {
            let prev = points[s.target];
            s.target = pick([1, 4, 7, 10].filter((k) => k !== s.target));
            s.job = "Passenger";
            s.reward = Math.round(52 + dist(prev, points[s.target]) * 0.52);
            voice("passenger");
          } else {
            s.cash += s.reward;
            notify("Job complete  +" + s.reward + " AFN");
            s.jobs++;
            s.job = "";
            s.target = -1;
            tone(816, 0.42);
            save(true);
          }
        },
      ];
    }
    if (near(4, 9)) return ["Garage", garage];
    if (s.drive === 0 && !s.job)
      return [
        "Start taxi shift",
        () => {
          s.job = "Pickup";
          s.target = pick([7, 10, 4]);
          notify("Find your passenger");
        },
      ];
    if (s.drive < 0) {
      if (
        near(0, 3.88) ||
        (p.x < -10.6 && p.x > -18.9 && Math.abs(p.z + 1) < 3.3)
      )
        return ["Bakery", () => shop(0)];
      if (!carts[1].spilled && dist(p, { x: -9, z: -6 }) < 3.8)
        return ["Fruit cart", () => shop(1)];
      if (near(2, 8)) return ["Tea garden", () => shop(2)];
      if (near(3, 7.38)) return ["Home", home];
      if (dist(p, { x: -9, z: -29 }) < 4) return ["Restaurant", () => shop(3)];
      let n = people.find((n) => !n.dead && dist(n.root.position, p) < 2.8);
      if (n)
        return [
          "Greet",
          () => {
            voice("greeting", n.root.position);
            n.greeted = 22;
            greet = 1.3;
            n.react = 1.5;
            n.pause = 2;
            notify(
              pick([
                "سلام  ·  Hello",
                "خوش آمدید  ·  Welcome",
                "تشکر  ·  Thank you",
                "خدا حافظ  ·  Goodbye",
              ]),
            );
          },
        ];
    }
    return ["", () => {}];
  }
  function nearest() {
    return cars.findIndex((c) => dist(pos(), c.root.position) < 4.85);
  }
  function valid(x: number, z: number, r = 0.31, i = -1) {
    if (
      blocked(x, z, r) ||
      (Math.abs(z - 96) < 11 && Math.abs(x - 60) < 3 && r > 0.6)
    )
      return false;
    return ![...cars, ...traffic].some((c, j) => {
      if (j === i) return false;
      let p = c.root.position,
        a = c.root.rotation.y;
      return (
        Math.abs((x - p.x) * Math.cos(a) - (z - p.z) * Math.sin(a)) <
          r + 0.94 &&
        Math.abs((z - p.z) * Math.cos(a) + (x - p.x) * Math.sin(a)) < r + 2.18
      );
    });
  }
  function enter() {
    if (sit || (Math.abs(v) > 2 && s.drive >= 0)) return notify("Stop first");
    if (s.drive < 0) {
      let i = nearest();
      if (i < 0) return notify("Move closer to your sedan or taxi");
      s.drive = i;
      s.a = cars[i].root.rotation.y;
      greet = 0;
    } else {
      let p = pos(),
        a = active().rotation.y;
      let exit: T.Vector3 | undefined;
      outer: for (let r of [1.52, 2.8, 4])
        for (let j = 0; j < 8; j++) {
          let x = p.x - r * Math.cos(a + j * 0.7854),
            z = p.z + r * Math.sin(a + j * 0.7854);
          if (
            valid(x, z) &&
            people.every((n) => dist({ x, z }, n.root.position) > 0.48)
          ) {
            exit = new T.Vector3(x, ground(x, z) + 0.08, z);
            break outer;
          }
        }
      if (!exit) return notify("No clear exit here");
      hero.root.position.copy(exit);
      s.drive = -1;
    }
    sample(s.drive < 0 ? "door" : "ignition");
    v = vy = steer = 0;
    pitch = 0.17;
    first = false;
    velocity.setScalar(0);
    follow.copy(pos());
    prev.copy(pos());
    heading = s.a;
  }
  function recover() {
    if (s.drive < 0) return;
    let p = pos(),
      xx = [...roads].sort((a, b) => Math.abs(p.x - a) - Math.abs(p.x - b))[0];
    for (let k = 0; k < 60; k++) {
      let x = xx + 3.8,
        z = clamp(p.z, -236, 236) + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 3;
      if (
        valid(x, z, 1.2, s.drive) &&
        valid(x, z - 1.5, 1.1, s.drive) &&
        valid(x, z + 1.5, 1.1, s.drive)
      ) {
        p.set(x, ground(x, z), z);
        active().rotation.y = s.a = 0;
        v = steer = 0;
        follow.copy(p);
        prev.copy(p);
        if (!s.cars[s.drive].fuel) s.cars[s.drive].fuel = 4;
        return;
      }
    }
  }
  function togglePhoto() {
    photo = !photo;
    fly.copy(cam.position);
    zoom = settings.fov;
    hide = false;
    hud.hidden = false;
    $("photo").hidden = !photo;
    for (let id of ["mini", "job", "pin", "status", "speed", "prompt"])
      $(id).hidden = photo;
    cam.fov = zoom;
    cam.updateProjectionMatrix();
  }
  const canvas = renderer.domElement;
  canvas.ondblclick = () => {
    if (!mode) canvas.requestPointerLock()?.catch(() => {});
  };
  onmousemove = (e) => {
    if (!mode && (document.pointerLockElement || e.buttons === 1)) {
      s.a -= e.movementX * 0.003 * settings.sensitivity;
      pitch = clamp(
        pitch + e.movementY * 0.003 * settings.sensitivity,
        -1.15,
        1.22,
      );
      orbit = 2.3;
    }
  };
  onwheel = (e) => {
    if (photo) {
      cam.fov = zoom = clamp(zoom + e.deltaY * 0.044, 22, 100);
      cam.updateProjectionMatrix();
    }
  };
  onkeydown = (e) => {
    if (e.code === "Tab") e.preventDefault();
    if (e.repeat) return;
    if (e.code === "KeyK") {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else {
        document.documentElement.requestFullscreen().catch(() => {});
      }
      return;
    }
    if (mode) {
      if (
        e.code === "Escape" ||
        (mode === "map" && e.code === "KeyM") ||
        (mode === "inventory" && e.code === "Tab")
      ) {
        if (mode === "title") return;
        if (["controls", "credits", "settings", "confirm"].includes(mode))
          back();
        else close();
      }
      return;
    }
    keys.add(e.code);
    if (e.code === "Escape") {
      if (photo) togglePhoto();
      else pause();
      return;
    }
    if (e.code === "KeyP") return togglePhoto();
    if (e.code === "KeyU") {
      hide = !hide;
      hud.hidden = hide;
    }
    if (photo) {
      if (e.code === "Enter") {
        renderer.render(scene, cam);
        let a = document.createElement("a");
        a.href = canvas.toDataURL();
        a.download = "Kabul-2018.png";
        a.click();
      }
      return;
    }
    switch (e.code) {
      case "KeyE":
        context()[1]();
        break;
      case "KeyF":
        enter();
        break;
      case "KeyJ":
        s.job = "";
        s.target = -1;
        notify("Off duty");
        break;
      case "KeyM":
        fullMap();
        break;
      case "Tab":
        inventory();
        break;
      case "KeyL":
        lights = !lights;
        break;
      case "KeyH":
        if (s.drive >= 0) {
          sample("horn");
        }
        break;
      case "KeyR":
        recover();
        break;
      case "KeyV":
        first = !first;
        pitch = first ? 0 : 0.16;
        break;
      case "KeyC":
        wide = !wide;
        first = false;
        break;
      case "Space":
        if (!sit && s.drive < 0 && pos().y <= ground(pos().x, pos().z) + 0.09)
          vy = 4.8;
    }
  };
  window.addEventListener("pagehide", () => save(true));
  function step(dt: number) {
    let p = pos(),
      obj = active(),
      f = +keys.has("KeyW") - +keys.has("KeyS"),
      side = +keys.has("KeyD") - +keys.has("KeyA"),
      a = s.a;
    prev.copy(p);
    if (photo) {
      let delta = cam
        .getWorldDirection(new T.Vector3())
        .multiplyScalar(f)
        .add(
          new T.Vector3(
            Math.cos(a) * side,
            +keys.has("KeyE") - +keys.has("KeyQ"),
            -Math.sin(a) * side,
          ),
        )
        .multiplyScalar(dt * 7);
      let next = fly.clone().add(delta);
      if (
        dist(next, p) < 34 &&
        next.y > ground(next.x, next.z) + 0.2 &&
        next.y < p.y + 28 &&
        !blocked(next.x, next.z, 0.14, next.y)
      )
        fly.copy(next);
      return;
    }
    s.minutes = (s.minutes + dt * 0.72) % 1440;
    autosave += dt;
    if (autosave > 22) {
      save(true);
      autosave = 0;
    }
    greet -= dt;

    orbit -= dt;
    if (sit) return;
    if (s.drive < 0) {
      const speed =
        keys.has("ShiftLeft") || keys.has("ShiftRight") ? 5.9 : 2.12;
      a = s.a -= side * dt * 2.13;
      let dir = new T.Vector3(0, 0, -f)
        .normalize()
        .applyAxisAngle(new T.Vector3(0, 1, 0), a);
      velocity.lerp(dir.multiplyScalar(speed), 0.17);
      v = velocity.length();
      obj.rotation.y = a;
      let x = p.x + velocity.x * dt,
        z = p.z + velocity.z * dt;
      if (v > 4 && tip(x, z, 0.31, velocity.x / v, velocity.z / v, v))
        velocity.multiplyScalar(0.16);
      if (valid(x, p.z) && walkClear(p, x, p.z, elapsed)) p.x = x;
      else velocity.x = 0;
      if (valid(p.x, z) && walkClear(p, p.x, z, elapsed)) p.z = z;
      else velocity.z = 0;
      v = velocity.length();
      vy -= dt * 13;
      p.y += vy * dt;
      let floor = ground(p.x, p.z) + 0.067;
      if (p.y <= floor) {
        p.y = floor;
        vy = 0;
      }
    } else {
      let data = s.cars[s.drive],
        angle = obj.rotation.y,
        road =
          roads.some((x) => Math.abs(x - p.x) < 5) ||
          cross.some((z) => Math.abs(z - p.z) < 5);
      braking = keys.has("Space") || f * v < -0.2;
      steer += ((-side * 0.58) / (1 + Math.abs(v) * 0.054) - steer) * 0.128;
      let accel =
        f * v < 0
          ? 9
          : data.fuel > 0
            ? 5.35 * (0.46 + 0.0054 * data.health)
            : 0;
      let slope = p.z < -247 ? Math.cos(angle) * 2.76 : 0;
      v +=
        dt *
        (f * accel -
          v * (road ? 0.194 : 0.626) -
          (f || Math.abs(v) > 1 ? slope : 0));
      v = clamp(v, -6.6, 20);
      v -=
        Math.sign(v) *
        Math.min(Math.abs(v), dt * (keys.has("Space") ? 14 : 0.47));
      angle += (Math.tan(steer) * v * dt) / 2.65;
      let diff = angle - heading;
      heading +=
        Math.atan2(Math.sin(diff), Math.cos(diff)) *
        (keys.has("Space") ? 0.064 : 0.34);
      let x = p.x - Math.sin(heading) * v * dt,
        z = p.z - Math.cos(heading) * v * dt;
      let ok = true;
      for (let u of [-1.32, 0, 1.32]) {
        let X = x + Math.sin(angle) * u,
          Z = z + Math.cos(angle) * u;
        if (
          tip(
            X,
            Z,
            0.89,
            -Math.sin(heading) * Math.sign(v),
            -Math.cos(heading) * Math.sign(v),
            Math.abs(v),
          )
        )
          v *= 0.68;
        if (
          blocked(X, Z, 0.89) ||
          (Math.abs(Z - 96) < 11 && Math.abs(X - 60) < 3)
        )
          ok = false;
      }
      if (ok) {
        p.set(x, ground(x, z) + 0.028, z);
        obj.rotation.y = angle;
        obj.rotation.x +=
          (Math.atan(
            (ground(x - Math.sin(angle), z - Math.cos(angle)) -
              ground(x + Math.sin(angle), z + Math.cos(angle))) /
              2,
          ) -
            obj.rotation.x) *
          0.12;
      } else {
        if (Math.abs(v) > 2) {
          sample("crash", p, 1, 0.72);
          data.health = Math.max(0, data.health - Math.abs(v) * 0.46);
        }
        v *= -0.16;
        heading = obj.rotation.y;
      }
      if (side) orbit = 0;
      if (orbit <= 0)
        s.a +=
          Math.atan2(
            Math.sin(obj.rotation.y - s.a),
            Math.cos(obj.rotation.y - s.a),
          ) * (first ? 0.38 : 0.164);
      data.fuel = Math.max(0, data.fuel - Math.abs(v) * dt * 0.016);
    }
  }
  const pools = Array.from({ length: 3 }, () => {
    let l = new T.PointLight(0xffb664, 0, 14, 1.5);
    scene.add(l);
    return l;
  });
  function lighting(t: number) {
    let a = (Math.PI * (s.minutes / 60 - 6)) / 12,
      alt = Math.sin(a);
    day = clamp((alt + 0.14) * 3.2, 0.016, 1);
    let gold = clamp(1 - Math.abs(alt) * 3, 0, 1);
    sun.intensity = Math.max(0, Math.min(3.05, alt * 8 + 0.47));
    sky.intensity = 0.27 + 0.55 * day + 0.32 * gold;
    scene.environmentIntensity = 0.052 + 0.37 * day;
    sun.color.set("#ffe3bc").lerp(new T.Color("#ff9961"), gold);
    sky.color.set("#8394d1").lerp(new T.Color("#fff9f3"), day);
    let bg = scene.background as T.Color;
    bg.set("#10213b")
      .lerp(new T.Color("#81c4e9"), day)
      .lerp(new T.Color("#fa9868"), gold * 0.87);
    scene
      .fog!.color.set("#182448")
      .lerp(new T.Color("#e3d9d1"), day)
      .lerp(new T.Color("#ee9662"), gold);
    sun.position
      .copy(pos())
      .add(new T.Vector3(-Math.cos(a) * 31, Math.max(1, alt * 79), 21));
    sun.target.position.copy(pos());
    mats.lamp.emissive.set("#ffbf69").multiplyScalar(1.63 * (1 - day));
    for (let i = 0; i < 3; i++) {
      let q = pools[i];
      q.position.set(
        i === 1 ? -8.41 : 3.54,
        i === 1 ? 2.48 : 5.83,
        i === 1 ? -2 : i === 0 ? -8 : 16,
      );
      q.intensity = (1 - day) * (i === 1 ? 11 : 26);
    }
    skyColors(pos(), day, alt);
    animateWorld(t);
  }
  function drawHUD() {
    if (mode || hide || photo) return;
    let p = pos(),
      i = points.reduce(
        (a, q, j) => (dist(q, p) < dist(points[a], p) ? j : a),
        0,
      ),
      q = points[i];
    if (dist(q, p) < 12 && !s.found.includes(i)) {
      s.found.push(i);
      if (i > 1) notify(q.name + " discovered");
    }
    if (manual >= 0 && dist(p, points[manual]) < 6) manual = -1;
    let target = points[s.job ? s.target : manual],
      hr = Math.floor(s.minutes / 60);
    $("status").innerHTML =
      "<b>" +
      s.cash +
      " AFN</b> &nbsp; · &nbsp; " +
      (hr % 12 || 12) +
      ":" +
      String(Math.floor(s.minutes % 60)).padStart(2, "0") +
      (hr >= 12 ? " PM" : " AM");
    let label = context()[0],
      n = nearest();
    $("prompt").innerHTML = [
      label ? "<kbd>E</kbd> " + label : "",
      s.drive >= 0
        ? "<kbd>F</kbd> Exit"
        : n >= 0 && !sit
          ? "<kbd>F</kbd> " + (n ? "Sedan" : "Taxi")
          : "",
    ]
      .filter(Boolean)
      .join(" &nbsp; ");
    $("job").innerHTML = target
      ? "<b>" +
        (s.job || "Route") +
        "</b> · " +
        target.name +
        " · " +
        Math.round(dist(target, p)) +
        " m" +
        (s.job ? " &nbsp; J ×" : "")
      : "<b>M</b> &nbsp; " + (i === 1 ? "Mandawi Bazaar" : q.name);
    let d = s.cars[s.drive];
    $("speed").innerHTML = d
      ? "<b>" +
        Math.round(Math.abs(v) * 3.6) +
        " km/h</b> &nbsp; Fuel " +
        Math.ceil(d.fuel) +
        "% &nbsp; " +
        Math.ceil(d.health) +
        "% health"
      : "";
    map($<HTMLCanvasElement>("mini"), p, s.a, target);
    $("pin").textContent = "";
    if (target) {
      let pt = new T.Vector3(
        target.x,
        ground(target.x, target.z) + 3,
        target.z,
      ).project(cam);
      $("pin").textContent = pt.z > 1 ? "↶" : "◆";
      $("pin").style.left = clamp(50 + pt.x * 50, 5, 95) + "%";
      $("pin").style.top = clamp(50 - pt.y * 50, 17, 78) + "%";
    }
  }
  let last = performance.now(),
    acc = 0,
    frames = 0,
    measure = 0,
    fps = 0;
  function frame(now: number) {
    let dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    let playing = !mode || !begun;
    if (playing) {
      elapsed += dt;
      if (begun) {
        acc += dt;
        while (acc >= 1 / 60) {
          step(1 / 60);
          let hit = physics.tick(
            1 / 60,
            elapsed,
            pos(),
            s.drive,
            v,
            s.a,
            day < 0.42,
            !photo && !sit,
          );
          v = hit.v;
          if (s.drive >= 0) {
            const car = s.cars[s.drive];
            car.health = Math.max(0, car.health - hit.damage);
          }
          acc -= 1 / 60;
        }
      }
      let p = pos(),
        drive = s.drive >= 0;
      hero.root.visible = !drive && (!first || photo);
      hero.bag.visible =
        s.job === "Delivery" || Object.values(s.items).some((n) => n > 0);
      hero.animate(elapsed, dt, drive ? 0 : v, sit, greet > 0);
      hero.root.children[0].position.y = sit ? -0.31 : 0;
      rider.root.visible = s.job === "Passenger" || s.job === "Pickup";
      if (s.job === "Passenger") {
        let car = cars[0].root;
        rider.root.position
          .set(0.389, -0.371, 0.67)
          .applyAxisAngle(new T.Vector3(0, 1, 0), car.rotation.y)
          .add(car.position);
        rider.root.rotation.y = car.rotation.y;
      } else if (s.job === "Pickup") {
        let q = points[s.target];
        rider.root.position.set(q.x, 0.065, q.z);
      }
      rider.animate(elapsed, dt, 0, s.job === "Passenger");
      cars.forEach((c, i) => {
        drivers[i].visible =
          (i === 0 && s.drive !== 0) || (s.drive === i && (!first || photo));
        c.update(
          s.drive === i ? v : 0,
          s.drive === i ? steer : 0,
          dt,
          s.drive === i && braking,
          s.drive === i && lights,
        );
        c.light.position
          .set(0, 0.92, -2)
          .applyQuaternion(c.root.quaternion)
          .add(c.root.position);
        c.light.target.position
          .set(0, 0, -15)
          .applyQuaternion(c.root.quaternion)
          .add(c.root.position);
      });
      lighting(elapsed);
      let target = prev.clone().lerp(p, acc * 60);
      follow.lerp(target, 1 - Math.exp(-dt * 20));
      if (!begun) {
        cam.position.set(-6.94 + Math.sin(elapsed * 0.135) * 0.37, 1.64, 5.24);
        cam.lookAt(-3.53, 1.65, -6);
      } else if (photo) camera(fly, s.a, pitch, 0);
      else if (first) {
        let head = drive
          ? new T.Vector3(-0.418, 1.246, -0.511).applyQuaternion(
              active().quaternion,
            )
          : new T.Vector3(0, 1.61, 0);
        camera(head.add(p), s.a, pitch, 0);
      } else
        camera(
          follow
            .clone()
            .add(new T.Vector3(0, sit ? 1.13 : drive ? 1.62 : 1.46, 0)),
          s.a,
          pitch,
          (drive ? 7.35 : 3.72) * (wide ? 1.4 : 1),
        );
      for (let n of people)
        if (
          !photo &&
          n.root.visible &&
          dist(n.root.position, cam.position) < 1.4
        )
          n.root.visible = false;
      for (const c of carts)
        c.root.visible = dist(cam.position, c.root.position) < 52;
      batch(true);
      cull(p.x, p.z);
      renderer.render(scene, cam);
      if (frames % 4 === 0) drawHUD();
    }
    let near = traffic.reduce((a, c) =>
      dist(c.root.position, pos()) < dist(a.root.position, pos()) ? c : a,
    ).root.position;
    sound(
      dt,
      v,
      s.drive >= 0,
      Math.max(0, 1 - Math.abs(pos().z - 96) / 22),
      Math.max(0, 1 - dist(pos(), near) / 35),
      (near.x - pos().x) / 10,
      braking && s.drive >= 0 && Math.abs(v) > 5,
      !!mode,
    );
    frames++;
    if (now - measure > 2500) {
      fps = (frames * 1000) / (now - measure);
      if (begun && !mode && fps < 28 && scale > 0.65) {
        scale = Math.max(0.62, scale - 0.13);
        resize(scale);
      }
      measure = now;
      frames = 0;
    }
    requestAnimationFrame(frame);
  }
  if (import.meta.env.DEV)
    Object.assign(window, {
      qa: {
        cars,
        carts,
        events,
        state: () => ({
          ...s,
          p: pos().toArray(),
          v,
          fps,
          draws: renderer.info.render.calls,
          triangles: renderer.info.render.triangles,
        }),
        warp(x: number, z: number, a = 0, time = 990) {
          s.a = a;
          s.minutes = time;
          pos().set(x, ground(x, z) + 0.07, z);
          active().rotation.y = a;
          heading = a;
          prev.copy(pos());
          follow.copy(pos());
          v = vy = 0;
          velocity.setScalar(0);
          pitch = 0.14;
        },
        points,
        people,
        traffic,
      },
    });
  title();
  frame(last);
}
init().catch((e) => {
  ui.textContent = "Unable to load Kabul. " + e.message;
  console.error(e);
});
