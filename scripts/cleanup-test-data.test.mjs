import { expect, test } from "vitest";
import {
  CONFIRM,
  KEEP_ORG_ID,
  applyCleanup,
  isTestEmail,
} from "./cleanup-test-data.mjs";

test("isTestEmail só aceita o domínio @example.test", () => {
  expect(isTestEmail("a@example.test")).toBe(true);
  expect(isTestEmail("A@Example.TEST")).toBe(true);
  expect(isTestEmail("pedro@moraescoding.com")).toBe(false);
  expect(isTestEmail("example.test@outra.com")).toBe(false);
});

test("KEEP_ORG_ID é a Moraes Coding da company.test", () => {
  expect(KEEP_ORG_ID).toBe("5d35ad87-c91e-4d87-a95a-11d421149f19");
});

test("applyCleanup sem a palavra apagar não chama o cliente", async () => {
  const client = {
    storage: {
      from() {
        throw new Error("não deveria tocar o Storage");
      },
    },
    from() {
      throw new Error("não deveria tocar o banco");
    },
    auth: {
      admin: {
        deleteUser() {
          throw new Error("não deveria apagar usuário");
        },
      },
    },
  };
  const remnants = {
    users: [{ id: "u1", email: "a@example.test" }],
    orgs: [{ id: "o1", name: "Lixo" }],
    files: [{ path: "o1/t/x.pdf" }],
  };
  expect(await applyCleanup(client, remnants, "sim")).toEqual({
    files: 0,
    orgs: 0,
    users: 0,
  });
  expect(await applyCleanup(client, remnants, "")).toEqual({
    files: 0,
    orgs: 0,
    users: 0,
  });
  expect(CONFIRM).toBe("apagar");
});

test("applyCleanup com apagar remove arquivos, empresas e usuários nessa ordem", async () => {
  const calls = [];
  const client = {
    storage: {
      from(bucket) {
        return {
          async remove(paths) {
            calls.push(["storage.remove", bucket, paths]);
            return { data: paths.map((path) => ({ name: path })), error: null };
          },
        };
      },
    },
    from(table) {
      return {
        delete() {
          return {
            in(column, ids) {
              calls.push(["db.delete", table, column, ids]);
              return Promise.resolve({ error: null });
            },
          };
        },
      };
    },
    auth: {
      admin: {
        async deleteUser(id) {
          calls.push(["auth.deleteUser", id]);
          return { error: null };
        },
      },
    },
  };
  const remnants = {
    users: [
      { id: "u1", email: "a@example.test" },
      { id: "u2", email: "b@example.test" },
    ],
    orgs: [{ id: "o1", name: "Lixo" }],
    files: [{ path: "o1/t/x.pdf" }, { path: "o1/t/y.pdf" }],
  };
  expect(await applyCleanup(client, remnants, CONFIRM)).toEqual({
    files: 2,
    orgs: 1,
    users: 2,
  });
  expect(calls[0]).toEqual([
    "storage.remove",
    "attachments",
    ["o1/t/x.pdf", "o1/t/y.pdf"],
  ]);
  expect(calls[1]).toEqual(["db.delete", "organizations", "id", ["o1"]]);
  expect(calls.slice(2)).toEqual([
    ["auth.deleteUser", "u1"],
    ["auth.deleteUser", "u2"],
  ]);
});
