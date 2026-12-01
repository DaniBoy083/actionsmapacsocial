import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const wcagLevels = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function expectNoPageOverflow(page: Page) {
  await expect
    .poll(async () =>
      page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    )
    .toBeLessThanOrEqual(0);
}

test("atalho, rótulos e diálogo funcionam com teclado", async ({ page }) => {
  await page.goto("/login");
  await expect(page).toHaveTitle("Acesso da equipe | AC Actions Map");

  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Ir para o conteúdo" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("textbox", { name: "Usuário do Actions Map" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel(/^Senha/)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Acesso restrito", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveTitle("Acesso restrito | AC Actions Map");

  const trigger = page.getByRole("button", { name: "Acessibilidade" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Acessibilidade" });
  await expect(dialog.getByRole("button", { name: "Fechar" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByLabel("Tamanho do texto")).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await expect(
    dialog.getByRole("checkbox", { name: "Alto contraste" }),
  ).toBeChecked();
  expect(
    (await new AxeBuilder({ page }).withTags(wcagLevels).analyze()).violations,
  ).toEqual([]);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  expect(
    (await new AxeBuilder({ page }).withTags(wcagLevels).analyze()).violations,
  ).toEqual([]);
});

test("preferências persistem entre telas e permitem ampliação em 320 px", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/login");
  const trigger = page.getByRole("button", { name: "Acessibilidade" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Acessibilidade" });
  await dialog.getByLabel("Tamanho do texto").selectOption("200");
  await dialog.getByRole("checkbox", { name: "Alto contraste" }).check();
  await dialog
    .getByRole("checkbox", { name: "Espaçar texto" })
    .check();
  await dialog.getByRole("checkbox", { name: "Destacar links" }).check();
  await dialog.getByRole("checkbox", { name: "Reduzir movimento" }).check();
  await expect(dialog).toHaveCSS("font-size", "32px");
  expect((await dialog.boundingBox())?.width).toBeGreaterThanOrEqual(288);
  expect(
    await dialog
      .locator(".accessibility-options")
      .evaluate((element) => element.scrollWidth <= element.clientWidth),
  ).toBe(true);
  await expect(dialog.getByRole("button", { name: "Fechar" })).toBeInViewport();
  await dialog.screenshot({
    path: `artifacts/accessibility-200-${info.project.name}.png`,
  });
  await dialog.getByRole("button", { name: "Fechar" }).click();
  await expectNoPageOverflow(page);

  await page.reload();
  await expect(page.locator("html")).toHaveCSS("font-size", "32px");
  await expect(page.locator("html")).toHaveAttribute("data-a11y-spacing", "");
  await expect(page.locator("html")).toHaveAttribute("data-a11y-links", "");
  await expect(trigger).toHaveCSS("transition-duration", "0s");

  await page.getByRole("link", { name: "Acesso restrito", exact: true }).click();
  await expect(page).toHaveTitle("Acesso restrito | AC Actions Map");
  await expectNoPageOverflow(page);
  await page.getByLabel("E-mail", { exact: true }).fill("test@example.invalid");
  await page.getByLabel("Senha", { exact: true }).fill("Somente-teste-2026");
  await page.getByRole("button", { name: "Acessar plataforma" }).click();
  await expect(page.getByRole("heading", { name: /Olá/ })).toBeVisible();
  await expect(page).toHaveTitle("Visão geral | AC Actions Map");
  await expectNoPageOverflow(page);

  await page
    .getByRole("link", { name: "Ações institucionais", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Ações institucionais", exact: true }),
  ).toBeVisible();
  await expectNoPageOverflow(page);

  await trigger.click();
  await expect(dialog.getByLabel("Tamanho do texto")).toHaveValue("200");
  await dialog.getByRole("button", { name: "Restaurar padrões" }).click();
  await expect(
    dialog.getByRole("checkbox", { name: "Alto contraste" }),
  ).not.toBeChecked();
  await expect(page.locator("html")).toHaveCSS("font-size", "16px");
  await dialog.getByRole("button", { name: "Fechar" }).click();
  await page.emulateMedia({ media: "print" });
  await expect(trigger).toBeHidden();
});

test("preferências funcionam sem gravar no navegador", async ({ page }) => {
  await page.addInitScript(() => {
    const storageKey = "ac-actions-map-accessibility";
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === storageKey)
        throw new DOMException("Acesso bloqueado", "SecurityError");
      setItem.call(this, key, value);
    };
  });
  await page.goto("/acesso");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page).toHaveTitle("Acesso da equipe | AC Actions Map");
  await page.getByRole("button", { name: "Acessibilidade" }).click();
  const dialog = page.getByRole("dialog", { name: "Acessibilidade" });
  await dialog.getByLabel("Tamanho do texto").selectOption("150");
  await expect(dialog).toHaveCSS("font-size", "24px");
});

test("botão permanece visível com cores forçadas e movimento reduzido do sistema", async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await page.goto("/login");
  const trigger = page.getByRole("button", { name: "Acessibilidade" });
  await trigger.focus();
  const style = await trigger.evaluate((element) => {
    const computed = getComputedStyle(element);
    return {
      foreground: computed.color,
      background: computed.backgroundColor,
      border: computed.borderColor,
      outline: computed.outlineStyle,
      animation: computed.animationName,
    };
  });
  expect(style.foreground).not.toBe(style.background);
  expect(style.border).not.toBe(style.background);
  expect(style.outline).toBe("solid");
  expect(style.animation).toBe("none");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("dialog", { name: "Acessibilidade" }),
  ).toBeVisible();
});
