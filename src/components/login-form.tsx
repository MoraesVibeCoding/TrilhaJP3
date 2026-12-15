"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useActionState } from "react";
import { signIn } from "@/app/entrar/actions";

// O destino vem da URL (?de=); o servidor só aceita caminho interno (safeNext).
function NextField() {
  const next = useSearchParams().get("de");
  return next ? <input type="hidden" name="de" value={next} /> : null;
}

// Avisos que chegam pela URL: só textos fixos, nenhum texto da URL vai para a tela.
const NOTICES: Record<string, string> = {
  "senha=trocada": "Senha trocada. Entre com a senha nova.",
  "link=invalido":
    "O link venceu ou já foi usado. Peça outro em Esqueci a senha.",
};

export function LoginNotice() {
  const params = useSearchParams();
  const message = Object.entries(NOTICES).find(([pair]) => {
    const [key, value] = pair.split("=");
    return params.get(key) === value;
  })?.[1];
  return message ? (
    <p className="notice" role="status">
      {message}
    </p>
  ) : null;
}

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, undefined);
  return (
    <form className="login-form" action={action}>
      <p id="login-error" className="login-error" role="alert">
        {state?.error}
      </p>
      <Suspense>
        <NextField />
      </Suspense>
      <label className="login-field">
        E-mail
        <input
          className="login-input"
          type="email"
          name="email"
          autoComplete="username"
          defaultValue={state?.email}
          required
          aria-describedby={state?.error ? "login-error" : undefined}
        />
      </label>
      <label className="login-field">
        Senha
        <input
          className="login-input"
          type="password"
          name="password"
          autoComplete="current-password"
          required
          aria-describedby={state?.error ? "login-error" : undefined}
        />
      </label>
      <button className="primary-button" type="submit" disabled={pending}>
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
