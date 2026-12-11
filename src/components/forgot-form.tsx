"use client";

import { useActionState } from "react";
import { requestPasswordReset } from "@/app/entrar/esqueci/actions";

// Esqueci a senha (tasks/senha-spec.md, item 1): a resposta é a mesma para qualquer e-mail válido.
export function ForgotForm() {
  const [state, action, pending] = useActionState(
    requestPasswordReset,
    undefined,
  );
  const error = state && !state.sent ? state.message : "";
  return (
    <form className="login-form" action={action}>
      <p className="notice" role="status">
        {state?.sent ? state.message : ""}
      </p>
      <p id="forgot-error" className="login-error" role="alert">
        {error}
      </p>
      <label className="login-field">
        E-mail
        <input
          className="login-input"
          type="email"
          name="email"
          autoComplete="username"
          defaultValue={state && !state.sent ? state.email : undefined}
          required
          aria-describedby={error ? "forgot-error" : undefined}
        />
      </label>
      <button className="primary-button" type="submit" disabled={pending}>
        {pending ? "Enviando…" : "Enviar link"}
      </button>
    </form>
  );
}
