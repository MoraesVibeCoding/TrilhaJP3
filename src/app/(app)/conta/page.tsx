import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PasswordForm } from "@/components/password-form";
import { getCurrentUser } from "@/lib/auth";
import { changePassword } from "./actions";

export const metadata: Metadata = { title: "Conta · TrilhaJp3" };

// Proposta A da senha (2026-11-30): página simples na casca, formulário do tamanho do login.
export default function AccountPage() {
  return (
    <>
      <h1>Conta</h1>
      <Suspense>
        <AccountContent />
      </Suspense>
    </>
  );
}

// Lê a sessão: fica atrás de <Suspense> (cacheComponents).
export async function AccountContent() {
  // O cliente do Supabase lê o relógio, que não pode entrar na pré-renderização.
  await connection();
  const user = await getCurrentUser();
  return (
    <>
      <p className="account-email">
        Você entra como <strong>{user.email}</strong>
      </p>
      <h2>Trocar senha</h2>
      <div className="account-form">
        <PasswordForm
          action={changePassword}
          withCurrent
          submitLabel="Trocar senha"
        />
      </div>
    </>
  );
}
