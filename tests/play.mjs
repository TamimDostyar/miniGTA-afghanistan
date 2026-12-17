import { chromium } from "playwright";
import { createServer } from "vite";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const server = await createServer({
  server: { host: "127.0.0.1", port: 5198 },
});
await server.listen();
const browser = await chromium.launch({
  channel: process.env.CHANNEL || "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  await mkdir("screenshots", { recursive: true });
  let p = await browser.newPage({ viewport: { width: 1100, height: 680 } }),
    errors = [];
  p.on("pageerror", (e) => {
    console.error(e);
    errors.push(e);
  });
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 200));
  });
  let wait = (ms) => p.waitForTimeout(ms),
    key = async (k) => {
      await p.keyboard.press(k);
      await wait(130);
    },
    shot = async (name) => {
      await wait(400);
      await p.screenshot({ path: "screenshots/" + name + ".jpg", quality: 91 });
      console.log(name);
    },
    click = async (text) =>
      p.getByRole("button", { name: text }).first().click({ timeout: 24000 }),
    state = () => p.evaluate(() => window.qa.state()),
    warp = async (...args) => {
      await p.evaluate((args) => window.qa.warp(...args), args);
      await wait(240);
    },
    hold = async (k, ms) => {
      await p.keyboard.down(k);
      await wait(ms);
      await p.keyboard.up(k);
      await wait(170);
    };
  await p.goto(server.resolvedUrls.local[0]);
  await p.waitForSelector("nav", { timeout: 24000 });
  await shot("menu");
  await click("New Game");
  await shot("start");
  await key("e");
  await click("Naan");
  assert.equal((await state()).cash, 1485);
  await key("e");
  await click("Take a delivery");
  await key("f");
  assert.equal((await state()).drive, 0);
  await shot("driving");
  await key("v");
  await shot("interior");
  await key("v");
  await hold("w", 1600);
  console.log(await state());
  assert.ok((await state()).p[2] > -0.9);
  await hold("a", 340);
  assert.ok(Math.abs((await state()).a - Math.PI) > 0.02);
  await hold("Space", 900);
  assert.ok(Math.abs((await state()).v) < 0.8);
  await hold("s", 900);
  assert.ok((await state()).v < 0);
  await key("r");

  let dest = await p.evaluate(() => window.qa.points[window.qa.state().target]);
  await warp(dest.x, dest.z);
  await key("e");
  assert.equal((await state()).cash, 1605);
  await key("e");
  if ((await state()).job !== "Pickup") {
    await key("Escape");
    await warp(0, 0);
    await key("e");
  }
  assert.equal((await state()).job, "Pickup");
  for (let j = 0; j < 2; j++) {
    let d = await p.evaluate(() => window.qa.points[window.qa.state().target]);
    await warp(d.x, d.z);
    await key("e");
  }
  assert.equal((await state()).jobs, 2);
  await warp(137, 19);
  await key("e");
  await click("Refuel");
  assert.equal((await state()).cars[0].fuel, 100);
  await warp(0, 105);
  await hold("w", 3750);
  assert.ok((await state()).p[2] < 86);
  await shot("bridge");
  await warp(0, -252);
  await hold("w", 1200);
  console.log("hill", (await state()).p);
  await key("r");
  await key("f");
  assert.equal((await state()).drive, -1);
  await warp(-8, -1.99, Math.PI / 2);
  await p.keyboard.down("Shift");
  await hold("w", 1250);
  await p.keyboard.up("Shift");
  assert.ok((await state()).p[0] < -11);
  await shot("bakery");
  await hold("w", 1650);
  assert.ok((await state()).p[0] > -17);
  await warp(4, 7);
  await key("f");
  assert.equal((await state()).drive, 1);
  await key("l");
  await key("h");
  await key("f");
  await warp(98, -67);
  await key("e");
  await click("Sit down");
  await key("e");
  await warp(-7, 2);
  await p.keyboard.down("Shift");
  await hold("w", 800);
  await p.keyboard.up("Shift");
  assert.ok((await state()).p[2] < 1.95);
  await key("Space");
  assert.ok((await state()).p[1] > 0.1);
  await p.mouse.move(300, 300);
  await p.mouse.down();
  await p.mouse.move(440, 330);
  await p.mouse.up();
  assert.ok(Math.abs((await state()).a) > 0.1);
  await key("m");
  await shot("map");
  await key("m");
  await key("Tab");
  await key("Tab");
  for (let [name, ...loc] of [
    ["bazaar", -6.7, -8, 0],
    ["road", 2, 28, 0.04],
    ["river", 59, 85, -2.15],
    ["residential", -128, 5, 1.57],
    ["home", -141, 6, 0.43],
    ["mosque", -91, -75, 0],
    ["hillside", 0, -280, Math.PI],
    ["sunset", -5, 17, -0.14, 1060],
    ["night", -7, 2, -0.16, 1280],
  ]) {
    await warp(...loc);
    await shot(name);
  }
  await warp(-142, 5);
  await key("e");
  await click("Change clothes");
  await key("Escape");
  await click("Settings");
  await p.selectOption("#quality", "1");
  await click("Back");
  await click("Save game");
  await p.reload();
  await click("Continue");
  assert.equal((await state()).jobs, 2);
  assert.equal((await state()).clothes, 1);
  await key("p");
  let download = p.waitForEvent("download", { timeout: 24000 });
  await key("Enter");
  await download;
  await key("p");
  console.log("saved", await state());
  await key("Escape");
  await click("Save and return to title");
  await p.evaluate(() => (localStorage.kabul2018 = "broken"));
  await p.reload();
  await p.waitForSelector("nav");
  assert.equal(
    await p.getByRole("button", { name: "Continue" }).isDisabled(),
    true,
  );
  assert.equal(errors.length, 0);
} finally {
  await browser.close();
  await server.close();
}
