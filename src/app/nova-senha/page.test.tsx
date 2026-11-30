import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

const claims = vi.hoisted(() => ({ current: null as object | null }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      getClaims: async () => ({
        data: claims.current && { claims: claims.current },
      }),
    },
  }),
}));
vi.mock("next/server", () => ({ connection: async () => undefined }));
vi.mock("./actions", () => ({ setNewPassword: vi.fn() }));

const {
  default: NewPasswordPage,
  NewPasswordGate,
  metadata,
} = await import("./page");

beforeEach(() => {
  claims.current = { amr: [{ method: "otp", timestamp: 1 }] };
});
afterEach(cleanup);

test("fora da casca: a faixa da marca e o título Nova senha, sem navegação", () => {
  render(<NewPasswordPage />);
  expect(screen.getByRole("complementary").textContent).toContain("TrilhaJp3");
  expect(screen.queryByRole("navigation")).toBeNull();
  expect(
    screen.getByRole("heading", { level: 1, name: "Nova senha" }),
  ).toBeDefined();
  expect(metadata.title).toBe("Nova senha · TrilhaJp3");
});

test("sessão do link: 2 campos, sem a senha atual", async () => {
  render(await NewPasswordGate());
  expect(screen.queryByLabelText("Senha atual")).toBeNull();
  expect(screen.getByRole("button", { name: "Salvar senha" })).toBeDefined();
});

test("sem sessão vai para /entrar", async () => {
  claims.current = null;
  await expect(NewPasswordGate()).rejects.toThrow("redirect:/entrar");
});

test("sessão de login com senha vai para a Conta", async () => {
  claims.current = { amr: [{ method: "password", timestamp: 1 }] };
  await expect(NewPasswordGate()).rejects.toThrow("redirect:/conta");
});
