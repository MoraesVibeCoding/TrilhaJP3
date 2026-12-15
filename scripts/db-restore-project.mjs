#!/usr/bin/env node
// Restaura (unpause) um projeto Free pausado via Management API.
// Fonte: https://supabase.com/docs/reference/api/v1-restore-a-project
// Uso: npm run db:restore-project
// Precisa de NEXT_PUBLIC_SUPABASE_URL (do projeto a restaurar) e SUPABASE_ACCESS_TOKEN.
// Saída: 0 ok, 1 falhou. Roda no computador do Pedro; não grava token.
import { pathToFileURL } from "node:url";
import { projectRef } from "./db-migrate.mjs";

/** @param {string} ref */
export function restoreUrl(ref) {
  if (!/^[a-z0-9]{20}$/.test(ref ?? ""))
    throw new Error("ref do projeto inválido");
  return `https://api.supabase.com/v1/projects/${ref}/restore`;
}

/**
 * @param {{ token: string, ref: string, fetchImpl?: typeof fetch }} opts
 * @returns {Promise<{ status: number, body: unknown }>}
 */
export async function restoreProject({
  token,
  ref,
  fetchImpl = globalThis.fetch,
}) {
  if (!token) throw new Error("falta SUPABASE_ACCESS_TOKEN");
  const res = await fetchImpl(restoreUrl(ref), {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.message ?? `HTTP ${res.status}`);
  return { status: res.status, body };
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const token = process.env.SUPABASE_ACCESS_TOKEN;
  const ref = projectRef(url);
  console.log(`Restaurando projeto ${ref}…`);
  const { status } = await restoreProject({ token, ref });
  console.log(
    `HTTP ${status}. Aguarde o DNS voltar (1–2 min) e rode o CI de novo.`,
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
