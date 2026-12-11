import { supabase } from "./supabase";

const formatar = (alarme) => ({
  ...alarme,
  horario: alarme.horario.slice(0, 5),
});

// CARREGAR ALARMES
export async function carregarAlarmes(usuarioId) {

  const alarmes = [];

  for (let inicio = 0; ; inicio += 500) {

    const { data, error } = await supabase
      .from("alarme")
      .select("id, horario, ativo")
      .eq("usuario_id", usuarioId)
      .order("horario")
      .range(inicio, inicio + 499);

    if (error) throw error;

    alarmes.push(...data.map(formatar));

    if (data.length < 500) break;
  }

  return alarmes;
}

// CADASTRAR ALARME
export async function criarAlarme(usuarioId, horario) {

  const { data, error } = await supabase
    .from("alarme")
    .insert({
      usuario_id: usuarioId,
      horario,
      ativo: true,
    })
    .select()
    .single();

  if (error) throw error;

  return formatar(data);
}

// ATUALIZAR ALARME
export async function atualizarAlarme(
  usuarioId,
  id,
  dados
) {

  const { data, error } = await supabase
    .from("alarme")
    .update(dados)
    .eq("usuario_id", usuarioId)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return formatar(data);
}

// EXCLUIR ALARME
export async function removerAlarme(usuarioId, id) {

  const { error } = await supabase
    .from("alarme")
    .delete()
    .eq("usuario_id", usuarioId)
    .eq("id", id)
    .select("id")
    .single();

  if (error) throw error;
}
