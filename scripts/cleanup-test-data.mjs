#!/usr/bin/env node
// T14 fatia 2: lista e apaga restos de teste (tasks/t14-spec.md).
// Uso: npm run cleanup:test-data              lista usuários @example.test,
//                                           empresas fora da Moraes Coding e anexos delas
//      npm run cleanup:test-data -- --apply   lista, pede "apagar" e só então remove
// Roda no computador do Pedro. Precisa de NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY
// só na sessão do terminal, nunca em arquivo versionado. Saída: 0 ok, 1 falhou.
import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline/promises";
import { pathToFileURL } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { listObjects } from "./storage.mjs";

export const CONFIRM = "apagar";
/** Id fixo da Moraes Coding (supabase/tests/company.test.ts). */
export const KEEP_ORG_ID = "5d35ad87-c91e-4d87-a95a-11d421149f19";
const BUCKET = "attachments";
const PAGE = 1000;

export function isTestEmail(email) {
  return (
    typeof email === "string" && email.toLowerCase().endsWith("@example.test")
  );
}

/** @typedef {{ id: string, email: string }} TestUser */
/** @typedef {{ id: string, name: string }} TestOrg */
/** @typedef {{ path: string, size?: number, type?: string, createdAt?: string }} StoredObject */
/** @typedef {{ users: TestUser[], orgs: TestOrg[], files: StoredObject[] }} Remnants */

/** @returns {Promise<TestUser[]>} */
async function listTestUsers(client) {
  /** @type {TestUser[]} */
  const found = [];
  for (let page = 1; ; page += 1) {
    const { data, error } = await client.auth.admin.listUsers({
      page,
      perPage: PAGE,
    });
    if (error) throw error;
    const users = data?.users ?? [];
    for (const user of users) {
      if (isTestEmail(user.email))
        found.push({ id: user.id, email: user.email });
    }
    if (users.length < PAGE) return found;
  }
}

/** @returns {Promise<TestOrg[]>} */
async function listForeignOrgs(client) {
  /** @type {TestOrg[]} */
  const found = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from("organizations")
      .select("id, name")
      .neq("id", KEEP_ORG_ID)
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) throw error;
    found.push(...data);
    if (data.length < PAGE) return found;
  }
}

/** @returns {Promise<Remnants>} */
export async function listRemnants(client) {
  const [users, orgs] = await Promise.all([
    listTestUsers(client),
    listForeignOrgs(client),
  ]);
  /** @type {StoredObject[]} */
  const files = [];
  for (const org of orgs) {
    files.push(...(await listObjects(client, `${org.id}/`)));
  }
  return { users, orgs, files };
}

/**
 * Só apaga com a palavra exata. Ordem: Storage → empresas (cascata) → usuários Auth.
 * @returns {Promise<{ files: number, orgs: number, users: number }>}
 */
export async function applyCleanup(client, remnants, answer) {
  if (answer.trim() !== CONFIRM) return { files: 0, orgs: 0, users: 0 };

  let files = 0;
  const paths = remnants.files.map((f) => f.path);
  for (let i = 0; i < paths.length; i += 100) {
    const batch = paths.slice(i, i + 100);
    const { data, error } = await client.storage.from(BUCKET).remove(batch);
    if (error) throw error;
    files += data.length;
  }

  let orgs = 0;
  if (remnants.orgs.length) {
    const ids = remnants.orgs.map((o) => o.id);
    if (ids.includes(KEEP_ORG_ID))
      throw new Error("recusa: a lista inclui a Moraes Coding");
    const { error } = await client.from("organizations").delete().in("id", ids);
    if (error) throw error;
    orgs = ids.length;
  }

  let users = 0;
  for (const user of remnants.users) {
    if (!isTestEmail(user.email))
      throw new Error(`recusa: usuário fora de @example.test (${user.email})`);
    const { error } = await client.auth.admin.deleteUser(user.id);
    if (error) throw error;
    users += 1;
  }

  return { files, orgs, users };
}

function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key)
    throw new Error(
      "Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no terminal.",
    );
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function printRemnants(remnants) {
  for (const org of remnants.orgs)
    console.log(`empresa  ${org.id}  ${org.name}`);
  for (const user of remnants.users)
    console.log(`usuário  ${user.id}  ${user.email}`);
  for (const file of remnants.files)
    console.log(`arquivo  ${file.path}  ${file.size ?? 0} B`);
  console.log(
    `${remnants.orgs.length} empresa(s), ${remnants.users.length} usuário(s) @example.test, ${remnants.files.length} arquivo(s).`,
  );
  console.log(`Mantém a Moraes Coding (${KEEP_ORG_ID}).`);
}

async function main(args) {
  const client = adminClient();
  const remnants = await listRemnants(client);
  printRemnants(remnants);
  if (!args.includes("--apply")) return;
  if (
    !remnants.orgs.length &&
    !remnants.users.length &&
    !remnants.files.length
  ) {
    console.log("Nada a remover.");
    return;
  }
  const rl = createInterface({ input: stdin, output: stdout });
  const answer = await rl.question(`Digite "${CONFIRM}" para remover de vez: `);
  rl.close();
  const removed = await applyCleanup(client, remnants, answer);
  if (!removed.files && !removed.orgs && !removed.users) {
    console.log("Nada removido.");
    return;
  }
  console.log(
    `${removed.files} arquivo(s), ${removed.orgs} empresa(s), ${removed.users} usuário(s) removido(s).`,
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
