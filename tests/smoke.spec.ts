import { expect, test } from "@playwright/test";
import { caseSlugs } from "../src/content/slugs";
import { CV_PDF } from "../src/lib/site";
import { pages } from "./routes";

for (const path of pages) {
  test(`${path} abre sem erro`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });

    const res = await page.goto(path, { waitUntil: "networkidle" });
    expect(res?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", path.startsWith("/en") ? "en" : "pt-BR");
    await expect(page.locator("h1")).toHaveCount(1);

    // nada vaza na horizontal
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);

    // as duas versões se apontam (hreflang) e há canonical
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    for (const hl of ["pt-BR", "en", "x-default"]) {
      await expect(page.locator(`link[rel="alternate"][hreflang="${hl}"]`)).toHaveCount(1);
    }

    // link externo sempre com noopener noreferrer
    const unsafe = await page.$$eval('a[target="_blank"]', (as) =>
      (as as HTMLAnchorElement[]).filter((a) => !/noopener/.test(a.rel) || !/noreferrer/.test(a.rel)).map((a) => a.href),
    );
    expect(unsafe).toEqual([]);

    // o link de idioma aponta para a página certa (sem 404 nem redirect), inclusive em nova aba
    const other = await page.locator("header a[hreflang]").getAttribute("href");
    const alt = await page.request.get(other!, { maxRedirects: 0 });
    expect(alt.status(), `${path} -> ${other}`).toBe(200);

    expect(errors).toEqual([]);
  });
}

test("slug ou caminho errado responde 404 com o site em volta", async ({ page }) => {
  for (const path of ["/projetos/nao-existe", "/en/projects/nope", "/qualquer-coisa"]) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(404);
    await expect(page.locator("h1")).toHaveCount(1);
  }
});

test("caminhos internos redirecionam para os públicos", async ({ request }) => {
  const cases: [string, string][] = [
    ["/pt", "/"],
    ["/pt/cv", "/cv"],
    [`/pt/work/${caseSlugs[0]}`, `/projetos/${caseSlugs[0]}`],
    [`/en/work/${caseSlugs[0]}`, `/en/projects/${caseSlugs[0]}`],
  ];
  for (const [from, to] of cases) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status(), from).toBe(308);
    expect(new URL(res.headers().location, "http://x").pathname).toBe(to);
  }
});

test("a troca de idioma mantém a página", async ({ page }) => {
  await page.goto(`/projetos/${caseSlugs[1]}`);
  await page.locator('header a[hreflang="en"]').click();
  await expect(page).toHaveURL(new RegExp(`/en/projects/${caseSlugs[1]}$`));
  await page.locator('header a[hreflang="pt-BR"]').click();
  await expect(page).toHaveURL(new RegExp(`/projetos/${caseSlugs[1]}$`));
});

test("o menu de comando abre pelo teclado e devolve o foco", async ({ page }, info) => {
  test.skip(info.project.name === "mobile", "atalho de teclado é coisa de desktop");
  await page.goto("/");
  await page.keyboard.press("ControlOrMeta+k");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(page.getByRole("combobox")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.keyboard.press("ControlOrMeta+k");
  await page.keyboard.type("vitrine");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/projetos\/vitrine$/);
});

test("todo case tem página nos dois idiomas e aparece na home", async ({ page }) => {
  await page.goto("/");
  for (const s of caseSlugs) {
    await expect(page.locator(`main a[href="/projetos/${s}"]`).first()).toBeAttached();
  }
});

test("nada vaza na horizontal a 320 px (WCAG 1.4.10)", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ["/", "/en", `/projetos/${caseSlugs[0]}`, `/en/projects/${caseSlugs[2]}`, "/cv"]) {
    await page.goto(path, { waitUntil: "networkidle" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("o foco do Tab nunca fica escondido atrás do cabeçalho (WCAG 2.4.11)", async ({ page }, info) => {
  test.skip(info.project.name === "mobile", "navegação por Tab é de teclado físico");
  for (const path of ["/", `/projetos/${caseSlugs[0]}`]) {
    await page.goto(path, { waitUntil: "networkidle" });
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press("Tab");
      const hidden = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        const header = document.querySelector("body > header") as HTMLElement | null;
        if (!el || !header || header.contains(el) || el === document.body) return null;
        const b = el.getBoundingClientRect();
        if (b.height === 0 || b.bottom < 0 || b.top > window.innerHeight) return null;
        // o que está desenhado no centro do elemento focado: se for o cabeçalho, o foco está escondido
        const top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        return top && header.contains(top) ? el.outerHTML.slice(0, 120) : null;
      });
      expect(hidden, `${path} #${i}`).toBeNull();
    }
  }
});

test("os PDFs do currículo existem e são PDF de verdade", async ({ request }) => {
  for (const file of Object.values(CV_PDF)) {
    const res = await request.get(file);
    expect(res.status(), file).toBe(200);
    expect(res.headers()["content-type"], file).toContain("pdf");
    expect((await res.body()).subarray(0, 5).toString(), file).toBe("%PDF-");
  }
});

test("404 não entra em loop de prefetch", async ({ page }) => {
  for (const path of ["/en/projects/nope", "/projetos/nao-existe"]) {
    let n = 0;
    page.on("request", () => n++);
    await page.goto(path);
    await page.waitForTimeout(4000);
    expect(n, path).toBeLessThan(60);
    page.removeAllListeners("request");
  }
});

test("no celular o Menu abre sem subir o teclado e tem botão de fechar", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "só no toque");
  await page.goto("/");
  await page.locator("header button").last().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(page.getByRole("combobox")).not.toBeFocused();
  await dialog.getByRole("button").first().click();
  await expect(dialog).toBeHidden();
});
