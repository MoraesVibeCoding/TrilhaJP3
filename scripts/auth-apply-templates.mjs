#!/usr/bin/env node
// Aplica os modelos de e-mail Auth (recovery + invite) via Management API.
// Fonte: https://supabase.com/docs/guides/auth/auth-email-templates
//        https://supabase.com/docs/reference/api/v1-update-auth-service-config
// Uso: npm run auth:apply-templates
// Precisa de NEXT_PUBLIC_SUPABASE_URL e SUPABASE_ACCESS_TOKEN.
// Free rejeita templates no SMTP padrão: precisa Pro ou SMTP custom (`auth:configure-smtp`). Não grava token.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { projectRef } from "./db-migrate.mjs";

const RECOVERY_SUBJECT = "Crie uma senha nova no TrilhaJp3";
const INVITE_SUBJECT = "Seu acesso ao TrilhaJp3";

/** @param {string} ref */
export function authConfigUrl(ref) {
  if (!/^[a-z0-9]{20}$/.test(ref ?? ""))
    throw new Error("ref do projeto inválido");
  return `https://api.supabase.com/v1/projects/${ref}/config/auth`;
}

/** @param {string} html */
export function stripHtmlComment(html) {
  return html.replace(/^\s*<!--[\s\S]*?-->\s*/u, "").trim();
}

/**
 * @param {{ recoveryHtml: string, inviteHtml: string }} files
 */
export function buildTemplatePatch({ recoveryHtml, inviteHtml }) {
  return {
    mailer_subjects_recovery: RECOVERY_SUBJECT,
    mailer_templates_recovery_content: stripHtmlComment(recoveryHtml),
    mailer_subjects_invite: INVITE_SUBJECT,
    mailer_templates_invite_content: stripHtmlComment(inviteHtml),
  };
}

/**
 * @param {{
 *   token: string,
 *   ref: string,
 *   patch: Record<string, string>,
 *   fetchImpl?: typeof fetch,
 * }} opts
 * @returns {Promise<{ status: number, body: unknown }>}
 */
export async function applyAuthTemplates({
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
  if (!res.ok) throw new Error(body?.message ?? `HTTP ${res.status}`);
  return { status: res.status, body };
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const token = process.env.SUPABASE_ACCESS_TOKEN;
  const ref = projectRef(url);
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const recoveryHtml = readFileSync(
    join(root, "supabase/templates/recovery.html"),
    "utf8",
  );
  const inviteHtml = readFileSync(
    join(root, "supabase/templates/invite.html"),
    "utf8",
  );
  const patch = buildTemplatePatch({ recoveryHtml, inviteHtml });
  console.log(`Aplicando modelos Auth no projeto ${ref}…`);
  const { status } = await applyAuthTemplates({ token, ref, patch });
  console.log(
    `HTTP ${status}. Recovery e invite atualizados. Conferir Site URL.`,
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
