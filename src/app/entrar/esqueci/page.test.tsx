import { afterEach, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

vi.mock("./actions", () => ({ requestPasswordReset: vi.fn() }));

const { default: ForgotPage, metadata } = await import("./page");

afterEach(cleanup);

test("mesa dividida com o formulário e o caminho de volta", () => {
  render(<ForgotPage />);
  expect(
    screen.getByRole("heading", { level: 1, name: "Esqueci a senha" }),
  ).toBeDefined();
  expect(screen.getByLabelText("E-mail")).toBeDefined();
  expect(
    screen
      .getByRole("link", { name: "Voltar para Entrar" })
      .getAttribute("href"),
  ).toBe("/entrar");
  expect(metadata.title).toBe("Esqueci a senha · TrilhaJp3");
});
