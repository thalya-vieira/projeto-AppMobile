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

// SALVAR PERFIL E META DO DIA
export async function salvarPerfilCompleto(dados, dia) {

  const { data, error } = await supabase
    .rpc("salvar_perfil_hidratacao", {
      p_nome: dados.nome,
      p_nascimento: dados.data_nascimento,
      p_meta: dados.meta_diaria,
      p_lembretes: dados.notificacoes,
      p_tema: dados.tema,
      p_data: dia,
    })
    .single();

  if (error) throw error;

  return data;
}
