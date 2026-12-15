import { afterEach, expect, test, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";

const requestPasswordReset = vi.hoisted(() => vi.fn());
vi.mock("@/app/entrar/esqueci/actions", () => ({ requestPasswordReset }));

const { ForgotForm } = await import("./forgot-form");

afterEach(() => {
  cleanup();
  requestPasswordReset.mockReset();
});

async function send(email: string) {
  fireEvent.change(screen.getByLabelText("E-mail"), {
    target: { value: email },
  });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Enviar link" }));
  });
}

test("campo de e-mail com autocompletar", () => {
  render(<ForgotForm />);
  expect(screen.getByLabelText("E-mail").getAttribute("autocomplete")).toBe(
    "username",
  );
});

test("depois de enviar, a mensagem neutra em região viva", async () => {
  requestPasswordReset.mockResolvedValue({
    sent: true,
    message: "Se o e-mail estiver cadastrado, enviamos um link.",
  });
  render(<ForgotForm />);
  await send("pedro@example.test");
  expect(requestPasswordReset.mock.calls[0][1].get("email")).toBe(
    "pedro@example.test",
  );
  expect(screen.getByRole("status").textContent).toBe(
    "Se o e-mail estiver cadastrado, enviamos um link.",
  );
  expect(screen.getByRole("alert").textContent).toBe("");
});

test("e-mail inválido: erro ligado ao campo e o texto volta", async () => {
  requestPasswordReset.mockResolvedValue({
    sent: false,
    message: "Digite um e-mail válido.",
    email: "pedro@exemplo",
  });
  render(<ForgotForm />);
  await send("pedro@exemplo");
  const input = screen.getByLabelText("E-mail") as HTMLInputElement;
  expect(screen.getByRole("alert").textContent).toBe(
    "Digite um e-mail válido.",
  );
  expect(input.getAttribute("aria-describedby")).toBe("forgot-error");
  expect(input.value).toBe("pedro@exemplo");
});
