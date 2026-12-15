// Senha (tasks/senha-spec.md, itens 2 e 7): usuários próprios e links do e-mail gerados pela API administrativa.
// Nenhum e-mail de verdade sai: o generateLink devolve o token que o modelo de e-mail mandaria.
import { createClient } from "@supabase/supabase-js";

const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL!;
const noSession = { auth: { persistSession: false, autoRefreshToken: false } };

export const admin = () =>
  createClient(url(), process.env.SUPABASE_SERVICE_ROLE_KEY!, noSession);

export const testEmail = () =>
  `e2e-senha-${crypto.randomUUID().slice(0, 8)}@example.test`;

// Usuário com senha; com empresa, ele também passa pela casca do app.
export async function newUser(organizationId?: string) {
  const email = testEmail();
  const password = crypto.randomUUID();
  const { data, error } = await admin().auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) throw error;
  if (organizationId) {
    const link = await admin().from("memberships").insert({
      organization_id: organizationId,
      user_id: data.user.id,
      role: "member",
    });
    if (link.error) throw link.error;
  }
  return { id: data.user.id, email, password };
}

export async function removeUser(id: string) {
  await admin().from("memberships").delete().eq("user_id", id);
  await admin().auth.admin.deleteUser(id);
}

// O caminho que o modelo de e-mail monta: /auth/confirm?token_hash=…&type=…
export async function emailLink(type: "recovery" | "invite", email: string) {
  const { data, error } = await admin().auth.admin.generateLink({
    type,
    email,
  });
  if (error) throw error;
  return {
    userId: data.user.id,
    path: `/auth/confirm?token_hash=${data.properties.hashed_token}&type=${type}`,
  };
}

// Confere a senha direto no Auth, sem depender de a pessoa ter empresa.
export async function canSignIn(email: string, password: string) {
  const anon = createClient(
    url(),
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    noSession,
  );
  const { error } = await anon.auth.signInWithPassword({ email, password });
  return !error;
}
