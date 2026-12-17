import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";
import { p } from "../lib/data";

const stops = [
  "home",
  "about",
  "project-1",
  "project-2",
  "project-3",
  "project-4",
  "project-5",
  "process",
  "contact",
];
const sizes = [
  [1440, 900],
  [1920, 1080],
  [1366, 768],
  [768, 1024],
  [390, 844],
  [360, 800],
];
async function open(page: Page, reduced = true) {
  await page.emulateMedia({
    reducedMotion: reduced ? "reduce" : "no-preference",
  });
  await page.goto("/");
  await expect(page.locator(".stage")).toHaveAttribute("data-stop", "home");
  await page.evaluate(() => document.fonts.ready);
}
async function at(page: Page, i: number) {
  await page.evaluate((n) => window.scrollTo(0, n * innerHeight), i);
  await expect(page.locator(".stage")).toHaveAttribute("data-stop", stops[i]);
}
for (const [width, height] of sizes) {
  test("visual and layout " + width + "x" + height, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    page.on("requestfailed", (r) => errors.push(r.url()));
    await page.setViewportSize({ width, height });
    await open(page);
    for (let i = 0; i < stops.length; i++) {
      await at(page, i);
      const problems = await page.evaluate((i) => {
        const bad: string[] = [];
        if (document.documentElement.scrollWidth > innerWidth)
          bad.push("horizontal overflow");
        if ([...document.images].some((el) => !el.naturalWidth))
          bad.push("broken image");
        const bbox = (sel: string) =>
          document.querySelector(sel)!.getBoundingClientRect();
        const pairs =
          i === 0
            ? [
                [".bio", ".actions"],
                [".actions", ".scroll-hint"],
              ]
            : i === 1
              ? [[".about dl", ".verified"]]
              : i === 8
                ? [[".back", ".closing"]]
                : [];
        if (innerWidth <= 768 && i <= 1)
          pairs.push([".pass", i === 0 ? ".hero-copy" : ".about"]);
        pairs.forEach(([a, b]) => {
          if (bbox(a).bottom > bbox(b).top + 1) bad.push(a + " overlaps " + b);
        });
        document
          .querySelectorAll<HTMLElement>(
            "[data-view]:not([inert]) a,[data-view]:not([inert]) button,.hero:not([inert]) .bio,.about:not([inert]) dd,.process:not([inert]) .folder,.project:not([inert]) p,.closing:not([inert]) h2",
          )
          .forEach((el) => {
            if (el.closest('[inert],.project[data-current="false"]')) return;
            const r = el.getBoundingClientRect();
            if (
              r.x < -1 ||
              r.y < -1 ||
              r.right > innerWidth + 1 ||
              r.bottom > innerHeight + 1
            )
              bad.push(el.innerText + " out of bounds");
          });
        if (i === 7)
          document.querySelectorAll(".folder").forEach((el) => {
            if (
              el.querySelector("p")!.getBoundingClientRect().bottom >
              el.querySelector(".tags")!.getBoundingClientRect().top
            )
              bad.push("folder text collision");
          });
        return bad;
      }, i);
      expect.soft(problems, stops[i]).toEqual([]);
      await expect(page).toHaveScreenshot(width + "-" + stops[i] + ".png");
    }
    expect(errors).toEqual([]);
  });
}
test("navigation, details, focus return, resume and contact information", async ({
  page,
}) => {
  await open(page);
  await page.getByRole("link", { name: "About", exact: true }).click();
  await expect(page.locator(".stage")).toHaveAttribute("data-stop", "about");
  const skills = page.getByText("Skills +");
  await skills.click();
  await expect(page.getByRole("dialog")).toContainText("Amazon Bedrock");
  await page.keyboard.press("Escape");
  await expect(skills).toBeFocused();
  await page.getByText("Explore selected work").click();
  for (let i = 0; i < p.projects.length; i++) {
    await page
      .getByRole("link", { name: p.projects[i].title, exact: true })
      .click();
    await page.locator(".project[data-current=true] button").click();
    await expect(page.getByRole("dialog")).toContainText(
      p.projects[i].description,
    );
    await page.getByRole("button", { name: "Close" }).click();
  }
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".stage")).toHaveAttribute("data-stop", "process");
  await page.keyboard.press("End");
  const download = page.waitForEvent("download");
  await page.getByText("Download PDF").click();
  const file = await download;
  expect(await file.failure()).toBeNull();
  expect(file.suggestedFilename()).toBe(p.resumeName);
  expect(
    readFileSync(await file.path()).equals(readFileSync("public" + p.resume)),
  ).toBe(true);
  const pdf = await page.request.get(p.resume);
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
  await expect(page.locator(".missing")).toHaveCount(
    [p.email, p.github, p.linkedin].filter((s) => !s).length,
  );
  await page.locator(".closing a").click();
  await page.locator(".pill").click();
  await expect(page.locator(".stage")).toHaveAttribute("data-stop", "contact");
  await page.goBack();
  await expect(page.locator(".stage")).toHaveAttribute("data-stop", "home");
  await page.getByRole("link", { name: "Contact", exact: true }).click();
  await expect(page.locator(".stage")).toHaveAttribute("data-stop", "contact");
});
test("refresh returns to the hero after scrolling or linking to Work", async ({ page }) => {
  await open(page);
  const stage = page.locator(".stage");
  await at(page, 2);
  await page.reload();
  await expect(stage).toHaveAttribute("data-stop", "home");
  await page.getByRole("link", { name: "Work", exact: true }).click();
  await expect(stage).toHaveAttribute("data-stop", "project-1");
  await page.reload();
  await expect(stage).toHaveAttribute("data-stop", "home");
  expect(await page.evaluate(() => [scrollY, location.hash])).toEqual([0, ""]);
});
test("a small scroll on About settles back on About", async ({ page }) => {
  await page.goto("/#about");
  const start = await page.evaluate(() => innerHeight);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(start);
  await page.mouse.wheel(0, Math.round(start * 0.12));
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(start);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(start);
  await expect(page.locator(".stage")).toHaveAttribute("data-stop", "about");
  await page.getByText("Explore selected work").click();
  await expect(page.locator(".stage")).toHaveAttribute("data-stop", "project-1");
});
test("timed entrance, hover, scrolling, scan, flip, reverse and performance", async ({
  page,
}) => {
  await open(page, false);
  await expect(page.locator(".curtain")).toBeInViewport();
  await expect(page.locator(".curtain")).not.toBeInViewport();
  await expect(page.locator(".hero .sign")).toHaveCSS(
    "clip-path",
    "inset(-50% -10%)",
  );
  const pill = page.locator(".pill");
  await pill.hover();
  await expect(pill).not.toHaveCSS("transform", "none");
  await page.mouse.wheel(0, 600);
  await expect(page.locator(".scanner")).toHaveCSS("opacity", "1");
  await expect(page.locator(".stage")).toHaveAttribute("data-stop", "about");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(900);
  await page.keyboard.press("End");
  await expect(page.locator(".stage")).toHaveAttribute("data-stop", "contact");
  await expect
    .poll(() =>
      page
        .locator(".pass")
        .evaluate((el) => (el as HTMLElement).style.getPropertyValue("--flip")),
    )
    .toBe("174deg");
  await page.keyboard.press("Home");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  const stats = await page.evaluate(() => ({
    resources: performance.getEntriesByType("resource").length,
    bytes: performance
      .getEntriesByType("resource")
      .reduce(
        (sum, e) => sum + (e as PerformanceResourceTiming).transferSize,
        0,
      ),
    domReady: Math.round(
      (
        performance.getEntriesByType(
          "navigation",
        )[0] as PerformanceNavigationTiming
      ).domContentLoadedEventEnd,
    ),
    nodes: document.querySelectorAll("*").length,
  }));
  console.log("Load sample", JSON.stringify(stats));
  expect(stats.bytes).toBeLessThan(2500000);
});
test("WCAG 2.0 and 2.1 A/AA automated scans", async ({ page }) => {
  await open(page);
  for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8]) {
    await at(page, i);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect
      .soft(
        results.violations.map(
          (v) => v.id + ": " + v.nodes.map((n) => n.target).join(),
        ),
        stops[i],
      )
      .toEqual([]);
  }
});
test("side previews and next/previous project controls", async ({ page }) => {
  await open(page);
  await page.getByRole("link", { name: "Work", exact: true }).click();
  await page.locator(".project").nth(1).locator("h3").click();
  await expect(page.getByRole("dialog")).toContainText("HRMS");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("Gather");
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("dialog")).toContainText("HRMS");
  await page.keyboard.press("Escape");
  await page.getByLabel("Previous project").click();
  await expect(page.locator(".project[data-current=true]")).toContainText(
    "Agentic AI",
  );
  await page.getByLabel("Next project").click();
  await expect(page.locator(".project[data-current=true]")).toContainText(
    "Athena AI",
  );
});
test("contact actions, QR destination, vCard and copy", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page);
  await page.keyboard.press("End");
  await expect(page.locator(".email-link")).toHaveAttribute(
    "href",
    "mailto:" + p.email,
  );
  await expect(page.locator('[href^="tel:"]')).toHaveAttribute(
    "href",
    "tel:" + p.phone.replace(/\s/g, ""),
  );
  await expect(page.locator(".qr a").first()).toHaveAttribute(
    "href",
    p.linkedin,
  );
  await page.getByLabel("Copy email").click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    p.email,
  );
  const file = page.waitForEvent("download");
  await page.getByText("Save contact").click();
  const vcf = readFileSync(await (await file).path(), "utf8");
  expect(vcf).toContain(p.email);
  expect(vcf).toContain(p.phone.replace(/\s/g, ""));
  await context.route("https://**/*", (route) =>
    route.fulfill({ body: "Profile" }),
  );
  for (const value of [p.linkedin, p.github]) {
    const tab = page.waitForEvent("popup");
    await page.locator('.contact-row a[href="' + value + '"]').click();
    const profile = await tab;
    await expect(profile).toHaveURL(value);
    await profile.close();
  }
});
test("tap projects with full motion on a phone", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    await open(page, false);
    await expect(page.locator(".curtain")).not.toBeInViewport();
    await page.getByRole("link", { name: "Work", exact: true }).tap();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(1688);
    for (const project of p.projects) {
      await page.getByRole("link", { name: project.title, exact: true }).tap();
      const card = page.locator(".project[data-current=true]");
      await expect(card).toContainText(project.title);
      await card.locator("button").tap();
      await expect(page.getByRole("dialog")).toContainText(project.features[0]);
      await page.getByLabel("Close", { exact: true }).tap();
    }
  } finally {
    await page.close();
  }
});
