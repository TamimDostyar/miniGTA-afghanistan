import { chromium } from "playwright";
import { createServer } from "vite";
let s = await createServer({ server: { host: "127.0.0.1", port: 5225 } });
await s.listen();
let b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  let p = await b.newPage({ viewport: { width: 1100, height: 680 } });
  p.on("pageerror", (e) => console.log(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 400));
  });
  await p.goto(s.resolvedUrls.local[0]);
  await p.getByRole("button", { name: "New Game" }).click({ timeout: 18000 });
  async function capture(n) {
    await p.waitForTimeout(700);
    await p.screenshot({ path: "screenshots/" + n + ".jpg", quality: 94 });
  }
  await capture("street");
  await p.keyboard.press("v");
  for (let [name, x, z, a] of [
    ["portrait", -7.8, -6, 1.57],
    ["car", -1, 3, 0.63],
    ["market", -6, 6, 0.38],
    ["veil", -4.1, -5.45, 1.57],
    ["scarf", 4, -1.5, -1.57],
  ]) {
    await p.evaluate(([x, z, a]) => window.qa.warp(x, z, a), [x, z, a]);
    await capture(name);
  }
  console.log(await p.evaluate(() => window.qa.state()));
} finally {
  await b.close();
  await s.close();
}
