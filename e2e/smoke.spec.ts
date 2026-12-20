/**
 * Smoke tests that pin down current behavior before the redesign.
 *
 * Principles
 * - Locate elements by role, text, and href, not CSS classes or component structure, so the tests survive the redesign.
 * - Expected values come from src/generated data (e2e/content.ts), so adding a post does not break tests.
 * - Known bugs (audit P1) are skipped with a reason; remove the skip when the bug is fixed.
 */
import { test as base, expect, type Locator, type Page } from "@playwright/test";
import * as c from "./content";

// Fail any test that hits an uncaught exception or console.error
const test = base.extend<{ runtimeErrors: string[] }>({
  runtimeErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
      });
      await use(errors);
      expect(errors, "page runtime errors").toEqual([]);
    },
    { auto: true },
  ],
});

const NON_POST = new Set(["/blog/published", "/blog/daily", "/blog/series"]);

/** Post detail links inside scope, as decoded paths */
async function postLinks(scope: Locator): Promise<string[]> {
  const paths = await scope
    .locator("a[href^='/blog/']")
    .evaluateAll((as) =>
      as.map((a) => decodeURIComponent(new URL((a as HTMLAnchorElement).href).pathname)),
    );
  return [...new Set(paths.filter((p) => !NON_POST.has(p)))];
}

const sorted = (xs: string[]) => [...xs].sort();
const expectedPaths = (slugs: string[]) => sorted(slugs.map(c.postPath));

/** Post title (h1). Uses textContent because CSS pseudo-element emoji can end up in the accessible name */
const titleHeading = (page: Page, title: string) =>
  page.locator("h1").filter({ hasText: title }).first();

/**
 * Open the sidebar menu.
 * Today the trigger is an svg inside the header (audit P1 #4). Once phase 3 turns it into a button, the first branch is used.
 */
async function openMenu(page: Page) {
  const button = page.getByRole("button", { name: /^메모\s*\d|메뉴|menu|사이드바|navigation/i });
  if (await button.count()) await button.first().click();
  else await page.locator("header svg").first().click();
}

const PER_PAGE = 10;

test.describe("all pages render", () => {
  const routes = [
    ["home", "/"],
    ["published list", "/blog/published"],
    ["daily list", "/blog/daily"],
    ["post detail", c.postUrl(c.published[0])],
    ["daily detail", c.postUrl(c.dailySlugs[0])],
  ] as const;

  for (const [name, url] of routes) {
    test(`${name} (${decodeURIComponent(url)})`, async ({ page }) => {
      const res = await page.goto(url);
      expect(res?.ok()).toBe(true);
      await expect(page.locator("h1").first()).toBeVisible();
    });
  }
});

test.describe("home", () => {
  test("shows the site name, latest posts, and recommended posts", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Kaidyn Wiki" })).toBeVisible();

    const links = await postLinks(page.getByRole("main"));
    // Recent posts exclude recommended posts so the two sections don't repeat
    const recent = c.published.filter((s) => !c.recommended.slice(0, 4).includes(s));
    for (const slug of recent.slice(0, 3)) expect(links).toContain(c.postPath(slug));
    for (const slug of c.recommended.slice(0, 4)) expect(links).toContain(c.postPath(slug));
  });

  test("a series chip filters the published list to that series", async ({ page }) => {
    const [name, slugs] = Object.entries(c.seriesMap).sort((a, b) => b[1].length - a[1].length)[0];

    // The home hero no longer has series chips; the series filter lives on the published list
    await page.goto("/blog/published");
    await page
      .getByRole("main")
      .locator(`a[href*="series=${name}"], a[href*="series=${encodeURIComponent(name)}"]`)
      .first()
      .click();

    await expect.poll(() => new URL(page.url()).searchParams.get("series")).toBe(name);
    await expect
      .poll(async () => sorted(await postLinks(page.getByRole("main"))))
      .toEqual(expectedPaths(slugs.slice(0, PER_PAGE)));
  });
});

test.describe("published list", () => {
  test("all published posts are reachable across pagination", async ({ page }) => {
    await page.goto("/blog/published");
    const main = page.getByRole("main");

    // Page 1 = the newest posts
    await expect
      .poll(async () => sorted(await postLinks(main)))
      .toEqual(expectedPaths(c.published.slice(0, PER_PAGE)));

    const seen = new Set(await postLinks(main));
    const pages = Math.ceil(c.published.length / PER_PAGE);
    for (let n = 2; n <= pages; n++) {
      const label = String(n);
      await page
        .getByRole("button", { name: label, exact: true })
        .or(page.getByRole("link", { name: label, exact: true }))
        .first()
        .click();
      const expected = expectedPaths(c.published.slice((n - 1) * PER_PAGE, n * PER_PAGE));
      await expect.poll(async () => sorted(await postLinks(main))).toEqual(expected);
      expected.forEach((p) => seen.add(p));
    }
    expect(sorted([...seen])).toEqual(expectedPaths(c.published));
  });

  test("series and category query parameters filter the list", async ({ page }) => {
    const cases: [string, string[]][] = [
      ...Object.entries(c.seriesMap).map(
        ([name, slugs]) => [`series=${encodeURIComponent(name)}`, slugs] as [string, string[]],
      ),
      [`category=${encodeURIComponent("추천")}`, c.recommended],
    ];
    const categories = [...new Set(c.published.map((s) => c.posts[s].front.category))];
    for (const cat of categories) {
      cases.push([
        `category=${encodeURIComponent(cat)}`,
        c.published.filter((s) => c.posts[s].front.category === cat),
      ]);
    }

    for (const [query, slugs] of cases) {
      await page.goto(`/blog/published?${query}`);
      await expect
        .poll(async () => sorted(await postLinks(page.getByRole("main"))), {
          message: decodeURIComponent(query),
        })
        .toEqual(expectedPaths(slugs.slice(0, PER_PAGE)));
    }
  });

  test("choosing a category filter narrows the list", async ({ page }) => {
    test.skip(c.recommended.length === 0, "No recommended posts");

    await page.goto("/blog/published");
    await page.getByRole("button", { name: /카테고리/ }).click();
    await page.getByRole("option", { name: "추천" }).click();

    await expect.poll(() => new URL(page.url()).searchParams.get("category")).toBe("추천");
    await expect
      .poll(async () => sorted(await postLinks(page.getByRole("main"))))
      .toEqual(expectedPaths(c.recommended.slice(0, PER_PAGE)));
  });
});

