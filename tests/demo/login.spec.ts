import { expect, test } from "@playwright/test";

test("login principal e restrito isolam o formulário, as sessões e o logout", async ({
  page,
  context,
}, info) => {
  await context.addCookies(
    ["ac_actions_demo_operational", "ac_actions_demo_session"].map((name) => ({
      name,
      value: "sessao-sintetica-invalida",
      url: info.project.use.baseURL!,
    })),
  );
  await page.goto("/");
  await expect(page).toHaveURL(/\/login$/);
  await expect(
    page.getByRole("heading", { name: "Acesso da equipe da ação" }),
  ).toBeVisible();
  await expect(page.getByLabel("E-mail", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("combobox")).toHaveCount(0);
  await expect(page.locator("form")).toHaveAttribute("method", "post");

  await page
    .getByRole("link", { name: "Acesso restrito", exact: true })
    .click();
  await expect(page).toHaveURL(/\/login\/restricted$/);
  await expect(page.getByLabel("Usuário do Actions Map")).toHaveCount(0);
  await expect(page.locator("form")).toHaveAttribute("method", "post");
  await page.getByRole("link", { name: "Voltar ao login das ações" }).click();
  await expect(page).toHaveURL(/\/login$/);

  await page
    .getByLabel("Usuário do Actions Map")
    .fill("tecnologia@demo.invalid");
  await page.getByLabel(/^Senha/).fill("Demonstracao-local-2026!");
  await page.getByRole("button", { name: "Entrar na minha ação" }).click();
  await expect(
    page.getByText("Não foi possível entrar com essas credenciais.", {
      exact: true,
    }),
  ).toBeVisible();

  await page
    .getByRole("button", { name: "Preencher acesso de Recepção" })
    .click();
  await page.getByRole("button", { name: "Entrar na minha ação" }).click();
  await expect(page).toHaveURL(/\/operacao$/);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login\/restricted$/);
  expect((await page.request.get("/api/backend/indicadores")).status()).toBe(
    401,
  );

  await page
    .getByRole("button", { name: "Preencher acesso de Tecnologia" })
    .click();
  await page.getByRole("button", { name: "Acessar plataforma" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/");
  await expect(page).toHaveURL(/\/operacao$/);

  await page.getByRole("button", { name: "Sair", exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect((await page.request.get("/api/backend/operacao/acoes")).status()).toBe(
    401,
  );
  await page.goto("/operacao");
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/");
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.getByRole("button", { name: "Sair", exact: true }).click();
  await expect(page).toHaveURL(/\/login\/restricted$/);
  expect((await page.request.get("/api/backend/indicadores")).status()).toBe(
    401,
  );
  await page.goto("/");
  await expect(page).toHaveURL(/\/login$/);
});
