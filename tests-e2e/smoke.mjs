// A quick walk through the real site in a real browser. It runs against a started server:
//   npm run build && npm start      (in one terminal)
//   BASE_URL=http://localhost:3000 node tests-e2e/smoke.mjs
// It needs the "playwright" package and its Chromium (npx playwright install chromium).
import { chromium } from "playwright";

const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
let failed = 0;
const problems = [];

async function check(name, fn) {
  try {
    await fn();
    console.log(`ok   ${name}`);
  } catch (err) {
    failed++;
    console.log(`FAIL ${name}\n     ${err instanceof Error ? err.message : err}`);
  }
}
const expect = (cond, message) => {
  if (!cond) throw new Error(message);
};

// a headless browser in CI has no GPU, and Vercel's scripts do not exist on a local server: neither is a bug
const harmless = (text) => /webgl|_vercel|report only|favicon|net::ERR_ABORTED/i.test(text);

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await context.newPage();
page.on("pageerror", (e) => !harmless(String(e)) && problems.push(`uncaught: ${e}`));

await check("home page loads in English", async () => {
  const res = await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  expect(res && res.status() === 200, `status ${res?.status()}`);
  expect((await page.title()).includes("Lamina"), `title was "${await page.title()}"`);
  expect(await page.locator("main#top").count() === 1, "main#top is missing");
  expect((await page.getAttribute("html", "lang")) === "en", "html lang is not en");
});

await check("Arabic is right to left and Bengali has its own language", async () => {
  await page.goto(`${BASE}/ar`, { waitUntil: "domcontentloaded" });
  expect((await page.getAttribute("html", "dir")) === "rtl", "Arabic is not rtl");
  await page.goto(`${BASE}/bn`, { waitUntil: "domcontentloaded" });
  expect((await page.getAttribute("html", "lang")) === "bn", "html lang is not bn");
});

await check("an animal page opens and an unknown one is a 404", async () => {
  const res = await page.goto(`${BASE}/species/blobfish`, { waitUntil: "domcontentloaded" });
  expect(res && res.status() === 200, `status ${res?.status()}`);
  expect((await page.locator("h1").first().innerText()).toLowerCase().includes("blobfish"), "h1 is not the animal");
  const missing = await page.goto(`${BASE}/species/nothing-here`, { waitUntil: "domcontentloaded" });
  expect(missing && missing.status() === 404, `status ${missing?.status()}`);
});

await check("search opens with / and finds an animal", async () => {
  await page.goto(`${BASE}/`, { waitUntil: "load" });
  await page.waitForTimeout(1500); // the search code loads a moment after the page
  await page.keyboard.press("/");
  const box = page.getByRole("dialog");
  await box.waitFor({ state: "visible", timeout: 8000 });
  await page.keyboard.type("shark");
  await page.getByRole("option").first().waitFor({ state: "visible", timeout: 5000 });
  await page.keyboard.press("Escape");
  await box.waitFor({ state: "hidden", timeout: 5000 });
});

await check("sitemap, robots and manifest are served", async () => {
  const sitemap = await page.request.get(`${BASE}/sitemap.xml`);
  expect(sitemap.ok() && (await sitemap.text()).includes("/species/blobfish"), "sitemap has no animal pages");
  expect((await page.request.get(`${BASE}/robots.txt`)).ok(), "robots.txt failed");
  expect((await page.request.get(`${BASE}/manifest.webmanifest`)).ok(), "manifest failed");
});

await check("a phone does not scroll sideways", async () => {
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p = await phone.newPage();
  await p.goto(`${BASE}/`, { waitUntil: "load" });
  await p.waitForTimeout(1500);
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  await phone.close();
  expect(wide <= 1, `the page is ${wide}px wider than the screen`);
});

await check("no uncaught errors on the way", async () => {
  expect(problems.length === 0, problems.join("; "));
});

await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : "\nall checks passed");
process.exit(failed ? 1 : 0);
