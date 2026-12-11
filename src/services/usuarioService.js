import { supabase } from "./supabase";

// CRIAR PERFIL CASO NAO EXISTA E CARREGAR DADOS
export async function carregarPerfil(id) {

  const { error: erroCriacao } = await supabase
    .from("usuario")
    .upsert(
      { id },
      {
        onConflict: "id",
        ignoreDuplicates: true,
      }
    );

  if (erroCriacao) throw erroCriacao;

  const { data, error } = await supabase
    .from("usuario")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;

  return data;
}

// ATUALIZAR PERFIL
export async function atualizarPerfil(id, dados) {

  const { data, error } = await supabase
    .from("usuario")
    .update(dados)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return data;
}
