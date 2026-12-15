import { expect, test } from "vitest";
import { restoreProject, restoreUrl } from "./db-restore-project.mjs";

test("restoreUrl aponta POST /v1/projects/{ref}/restore", () => {
  expect(restoreUrl("xnozfvvpsbadsnzeddkj")).toBe(
    "https://api.supabase.com/v1/projects/xnozfvvpsbadsnzeddkj/restore",
  );
  expect(() => restoreUrl("")).toThrow(/ref/);
  expect(() => restoreUrl("ABC")).toThrow(/ref/);
});

test("restoreProject envia Bearer e falha com mensagem da API", async () => {
  const calls = [];
  const ok = await restoreProject({
    token: "sbp_x",
    ref: "xnozfvvpsbadsnzeddkj",
    fetchImpl: async (url, init) => {
      calls.push({ url, init });
      return {
        ok: true,
        status: 200,
        async json() {
          return {};
        },
      };
    },
  });
  expect(ok).toEqual({ status: 200, body: {} });
  expect(calls[0].url).toContain("/restore");
  expect(calls[0].init.method).toBe("POST");
  expect(calls[0].init.headers.Authorization).toBe("Bearer sbp_x");

  await expect(
    restoreProject({
      token: "sbp_x",
      ref: "xnozfvvpsbadsnzeddkj",
      fetchImpl: async () => ({
        ok: false,
        status: 403,
        async json() {
          return { message: "sem permissão" };
        },
      }),
    }),
  ).rejects.toThrow(/sem permissão/);
});
