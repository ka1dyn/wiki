/**
 * Before-redesign record: saves full-page screenshots to e2e/__before-redesign__/.
 * Not an assertion. Run it only when needed with `npm run test:baseline`.
 */
import { test, type Page } from "@playwright/test";
import * as c from "./content";

const OUT = "e2e/__before-redesign__";

const pages: [string, string][] = [
  ["home", "/"],
  ["published", "/blog/published"],
  ["daily", "/blog/daily"],
  ["series", "/blog/series"],
  ["post", c.postUrl(c.published.find((s) => /^#{1,2}\s/m.test(c.posts[s].content)) ?? c.published[0])],
];

/** Scroll to the bottom and back so the IntersectionObserver-driven card animations finish */
async function revealAll(page: Page) {
  await page.evaluate(async () => {
    const step = window.innerHeight / 2;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1500);
}

for (const [name, url] of pages) {
  test(`baseline: ${name}`, async ({ page }, info) => {
    await page.goto(url);
    await revealAll(page);
    // The home typing effect (TextType) takes about 6 seconds to finish
    if (name === "home") await page.waitForTimeout(6000);
    await page.screenshot({
      path: `${OUT}/${info.project.name.replace("baseline-", "")}-${name}.png`,
      fullPage: true,
      animations: "disabled",
      scale: "css",
    });
  });
}

test("baseline: sidebar open", async ({ page }, info) => {
  await page.goto("/");
  await page.locator("header svg").first().click();
  await page.waitForTimeout(800);
  await page.screenshot({
    path: `${OUT}/${info.project.name.replace("baseline-", "")}-sidebar.png`,
    animations: "disabled",
    scale: "css",
  });
});
