import { preview } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 5194 } });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.goto(server.resolvedUrls.local[0]);
  await page.getByRole("button", { name: "New Game" }).click();
  await page.waitForSelector("#prompt");
  await page.keyboard.press("f");
  await page.waitForSelector("#speed:not(:empty)");
  assert.equal(await page.evaluate(() => typeof window.qa), "undefined");
  assert.deepEqual(errors, []);
  console.log("Production startup, resources, new game and taxi entry passed");
} finally {
  await browser.close();
  server.httpServer.close();
}
