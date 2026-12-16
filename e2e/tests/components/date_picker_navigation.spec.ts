import { test, expect, Page } from "@playwright/test";

// Regression test for https://github.com/rust-ui/ui/issues/92.
// The date picker demos read the current date while rendering. Without the
// `wasm-bindgen` feature on the `time` crate this panics in the browser and
// freezes the router, while the server-rendered page still looks fine.

const DOCS_COMPONENTS_PATH = "/docs/components";

function docsLink(page: Page, slug: string) {
  return page.locator(`a[href="${DOCS_COMPONENTS_PATH}/${slug}"]`).first();
}

async function expectDocsPage(page: Page, slug: string, title: string) {
  await expect(page).toHaveURL(new RegExp(`${DOCS_COMPONENTS_PATH}/${slug}$`));
  await expect(page.locator("h1").first()).toHaveText(title);
}

test("client-side navigation through the Date Picker page keeps rendering", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto(`${DOCS_COMPONENTS_PATH}/button`, { waitUntil: "networkidle" });
  await expectDocsPage(page, "button", "Button");

  await docsLink(page, "date-picker").click();
  await expectDocsPage(page, "date-picker", "Date Picker");
  await expect(page.locator('[data-name="DatePicker"]').first()).toBeVisible();

  await docsLink(page, "card").click();
  await expectDocsPage(page, "card", "Card");

  await page.goBack();
  await expectDocsPage(page, "date-picker", "Date Picker");

  expect(pageErrors).toEqual([]);
});
