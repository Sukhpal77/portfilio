import { test, expect } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ContactRow } from "../components/Pass";
test("configured contact anchors with intercepted fixture URLs", async ({
  page,
  context,
}) => {
  const links = [
    { label: "Email", value: "demo@example.org" },
    { label: "GitHub", value: "https://github.com/fixture" },
    { label: "LinkedIn", value: "https://www.linkedin.com/in/fixture" },
  ];
  await page.setContent(
    links
      .map((row) => renderToStaticMarkup(createElement(ContactRow, row)))
      .join(""),
  );
  await expect(page.locator("a").first()).toHaveAttribute(
    "href",
    "mailto:demo@example.org",
  );
  await context.route("**/*", (route) =>
    route.fulfill({ body: "Test destination" }),
  );
  for (const { value } of links.slice(1)) {
    const pending = page.waitForEvent("popup");
    await page.locator('a[href="' + value + '"]').click();
    const tab = await pending;
    await expect(tab).toHaveURL(value);
    await tab.close();
  }
});
