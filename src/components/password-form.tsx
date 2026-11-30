"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useTransition,
  type FormEvent,
} from "react";
import type { PasswordState } from "@/app/(app)/conta/actions";
import type { PasswordErrors } from "@/lib/password";

type Field = keyof PasswordErrors;

// Conta (com a senha atual) e Nova senha (pelo link do e-mail): tasks/senha-spec.md, itens 3 a 5.
export function PasswordForm({
  action,
  withCurrent = false,
  submitLabel,
}: {
  action: (previous: PasswordState, form: FormData) => Promise<PasswordState>;
  withCurrent?: boolean;
  submitLabel: string;
}) {
  const [state, dispatch, pending] = useActionState(action, undefined);
  const [, startSubmit] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const errors = state && !state.ok ? state.errors : {};

  // Erro: foco no primeiro campo errado. Sucesso: limpa as senhas.
  useEffect(() => {
    const form = formRef.current;
    if (!form || !state) return;
    if (state.ok) form.reset();
    else form.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  // Sem o envio nativo o React não limpa o formulário: o erro aparece sem apagar o que foi digitado.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startSubmit(() => dispatch(data));
  }

  const field = (
    name: Field,
    label: string,
    autoComplete: string,
    hint?: string,
  ) => {
    const error = errors[name];
    const describedBy = [hint && `${name}-hint`, error && `${name}-error`]
      .filter(Boolean)
      .join(" ");
    return (
      <label className="login-field">
        {label}
        <input
          className="login-input"
          type="password"
          name={name}
          autoComplete={autoComplete}
          minLength={name === "current" ? undefined : 12}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
        />
        {hint && (
          <span id={`${name}-hint`} className="field-hint">
            {hint}
          </span>
        )}
        {error && (
          <span id={`${name}-error`} className="field-error">
            {error}
          </span>
        )}
      </label>
    );
  };

  return (
    <form
      ref={formRef}
      className="login-form"
      action={dispatch}
      onSubmit={submit}
      noValidate
    >
      <p className="notice" role="status">
        {state?.ok ? state.message : ""}
      </p>
      {withCurrent && field("current", "Senha atual", "current-password")}
      {field(
        "password",
        "Senha nova",
        "new-password",
        withCurrent
          ? "Pelo menos 12 caracteres, diferente da atual."
          : "Pelo menos 12 caracteres.",
      )}
      {field("confirm", "Repita a senha nova", "new-password")}
      <button className="primary-button" type="submit" disabled={pending}>
        {pending ? "Salvando…" : submitLabel}
      </button>
    </form>
  );
}
