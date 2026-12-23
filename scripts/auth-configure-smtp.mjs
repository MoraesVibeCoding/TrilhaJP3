#!/usr/bin/env node
// Liga SMTP custom (Resend) no Auth via Management API.
// Fonte: https://supabase.com/docs/guides/auth/auth-smtp
//        https://resend.com/docs/send-with-smtp
//        https://supabase.com/docs/reference/api/v1-update-auth-service-config
// Uso: npm run auth:configure-smtp
// Precisa de NEXT_PUBLIC_SUPABASE_URL, SUPABASE_ACCESS_TOKEN e RESEND_API_KEY.
// SMTP_FROM_EMAIL opcional (padrão de teste: onboarding@resend.dev). Não grava key.
import { pathToFileURL } from "node:url";
import { projectRef } from "./db-migrate.mjs";
import { authConfigUrl } from "./auth-apply-templates.mjs";

const RESEND_HOST = "smtp.resend.com";
const RESEND_PORT = "587";
const RESEND_USER = "resend";
const SENDER_NAME = "TrilhaJp3";
const DEFAULT_FROM = "onboarding@resend.dev";
const EMAIL_RATE_LIMIT = 30;

/** @param {string} value */
function redactSecret(value, secret) {
  if (!secret) return value;
  return value.split(secret).join("[redacted]");
}

/**
 * @param {{ apiKey: string, fromEmail?: string }} opts
 */
export function buildResendSmtpPatch({ apiKey, fromEmail = DEFAULT_FROM }) {
  if (!apiKey) throw new Error("falta RESEND_API_KEY");
  if (!fromEmail || !fromEmail.includes("@"))
    throw new Error("SMTP From inválido");
  return {
    external_email_enabled: true,
    mailer_secure_email_change_enabled: true,
    smtp_admin_email: fromEmail,
    smtp_host: RESEND_HOST,
    smtp_port: RESEND_PORT,
    smtp_user: RESEND_USER,
    smtp_pass: apiKey,
    smtp_sender_name: SENDER_NAME,
    rate_limit_email_sent: EMAIL_RATE_LIMIT,
  };
}

/**
 * @param {{
 *   token: string,
 *   ref: string,
 *   patch: Record<string, unknown>,
 *   fetchImpl?: typeof fetch,
 * }} opts
 * @returns {Promise<{ status: number, body: unknown }>}
 */
export async function applySmtpConfig({
  token,
  ref,
  patch,
  fetchImpl = globalThis.fetch,
}) {
  if (!token) throw new Error("falta SUPABASE_ACCESS_TOKEN");
  const res = await fetchImpl(authConfigUrl(ref), {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(patch),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const raw = body?.message ?? `HTTP ${res.status}`;
    throw new Error(redactSecret(String(raw), String(patch.smtp_pass ?? "")));
  }
  return { status: res.status, body };
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const token = process.env.SUPABASE_ACCESS_TOKEN;
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.SMTP_FROM_EMAIL || DEFAULT_FROM;
  const ref = projectRef(url);
  const patch = buildResendSmtpPatch({ apiKey, fromEmail });
  console.log(`Configurando SMTP Resend no projeto ${ref}…`);
  const { status } = await applySmtpConfig({ token, ref, patch });
  console.log(
    `HTTP ${status}. SMTP ligado (host ${RESEND_HOST}, From ${fromEmail}).`,
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
