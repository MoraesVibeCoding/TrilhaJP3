import { expect, test } from "vitest";
import {
  authConfigUrl,
  buildTemplatePatch,
  applyAuthTemplates,
  stripHtmlComment,
} from "./auth-apply-templates.mjs";

test("authConfigUrl aponta PATCH /v1/projects/{ref}/config/auth", () => {
  expect(authConfigUrl("xnozfvvpsbadsnzeddkj")).toBe(
    "https://api.supabase.com/v1/projects/xnozfvvpsbadsnzeddkj/config/auth",
  );
  expect(() => authConfigUrl("")).toThrow(/ref/);
  expect(() => authConfigUrl("ABC")).toThrow(/ref/);
});

test("stripHtmlComment remove comentário HTML inicial", () => {
  const raw = `<!-- Assunto: X -->\n<h2>Oi</h2>\n`;
  expect(stripHtmlComment(raw)).toBe("<h2>Oi</h2>");
});

test("buildTemplatePatch monta subjects e contents a partir dos arquivos", () => {
  const patch = buildTemplatePatch({
    recoveryHtml: `<!-- Assunto: Crie uma senha nova no TrilhaJp3 -->\n<p>R</p>\n`,
    inviteHtml: `<!-- Assunto: Seu acesso ao TrilhaJp3 -->\n<p>I</p>\n`,
  });
  expect(patch).toEqual({
    mailer_subjects_recovery: "Crie uma senha nova no TrilhaJp3",
    mailer_templates_recovery_content: "<p>R</p>",
    mailer_subjects_invite: "Seu acesso ao TrilhaJp3",
    mailer_templates_invite_content: "<p>I</p>",
  });
});

test("applyAuthTemplates envia Bearer e o patch; falha com mensagem da API", async () => {
  const calls = [];
  const patch = {
    mailer_subjects_recovery: "Crie uma senha nova no TrilhaJp3",
    mailer_templates_recovery_content: "<p>R</p>",
    mailer_subjects_invite: "Seu acesso ao TrilhaJp3",
    mailer_templates_invite_content: "<p>I</p>",
  };
  const ok = await applyAuthTemplates({
    token: "sbp_x",
    ref: "xnozfvvpsbadsnzeddkj",
    patch,
    fetchImpl: async (url, init) => {
      calls.push({ url, init });
      return {
        ok: true,
        status: 200,
        async json() {
          return {
            mailer_subjects_recovery: "Crie uma senha nova no TrilhaJp3",
          };
        },
      };
    },
  });
  expect(ok.status).toBe(200);
  expect(calls[0].url).toContain("/config/auth");
  expect(calls[0].init.method).toBe("PATCH");
  expect(calls[0].init.headers.Authorization).toBe("Bearer sbp_x");
  expect(JSON.parse(calls[0].init.body)).toEqual(patch);

  await expect(
    applyAuthTemplates({
      token: "sbp_x",
      ref: "xnozfvvpsbadsnzeddkj",
      patch,
      fetchImpl: async () => ({
        ok: false,
        status: 403,
        async json() {
          return { message: "plano Free" };
        },
      }),
    }),
  ).rejects.toThrow(/plano Free/);
});
