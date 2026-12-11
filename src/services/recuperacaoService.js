import { createClient } from "@supabase/supabase-js";

const recuperacao = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      storageKey: "hidratacao-recuperacao",
    },
  }
);

export async function cancelarRecuperacao() {
  await recuperacao.auth
    .signOut({ scope: "local" })
    .catch(() => {});
}

// ENVIAR CODIGO
export async function solicitarCodigo(email) {
  await cancelarRecuperacao();

  const { error } = await recuperacao.auth
    .resetPasswordForEmail(
      email.trim().toLowerCase()
    );

  if (error) throw error;

  console.log("Codigo solicitado.");
}

// VALIDAR CODIGO
export async function validarCodigo(email, codigo) {

  const { data, error } =
    await recuperacao.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: codigo.trim(),
      type: "recovery",
    });

  if (error) throw error;

  if (!data.session) {
    throw new Error("Codigo nao confirmado.");
  }

  console.log("Codigo validado com sucesso.");
}

// SALVAR NOVA SENHA
export async function salvarNovaSenha(senha) {

  const { error } =
    await recuperacao.auth.updateUser({
      password: senha,
    });

  if (error) throw error;

  await cancelarRecuperacao();

  console.log("Senha atualizada com sucesso.");
}
