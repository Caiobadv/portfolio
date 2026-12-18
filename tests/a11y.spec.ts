import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { pages, revealAll } from "./routes";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

for (const path of [...pages, "/qualquer-coisa"]) {
  test(`${path} sem violações do axe`, async ({ page }) => {
    await page.goto(path, { waitUntil: "networkidle" });
    await page.addStyleTag({ content: revealAll });
    const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    const summary = violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`);
    expect(summary).toEqual([]);
  });
}

test.describe("com movimento reduzido", () => {
  test("a home não anima nada que dependa de scroll", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const animated = await page.$$eval("[data-reveal]", (els) =>
      els.filter((el) => getComputedStyle(el).animationName !== "none").map((el) => getComputedStyle(el).animationName + ":" + el.className),
    );
    expect(animated).toEqual([]);
  });
});
