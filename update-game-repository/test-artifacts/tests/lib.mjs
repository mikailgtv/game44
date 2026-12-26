import { chromium } from "playwright-core";
import fs from "fs";
const exe = fs.readdirSync(process.env.HOME + "/.cache/ms-playwright").filter(d => d.startsWith("chromium_headless_shell"))[0];
export const EXE = `${process.env.HOME}/.cache/ms-playwright/${exe}/chrome-headless-shell-linux64/chrome-headless-shell`;
export const URL_ = "file:///home/user/sandbox/dist/index.html";
export const OUT = "/home/user/sandbox/test-artifacts/screens/";
export async function open(hash = "#test", w = 1280, h = 720) {
  const browser = await chromium.launch({ executablePath: EXE, args: ["--use-gl=swiftshader", "--no-sandbox"] });
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push("pageerror: " + e.message));
  page.on("console", m => { if (m.type() === "error") errors.push("console: " + m.text()); });
  await page.goto(URL_ + hash);
  await page.waitForTimeout(800);
  return { browser, ctx, page, errors };
}
export const shot = (page, name) => page.screenshot({ path: OUT + name + ".png" });
