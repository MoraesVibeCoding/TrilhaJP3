import AxeBuilder from "@axe-core/playwright";
import { emailLink, newUser, removeUser } from "./auth-links";
import { seed } from "./seed";
import { expect, test, type Page } from "@playwright/test";

// CONSTRAINTS.md: zero violações críticas ou sérias, regras WCAG 2.0/2.1 A e AA.
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

async function scan(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(TAGS)
    .analyze();
  return violations
    .filter((v) => v.impact === "critical" || v.impact === "serious")
    .map(
      (v) =>
        `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`,
    );
}

const themes = ["light", "dark"] as const;
const views = [
  ["Tabela", "table"],
  ["Por projeto", "projects"],
  ["Quadro", "board"],
] as const;

for (const theme of themes) {
  test.describe(`acessibilidade, tema ${theme}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript(
        (t) => localStorage.setItem("trilhajp3-theme", t),
        theme,
      );
    });

    test("Retomar", async ({ page }) => {
      await page.goto("/");
      await expect(
        page.getByRole("heading", { name: "Retomar" }),
      ).toBeVisible();
      expect(await scan(page)).toEqual([]);
    });

    for (const [label, layout] of views) {
      test(`Demandas, visão ${label}`, async ({ page }) => {
        await page.addInitScript(
          (l) =>
            localStorage.setItem(
              "trilhajp3-demandas",
              JSON.stringify({ layout: l }),
            ),
          layout,
        );
        await page.goto("/demandas");
        await expect(
          page.getByRole("heading", { name: "Demandas" }),
        ).toBeVisible();
        expect(await scan(page)).toEqual([]);
      });
    }

    test("demanda em página inteira", async ({ page }) => {
      await page.goto(`/demandas/${seed().demands.d1}`);
      await expect(
        page.getByRole("heading", {
          level: 1,
          name: "Revisar textos da página inicial",
        }),
      ).toBeVisible();
      expect(await scan(page)).toEqual([]);
    });

    test("demanda em página inteira, editando com erro", async ({ page }) => {
      await page.goto(`/demandas/${seed().demands.d1}`);
      await page.getByRole("button", { name: "Editar" }).click();
      const form = page.getByRole("form", { name: "Editar demanda" });
      await form.getByLabel("Título").fill("   ");
      await form.getByRole("button", { name: "Salvar" }).click();
      await expect(form.getByText("Dê um título à demanda.")).toBeVisible();
      expect(await scan(page)).toEqual([]);
    });

    test("Demandas com o aviso de importar", async ({ page }) => {
      await page.addInitScript(() =>
        localStorage.setItem(
          "trilhajp3-capturadas",
          JSON.stringify([
            {
              id: "c-1",
              title: "Trocar a foto do rodapé",
              projectId: "p1",
              priority: "Alta",
              state: "A fazer",
              lastActivityAt: "2026-10-23T12:00:00.000Z",
            },
          ]),
        ),
      );
      await page.goto("/demandas");
      await expect(
        page.getByRole("region", { name: /só neste navegador/ }),
      ).toBeVisible();
      expect(await scan(page)).toEqual([]);
    });

    test("janela de captura aberta", async ({ page }) => {
      await page.goto("/demandas");
      await page.getByRole("button", { name: "Nova demanda" }).click();
      await expect(
        page.getByRole("dialog", { name: "Nova demanda" }),
      ).toBeVisible();
      expect(await scan(page)).toEqual([]);
    });

    test("Projetos, com o formulário de criação aberto", async ({ page }) => {
      await page.goto("/projetos");
      await page.getByRole("button", { name: "Novo projeto" }).click();
      const form = page.getByRole("form", { name: "Novo projeto" });
      // Só espaços: passa pelo required do navegador e cai no erro do servidor.
      await form.getByLabel("Nome").fill("   ");
      await form.getByRole("button", { name: "Criar projeto" }).click();
      await expect(page.getByText("Dê um nome ao projeto.")).toBeVisible();
      expect(await scan(page)).toEqual([]);
    });

    test("Conta, com o erro aberto", async ({ page }) => {
      await page.goto("/conta");
      await page.getByLabel("Senha atual").fill("senha-errada-123");
      await page.getByRole("button", { name: "Trocar senha" }).click();
      await expect(
        page.getByText("A senha precisa ter pelo menos 12 caracteres."),
      ).toBeVisible();
      expect(await scan(page)).toEqual([]);
    });

    test.describe("sem login", () => {
      test.use({ storageState: { cookies: [], origins: [] } });

      test("tela de entrada, com o erro aberto", async ({ page }) => {
        await page.goto("/entrar");
        expect(await scan(page)).toEqual([]);
        await page.getByLabel("E-mail").fill("ninguem@example.test");
        await page.getByLabel("Senha").fill("senha-errada-123");
        await page.getByRole("button", { name: "Entrar" }).click();
        await expect(page.locator("#login-error")).not.toBeEmpty();
        expect(await scan(page)).toEqual([]);
      });

      test("Esqueci a senha, com a resposta aberta", async ({ page }) => {
        await page.goto("/entrar/esqueci");
        await page.getByLabel("E-mail").fill("ninguem@example.test");
        await page.getByRole("button", { name: "Enviar link" }).click();
        // filter: o Next pode expor um role=status "Rendering..." junto do notice.
        await expect(
          page.getByRole("status").filter({
            hasText:
              "Se o e-mail estiver cadastrado, enviamos um link para criar uma senha nova. Ele vale por 1 hora.",
          }),
        ).toBeVisible();
        expect(await scan(page)).toEqual([]);
      });

      test("Nova senha, com o erro aberto", async ({ page }) => {
        const user = await newUser();
        try {
          await page.goto((await emailLink("recovery", user.email)).path);
          await page.getByLabel(/^Senha nova/).fill("curta");
          await page.getByLabel("Repita a senha nova").fill("curta");
          await page.getByRole("button", { name: "Salvar senha" }).click();
          await expect(
            page.getByText("A senha precisa ter pelo menos 12 caracteres."),
          ).toBeVisible();
          expect(await scan(page)).toEqual([]);
        } finally {
          await removeUser(user.id);
        }
      });
    });

    test("janela da demanda aberta", async ({ page }) => {
      await page.goto("/");
      await page
        .getByRole("button", { name: "Revisar textos da página inicial" })
        .first()
        .click();
      await expect(page.getByRole("dialog")).toBeVisible();
      expect(await scan(page)).toEqual([]);
    });
  });
}