test.describe("post detail", () => {
  /** Markdown headings outside code blocks, with no inline formatting */
  const headingsOf = (md: string) => {
    let inFence = false;
    const out: string[] = [];
    for (const line of md.split("\n")) {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      const m = !inFence && line.match(/^#{1,2}\s+(.+?)\s*$/);
      if (m && /^[^`*_[\]<>]+$/.test(m[1])) out.push(m[1]);
    }
    return out;
  };
  const slug = c.published.find((s) => headingsOf(c.posts[s].content).length >= 3);

  test("title and body render, and clicking a TOC entry scrolls to its heading", async ({ page }) => {
    test.skip(!slug, "No published post with 3+ headings");
    const target = headingsOf(c.posts[slug!].content).at(-1)!;

    await page.goto(c.postUrl(slug!));
    await expect(titleHeading(page, c.titleOf(slug!))).toBeVisible();

    const heading = page.locator("h1, h2, h3").filter({ hasText: target }).last();
    await expect(heading).not.toBeInViewport();

    // Long TOCs are folded; expand them first, like a user would
    const expand = page.getByRole("button", { name: /목차 전체 보기/ });
    if (await expand.count()) await expand.click();

    // TOC entry = an element with the same text that is not the heading itself
    await page
      .getByText(target, { exact: true })
      .and(page.locator(":not(h1):not(h2):not(h3):not(h4)"))
      .filter({ visible: true })
      .first()
      .click();

    await expect(heading).toBeInViewport();
  });

  test("body images load", async ({ page }) => {
    const withImages = c.published.find((s) => /!\[[^\]]*\]\(|!\[\[/.test(c.posts[s].content));
    test.skip(!withImages, "No published post with images");

    await page.goto(c.postUrl(withImages!));
    const images = page.getByRole("main").locator("img");
    const count = await images.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const img = images.nth(i);
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0), {
          message: `image ${i + 1}`,
        })
        .toBe(true);
    }
  });
});

test.describe("daily", () => {
  test("the list shows every daily post and opens a post's detail page", async ({ page }) => {
    await page.goto("/blog/daily");
    const links = await postLinks(page.getByRole("main"));
    expect(sorted(links)).toEqual(expectedPaths(c.dailySlugs));

    const slug = c.dailySlugs[0];
    await page.getByRole("main").getByRole("link").filter({ hasText: c.titleOf(slug) }).first().click();
    await expect.poll(() => decodeURIComponent(new URL(page.url()).pathname)).toBe(c.postPath(slug));
    await expect(titleHeading(page, c.titleOf(slug))).toBeVisible();
  });
});

test.describe("sidebar note tree", () => {
  // Published post at least 3 levels deep (top folder / folder / note)
  const slug = c.published.find((s) => s.split("/").filter(Boolean).length >= 3);

  test("open and close folders, then open a note", async ({ page }) => {
    test.skip(!slug, "No note 3+ levels deep");
    const segments = slug!.split("/").filter(Boolean);
    const folders = segments.slice(0, -1); // every folder starts closed
    const leafName = c.titleOf(slug!); // notes are shown by title

    await page.goto("/");
    await openMenu(page);

    const tree = page.locator("#note-drawer");
    // Published notes include "(출판된 글)" in their accessible name, so match the title as a prefix
    const leaf = tree.getByRole("link", { name: new RegExp(`^${leafName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`) });
    const lastFolder = tree.getByText(folders.at(-1)!, { exact: true }).first();

    await expect(tree.getByText(segments[0], { exact: true }).first()).toBeVisible();
    await expect(leaf).toBeHidden();
    // The menu button reports its state
    await expect(page.locator("#notes-trigger")).toHaveAttribute("aria-expanded", "true");

    for (const folder of folders) await tree.getByText(folder, { exact: true }).first().click();
    await expect(leaf).toBeVisible();

    // Close → hidden, open again → visible
    await lastFolder.click();
    await expect(leaf).toBeHidden();
    await lastFolder.click();
    await expect(leaf).toBeVisible();

    await leaf.click();
    await expect.poll(() => decodeURIComponent(new URL(page.url()).pathname)).toBe(c.postPath(slug!));
    await expect(titleHeading(page, c.titleOf(slug!))).toBeVisible();
  });
});

test.describe("header navigation", () => {
  test("Home, Posts, and Daily links go to their pages", async ({ page, isMobile }) => {
    test.skip(!!isMobile, "The header nav is hidden below 640px; on mobile, navigation goes through the sidebar");

    await page.goto("/blog/daily");
    for (const href of ["/blog/published", "/blog/daily", "/"]) {
      await page.locator(`header a[href="${href}"]`).first().click();
      await expect.poll(() => new URL(page.url()).pathname).toBe(href);
    }
  });
});
