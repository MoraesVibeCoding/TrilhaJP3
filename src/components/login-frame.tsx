import type { ReactNode } from "react";
import { BrandIcon } from "./brand-icon";

// Proposta B (mesa dividida) da tela Entrar, escolhida pelo Pedro em 2026-10-26.
// Esqueci a senha e Nova senha usam a mesma moldura (proposta A da senha, 2026-11-30).
export function LoginFrame({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="login">
      <aside className="login-band">
        <span className="brand">
          <BrandIcon />
          <span className="brand-name">TrilhaJp3</span>
        </span>
        <p className="login-claim">Projetos e demandas da Moraes Coding.</p>
      </aside>
      <main className="login-main">
        <div className="login-box">
          <h1 className="login-title">{title}</h1>
          {children}
        </div>
      </main>
    </div>
  );
}
