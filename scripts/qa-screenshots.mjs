import { chromium, devices } from "playwright";
import path from "node:path";
import fs from "node:fs";

const BASE = process.env.BASE_URL || "http://localhost:3010";
const OUT = process.env.OUT_DIR || path.resolve(
  process.env.HOME,
  ".local/state/cursor/agent-stores/cursor_agent_stores/bc-6c4598d0-abc0-48af-9b21-2e8563dce5ee/files/media/alex-portfolio",
);

fs.mkdirSync(OUT, { recursive: true });

async function fullPage(page, file) {
  await page.waitForTimeout(600);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);
  const target = path.join(OUT, file);
  await page.screenshot({ path: target, fullPage: true });
  console.log("saved", target);
}

async function setTheme(page, theme) {
  await page.evaluate((t) => {
    localStorage.setItem("ak-theme", t);
    document.documentElement.setAttribute("data-theme", t);
    document.documentElement.style.colorScheme = t;
  }, theme);
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(400);
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const desktop = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await desktop.newPage();
  await page.goto(BASE, { waitUntil: "networkidle" });

  await setTheme(page, "dark");
  await fullPage(page, "built-dark.png");

  // open first work item dialog
  await page.locator('button[aria-label^="Play"]').first().click();
  await page.waitForSelector("dialog[open]");
  await page.screenshot({
    path: path.join(OUT, "built-dark-video-open.png"),
    fullPage: false,
  });
  console.log("saved video open");
  await page.locator('button[aria-label="Close video"]').click();
  await page.waitForTimeout(300);

  await setTheme(page, "light");
  await fullPage(page, "built-light.png");

  // mobile
  const mobile = await browser.newContext({
    ...devices["iPhone 13"],
  });
  const mpage = await mobile.newPage();
  await mpage.goto(BASE, { waitUntil: "networkidle" });
  await setTheme(mpage, "dark");
  await fullPage(mpage, "built-dark-mobile.png");
  await setTheme(mpage, "light");
  await fullPage(mpage, "built-light-mobile.png");

  // theme persistence
  await setTheme(mpage, "light");
  await mpage.reload({ waitUntil: "networkidle" });
  const persisted = await mpage.evaluate(
    () => document.documentElement.getAttribute("data-theme"),
  );
  console.log("persisted theme after reload:", persisted);

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
