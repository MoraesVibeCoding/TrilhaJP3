import type { Metadata } from "next";
import Link from "next/link";
import { ForgotForm } from "@/components/forgot-form";
import { LoginFrame } from "@/components/login-frame";
import { LOGIN_PATH } from "@/lib/auth-redirect";

export const metadata: Metadata = { title: "Esqueci a senha · TrilhaJp3" };

export default function ForgotPage() {
  return (
    <LoginFrame title="Esqueci a senha">
      <p className="login-lead">
        Digite o e-mail da sua conta. Enviamos um link para criar uma senha
        nova.
      </p>
      <ForgotForm />
      <p className="login-note">
        <Link className="text-link" href={LOGIN_PATH}>
          Voltar para Entrar
        </Link>
      </p>
    </LoginFrame>
  );
}
