import { afterEach, expect, test, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import type { PasswordState } from "@/app/(app)/conta/actions";
import { PasswordForm } from "./password-form";

afterEach(cleanup);

const failing = (state: PasswordState) =>
  vi.fn<(previous: PasswordState, form: FormData) => Promise<PasswordState>>(
    async () => state,
  );

async function submit(label: string) {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: label }));
  });
}

test("Nova senha: 2 campos, sem a senha atual, com a regra dos 12 caracteres", () => {
  render(
    <PasswordForm action={failing(undefined)} submitLabel="Salvar senha" />,
  );
  expect(screen.queryByLabelText("Senha atual")).toBeNull();
  const password = screen.getByLabelText(/^Senha nova/);
  expect(password.getAttribute("autocomplete")).toBe("new-password");
  expect(password.getAttribute("minlength")).toBe("12");
  expect(screen.getByText("Pelo menos 12 caracteres.")).toBeDefined();
  expect(
    screen.getByLabelText("Repita a senha nova").getAttribute("autocomplete"),
  ).toBe("new-password");
});

test("Conta: pede a senha atual e diz que a nova precisa ser diferente", () => {
  render(
    <PasswordForm
      action={failing(undefined)}
      withCurrent
      submitLabel="Trocar senha"
    />,
  );
  expect(
    screen.getByLabelText("Senha atual").getAttribute("autocomplete"),
  ).toBe("current-password");
  expect(
    screen.getByText("Pelo menos 12 caracteres, diferente da atual."),
  ).toBeDefined();
});

test("erro ao lado do campo, ligado a ele, com foco e sem apagar o que foi digitado", async () => {
  const action = failing({
    ok: false,
    errors: { current: "A senha atual não confere." },
  });
  render(
    <PasswordForm action={action} withCurrent submitLabel="Trocar senha" />,
  );
  const current = screen.getByLabelText("Senha atual") as HTMLInputElement;
  fireEvent.change(current, { target: { value: "senha-errada-123" } });
  await submit("Trocar senha");
  expect(action).toHaveBeenCalledOnce();
  expect(action.mock.calls[0][1].get("current")).toBe("senha-errada-123");
  expect(current.getAttribute("aria-invalid")).toBe("true");
  const error = screen.getByText("A senha atual não confere.");
  expect(current.getAttribute("aria-describedby")).toContain(error.id);
  expect(document.activeElement).toBe(current);
  expect(current.value).toBe("senha-errada-123");
});

test("erro da confirmação marca só a confirmação", async () => {
  render(
    <PasswordForm
      action={failing({
        ok: false,
        errors: { confirm: "As 2 senhas não são iguais." },
      })}
      submitLabel="Salvar senha"
    />,
  );
  await submit("Salvar senha");
  expect(
    screen.getByLabelText(/^Senha nova/).getAttribute("aria-invalid"),
  ).toBeNull();
  const confirm = screen.getByLabelText(/^Repita a senha nova/);
  expect(confirm.getAttribute("aria-invalid")).toBe("true");
  expect(document.activeElement).toBe(confirm);
});

test("sucesso: aviso em região viva e campos limpos", async () => {
  render(
    <PasswordForm
      action={failing({ ok: true, message: "Senha trocada." })}
      withCurrent
      submitLabel="Trocar senha"
    />,
  );
  const current = screen.getByLabelText("Senha atual") as HTMLInputElement;
  fireEvent.change(current, { target: { value: "senha-atual-123" } });
  await submit("Trocar senha");
  expect(screen.getByRole("status").textContent).toBe("Senha trocada.");
  expect(current.value).toBe("");
});
