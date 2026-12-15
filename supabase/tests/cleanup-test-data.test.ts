// T14 fatia 2: limpeza dos restos de teste (tasks/t14-spec.md).
import { afterAll, beforeAll, expect, test } from "vitest";
import {
  CONFIRM,
  KEEP_ORG_ID,
  applyCleanup,
  listRemnants,
} from "../../scripts/cleanup-test-data.mjs";
import { listObjects } from "../../scripts/storage.mjs";
import { admin, fixture, type TestUser } from "./fixture";

const { run, cleanup, createUser, createOrg } = fixture("t14");
const BUCKET = "attachments";

let a: TestUser;
let org: string;
let path: string;

beforeAll(async () => {
  a = await createUser("a");
  org = await createOrg("EmpresaLixo", a.id);
  const project = await a.client
    .from("projects")
    .insert({ organization_id: org, name: `Site ${run}` })
    .select("id")
    .single();
  if (project.error) throw project.error;
  const demand = await a.client
    .from("tasks")
    .insert({
      organization_id: org,
      project_id: project.data.id,
      title: `Demanda ${run}`,
    })
    .select("id")
    .single();
  if (demand.error) throw demand.error;
  path = `${org}/${demand.data.id}/${crypto.randomUUID()}-nota.pdf`;
  const upload = await admin.storage
    .from(BUCKET)
    .upload(
      path,
      new Blob([new Uint8Array(500).fill(3)], { type: "application/pdf" }),
      { contentType: "application/pdf" },
    );
  if (upload.error) throw upload.error;
  const row = await a.client.from("attachments").insert({
    organization_id: org,
    task_id: demand.data.id,
    storage_path: path,
    file_name: "nota.pdf",
  });
  if (row.error) throw row.error;
}, 60_000);

afterAll(async () => {
  await admin.storage
    .from(BUCKET)
    .remove([path])
    .catch(() => undefined);
  // O teste com confirmação já remove empresa e usuário; o fixture tenta de novo.
  await cleanup().catch(() => undefined);
}, 60_000);

test("lista acha usuários @example.test e empresas que não são a Moraes Coding", async () => {
  const remnants = await listRemnants(admin);
  expect(remnants.orgs.some((o) => o.id === org)).toBe(true);
  expect(remnants.orgs.every((o) => o.id !== KEEP_ORG_ID)).toBe(true);
  expect(remnants.users.some((u) => u.id === a.id)).toBe(true);
  expect(remnants.users.every((u) => u.email.endsWith("@example.test"))).toBe(
    true,
  );
  expect(remnants.files.some((f) => f.path === path)).toBe(true);
});

test("sem 'apagar' não apaga; com a confirmação, apaga só o que a lista passou", async () => {
  const email = (await admin.auth.admin.getUserById(a.id)).data.user!.email!;
  const mine = {
    users: [{ id: a.id, email }],
    orgs: [{ id: org, name: `EmpresaLixo ${run}` }],
    files: [{ path }],
  };

  expect(await applyCleanup(admin, mine, "sim")).toEqual({
    files: 0,
    orgs: 0,
    users: 0,
  });
  expect((await listObjects(admin, `${org}/`)).map((o) => o.path)).toEqual([
    path,
  ]);
  expect(
    (await admin.from("organizations").select("id").eq("id", org).maybeSingle())
      .data?.id,
  ).toBe(org);

  expect(await applyCleanup(admin, mine, CONFIRM)).toEqual({
    files: 1,
    orgs: 1,
    users: 1,
  });
  expect(await listObjects(admin, `${org}/`)).toEqual([]);
  expect(
    (await admin.from("organizations").select("id").eq("id", org).maybeSingle())
      .data,
  ).toBeNull();
  expect((await admin.auth.admin.getUserById(a.id)).data.user).toBeNull();

  const kept = await admin
    .from("organizations")
    .select("id, name")
    .eq("id", KEEP_ORG_ID)
    .single();
  expect(kept.error).toBeNull();
  expect(kept.data).toEqual({ id: KEEP_ORG_ID, name: "Moraes Coding" });
});
