// Senha: Esqueci, link do e-mail (recuperação e convite), Nova senha e Conta (tasks/senha-spec.md, item 4.3).
import { expect, test, type Page } from "@playwright/test";
import {
  canSignIn,
  emailLink,
  newUser,
  removeUser,
  testEmail,
} from "./auth-links";
import { seed } from "./seed";

const NEW = "trilha-senha-nova-2026";

async function fillNew(page: Page, password: string, confirm = password) {
  await page.getByLabel(/^Senha nova/).fill(password);
  await page.getByLabel("Repita a senha nova").fill(confirm);
}

test.describe("sem login", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("Entrar leva ao Esqueci, e a resposta não revela se o e-mail existe", async ({
    page,
  }) => {
    await page.goto("/entrar");
    await page.getByRole("link", { name: "Esqueci a senha" }).click();
    await expect(page).toHaveURL("/entrar/esqueci");
    // getByRole: o Next guarda a tela Entrar escondida depois da navegação, com outro campo E-mail.
    await page.getByRole("textbox", { name: "E-mail" }).fill(testEmail());
    await page.getByRole("button", { name: "Enviar link" }).click();
    // filter: o Next pode expor um role=status "Rendering..." junto do notice.
    await expect(
      page.getByRole("status").filter({
        hasText:
          "Se o e-mail estiver cadastrado, enviamos um link para criar uma senha nova. Ele vale por 1 hora.",
      }),
    ).toBeVisible();
  });

  test("recuperação ponta a ponta: erros no lugar, a nova entra e a antiga não", async ({
    page,
  }) => {
    const user = await newUser();
    try {
      await page.goto((await emailLink("recovery", user.email)).path);
      await expect(page).toHaveURL("/nova-senha");
      await expect(page.getByRole("navigation")).toHaveCount(0);

      await fillNew(page, "curta");
      await page.getByRole("button", { name: "Salvar senha" }).click();
      await expect(
        page.getByText("A senha precisa ter pelo menos 12 caracteres."),
      ).toBeVisible();
      await expect(page.getByLabel(/^Senha nova/)).toBeFocused();

      await fillNew(page, NEW, `${NEW}-x`);
      await page.getByRole("button", { name: "Salvar senha" }).click();
      await expect(page.getByText("As 2 senhas não são iguais.")).toBeVisible();
      await expect(page.getByLabel(/^Senha nova/)).toHaveValue(NEW);

      await fillNew(page, NEW);
      await page.getByRole("button", { name: "Salvar senha" }).click();
      await expect(page).toHaveURL("/entrar?senha=trocada");
      await expect(
        page
          .getByRole("status")
          .filter({ hasText: "Senha trocada. Entre com a senha nova." }),
      ).toBeVisible();
      expect(await canSignIn(user.email, NEW)).toBe(true);
      expect(await canSignIn(user.email, user.password)).toBe(false);
    } finally {
      await removeUser(user.id);
    }
  });

  test("convite: a pessoa cria a senha no primeiro acesso", async ({
    page,
  }) => {
    const email = testEmail();
    const link = await emailLink("invite", email);
    try {
      await page.goto(link.path);
      await expect(page).toHaveURL("/nova-senha");
      await fillNew(page, NEW);
      await page.getByRole("button", { name: "Salvar senha" }).click();
      await expect(page).toHaveURL("/entrar?senha=trocada");
      expect(await canSignIn(email, NEW)).toBe(true);
    } finally {
      await removeUser(link.userId);
    }
  });

  test("link já usado volta para Entrar com aviso", async ({ page }) => {
    const user = await newUser();
    try {
      const { path } = await emailLink("recovery", user.email);
      await page.goto(path);
      await expect(page).toHaveURL("/nova-senha");
      await page.context().clearCookies();
      await page.goto(path);
      await expect(page).toHaveURL("/entrar?link=invalido");
      await expect(
        page.getByRole("status").filter({
          hasText:
            "O link venceu ou já foi usado. Peça outro em Esqueci a senha.",
        }),
      ).toBeVisible();
    } finally {
      await removeUser(user.id);
    }
  });
});

test.describe("Conta", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("trocar a senha pede a atual e a nova passa a valer", async ({
    page,
  }) => {
    const user = await newUser(seed().organizationId);
    try {
      await page.goto("/entrar");
      await page.getByLabel("E-mail").fill(user.email);
      await page.getByLabel("Senha").fill(user.password);
      await page.getByRole("button", { name: "Entrar" }).click();
      await expect(page).toHaveURL("/");

      await page.getByRole("link", { name: "Conta" }).click();
      await expect(page).toHaveURL("/conta");
      await expect(page.getByText(user.email)).toBeVisible();

      await page.getByLabel("Senha atual").fill("senha-errada-123");
      await fillNew(page, NEW);
      await page.getByRole("button", { name: "Trocar senha" }).click();
      await expect(page.getByText("A senha atual não confere.")).toBeVisible();
      await expect(page.getByLabel("Senha atual")).toBeFocused();
      expect(await canSignIn(user.email, user.password)).toBe(true);

      await page.getByLabel("Senha atual").fill(user.password);
      await page.getByRole("button", { name: "Trocar senha" }).click();
      await expect(
        page
          .getByRole("main")
          .getByRole("status")
          .filter({ hasText: "Senha trocada." }),
      ).toBeVisible();
      await expect(page.getByLabel("Senha atual")).toHaveValue("");
      expect(await canSignIn(user.email, NEW)).toBe(true);
      expect(await canSignIn(user.email, user.password)).toBe(false);
    } finally {
      await removeUser(user.id);
    }
  });
});
