import { afterEach, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

vi.mock("@/lib/auth", () => ({
  getCurrentUser: async () => ({
    id: "u1",
    email: "pedro@example.test",
    organizationId: "o1",
  }),
}));
vi.mock("next/server", () => ({ connection: async () => undefined }));
vi.mock("./actions", () => ({ changePassword: vi.fn() }));

const { AccountContent, metadata } = await import("./page");

afterEach(cleanup);

test("mostra o e-mail e o formulário com a senha atual", async () => {
  render(await AccountContent());
  expect(screen.getByText("pedro@example.test")).toBeDefined();
  expect(
    screen.getByRole("heading", { level: 2, name: "Trocar senha" }),
  ).toBeDefined();
  expect(screen.getByLabelText("Senha atual")).toBeDefined();
  expect(screen.getByRole("button", { name: "Trocar senha" })).toBeDefined();
  expect(metadata.title).toBe("Conta · TrilhaJp3");
});
