import { expect, test } from "vitest";
import {
  applySmtpConfig,
  buildResendSmtpPatch,
} from "./auth-configure-smtp.mjs";

test("buildResendSmtpPatch monta SMTP do Resend sem gravar a key no host", () => {
  const patch = buildResendSmtpPatch({
    apiKey: "re_test_key",
    fromEmail: "onboarding@resend.dev",
  });
  expect(patch).toEqual({
    external_email_enabled: true,
    mailer_secure_email_change_enabled: true,
    smtp_admin_email: "onboarding@resend.dev",
    smtp_host: "smtp.resend.com",
    smtp_port: "587",
    smtp_user: "resend",
    smtp_pass: "re_test_key",
    smtp_sender_name: "TrilhaJp3",
    rate_limit_email_sent: 30,
  });
});

test("buildResendSmtpPatch recusa key vazia e From inválido", () => {
  expect(() =>
    buildResendSmtpPatch({ apiKey: "", fromEmail: "onboarding@resend.dev" }),
  ).toThrow(/RESEND_API_KEY/);
  expect(() =>
    buildResendSmtpPatch({ apiKey: "re_test_key", fromEmail: "sem-arroba" }),
  ).toThrow(/From/);
});

test("applySmtpConfig envia PATCH e não ecoa a senha no erro", async () => {
  const calls = [];
  const patch = buildResendSmtpPatch({
    apiKey: "re_secret_value",
    fromEmail: "noreply@example.com",
  });
  const ok = await applySmtpConfig({
    token: "sbp_x",
    ref: "xnozfvvpsbadsnzeddkj",
    patch,
    fetchImpl: async (url, init) => {
      calls.push({ url, init });
      return {
        ok: true,
        status: 200,
        async json() {
          return { smtp_host: "smtp.resend.com" };
        },
      };
    },
  });
  expect(ok.status).toBe(200);
  expect(calls[0].url).toContain("/config/auth");
  expect(calls[0].init.method).toBe("PATCH");
  expect(calls[0].init.headers.Authorization).toBe("Bearer sbp_x");
  expect(JSON.parse(calls[0].init.body).smtp_host).toBe("smtp.resend.com");

  await expect(
    applySmtpConfig({
      token: "sbp_x",
      ref: "xnozfvvpsbadsnzeddkj",
      patch,
      fetchImpl: async () => ({
        ok: false,
        status: 401,
        async json() {
          return { message: "unauthorized re_secret_value" };
        },
      }),
    }),
  ).rejects.toThrow(/unauthorized/);
  await expect(
    applySmtpConfig({
      token: "sbp_x",
      ref: "xnozfvvpsbadsnzeddkj",
      patch,
      fetchImpl: async () => ({
        ok: false,
        status: 401,
        async json() {
          return { message: "unauthorized re_secret_value" };
        },
      }),
    }),
  ).rejects.not.toThrow(/re_secret_value/);
});
