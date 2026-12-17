import { chromium } from "playwright";
import { createServer } from "vite";
import assert from "node:assert/strict";
const s = await createServer({ server: { host: "127.0.0.1", port: 5267 } });
await s.listen();
let b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  let p = await b.newPage({ viewport: { width: 1000, height: 620 } });
  const errors = [];
  p.on("pageerror", (e) => {
    console.error(e.message.slice(0, 180));
    errors.push(e);
  });
  p.on("console", (m) => {
    if (m.text().includes("Audio unavailable")) errors.push(m.text());
  });
  await p.goto(s.resolvedUrls.local[0]);
  await p.getByRole("button", { name: "New Game" }).click();
  const wait = (ms) => p.waitForTimeout(ms),
    hold = async (k, ms) => {
      await p.keyboard.down(k);
      await wait(ms);
      await p.keyboard.up(k);
    };
  const until = (f) => p.waitForFunction(f, null, { timeout: 8500 }),
    events = () => p.evaluate(() => qa.events);
  await until(() => qa.events.includes("taxi"));
  await hold("a", 360);
  assert.ok(await p.evaluate(() => qa.state().a > 0.1));
  await p.evaluate(() => {
    qa.warp(0, -75);
    qa.people[82].root.position.set(0, 0, -77);
  });
  await until(() => qa.events.includes("greeting"));
  await hold("w", 1350);
  assert.ok(await p.evaluate(() => qa.state().p[2] >= -76.36));
  assert.equal((await events()).filter((x) => x === "bump").length, 1);
  await hold("s", 500);
  await hold("w", 1020);
  await until(() => qa.events.includes("twice"));
  await p.evaluate(() => {
    qa.warp(0, -80);
    qa.people[9].root.position.set(0, 0, -81.2);
  });
  await hold("w", 680);
  assert.ok(await p.evaluate(() => qa.people[9].contact));
  assert.equal((await events()).filter((x) => x === "bump").length, 1);
  console.log("walking", await events());
  await p.evaluate(() => {
    qa.warp(-6, -1);
    qa.people[82].root.position.set(0, 0, -105);
  });
  await p.keyboard.press("f");
  await wait(250);
  await p.keyboard.press("h");
  await p.evaluate(() => {
    qa.warp(0, -60);
    qa.cars[1].root.position.set(0, 0, -74);
  });
  await p.keyboard.down("w");
  await until(() => qa.cars[1].root.position.z < -74.2);
  await p.keyboard.up("w");
  await hold("Space", 750);
  console.log("vehicles", await events());
  for (let id of ["crash", "horn", "impatient", "ignition"])
    assert.ok((await events()).includes(id), id);
  await p.evaluate(() => {
    qa.warp(0, -112);
    qa.people[82].root.position.set(0, 0, -126);
    qa.people[83].root.position.set(3, 0, -126);
  });
  await p.keyboard.down("w");
  await until(() => qa.people[82].dead);
  await p.keyboard.up("w");
  await hold("Space", 970);
  assert.ok(
    await p.evaluate(
      () => qa.people[83].attention > 0 && qa.people[82].fallen > 0.6,
    ),
  );
  console.log("fall and attention passed");
  await p.evaluate(() => {
    qa.warp(-3, -6, Math.PI / 2);
    for (let n of qa.people)
      if (Math.abs(n.root.position.z + 6) < 4 && n.root.position.x < 0)
        n.root.position.z -= 9;
    window.loadFruit = qa.carts[1].root.children.filter((o) =>
      o.userData.key?.startsWith("apple:"),
    );
  });
  await p.keyboard.down("w");
  await until(() => qa.carts[1].spilled).catch(async (e) => {
    console.log(await p.evaluate(() => qa.state()));
    throw e;
  });
  await p.keyboard.up("w");
  await hold("Space", 620);
  await p.evaluate(() => qa.warp(-3, -6, Math.PI / 2));
  await wait(1600);
  console.log(
    "cart",
    await p.evaluate(() => [
      qa.carts[1].root.position.toArray(),
      qa.carts[1].root.quaternion.toArray(),
      loadFruit.filter((m) => m.position.y < 0.3).length,
      qa.events,
    ]),
  );
  await p.evaluate(() => qa.warp(0, 0));
  await p.keyboard.press("f");
  await wait(300);
  await p.keyboard.press("v");
  await p.evaluate(() => qa.warp(-5.3, -4.7, 1.28));
  await p.mouse.move(400, 220);
  await p.mouse.down();
  await p.mouse.move(400, 315, { steps: 5 });
  await p.mouse.up();
  await wait(400);
  await p.screenshot({ path: "screenshots/spill.jpg" });
  assert.ok(
    await p.evaluate(
      () => loadFruit.filter((m) => m.position.y < 0.3).length > 10,
    ),
  );
  assert.equal(errors.length, 0);
} finally {
  await b.close();
  await s.close();
}
