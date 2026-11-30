import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm, LoginNotice } from "@/components/login-form";
import { LoginFrame } from "@/components/login-frame";
import { FORGOT_PATH } from "@/lib/auth-redirect";

export const metadata: Metadata = { title: "Entrar · TrilhaJp3" };

export default function LoginPage() {
  return (
    <LoginFrame title="Entrar">
      <Suspense>
        <LoginNotice />
      </Suspense>
      <LoginForm />
      <p className="login-note">
        <Link className="text-link" href={FORGOT_PATH}>
          Esqueci a senha
        </Link>
      </p>
    </LoginFrame>
  );
}
