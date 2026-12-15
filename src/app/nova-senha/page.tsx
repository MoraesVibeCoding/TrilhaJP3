import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginFrame } from "@/components/login-frame";
import { PasswordForm } from "@/components/password-form";
import { LOGIN_PATH } from "@/lib/auth-redirect";
import { isRecoverySession } from "@/lib/password";
import { createClient } from "@/lib/supabase/server";
import { setNewPassword } from "./actions";

export const metadata: Metadata = { title: "Nova senha · TrilhaJp3" };

// Fora da casca (proposta A, 2026-11-30): quem chega pelo link só tem uma coisa a fazer.
export default function NewPasswordPage() {
  return (
    <LoginFrame title="Nova senha">
      <Suspense>
        <NewPasswordGate />
      </Suspense>
    </LoginFrame>
  );
}

// Lê a sessão: fica atrás de <Suspense> (cacheComponents). A ação confere de novo ao salvar.
export async function NewPasswordGate() {
  // O cliente do Supabase lê o relógio, que não pode entrar na pré-renderização.
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect(LOGIN_PATH);
  if (!isRecoverySession(data.claims)) redirect("/conta");
  return <PasswordForm action={setNewPassword} submitLabel="Salvar senha" />;
}
