import { supabase } from "./supabase";

// DATA LOCAL
export function dataLocal() {
  const hoje = new Date();

  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

// CARREGAR CONSUMO DO DIA
export async function carregarConsumoDia(usuarioId, data) {

  const { data: dia, error: erroDia } = await supabase
    .from("hidratacao_diaria")
    .select("id")
    .eq("usuario_id", usuarioId)
    .eq("data", data)
    .maybeSingle();

  if (erroDia) throw erroDia;
  if (!dia) return 0;

  let total = 0;
  let inicio = 0;

  while (true) {

    const { data: registros, error } = await supabase
      .from("consumo")
      .select("quantidade_ml")
      .eq("usuario_id", usuarioId)
      .eq("hidratacao_id", dia.id)
      .order("id")
      .range(inicio, inicio + 499);

    if (error) throw error;

    total += registros.reduce(
      (soma, item) => soma + item.quantidade_ml,
      0
    );

    if (registros.length < 500) break;
    inicio += 500;
  }

  return total;
}

// SALVAR CONSUMO
export async function registrarConsumo(
  usuarioId,
  data,
  meta,
  quantidade
) {

  const { error: erroCriacao } = await supabase
    .from("hidratacao_diaria")
    .upsert(
      {
        usuario_id: usuarioId,
        data,
        meta_ml: meta,
      },
      {
        onConflict: "usuario_id,data",
        ignoreDuplicates: true,
      }
    );

  if (erroCriacao) throw erroCriacao;

  const { data: dia, error: erroDia } = await supabase
    .from("hidratacao_diaria")
    .select("id")
    .eq("usuario_id", usuarioId)
    .eq("data", data)
    .single();

  if (erroDia) throw erroDia;

  const { error } = await supabase
    .from("consumo")
    .insert({
      usuario_id: usuarioId,
      hidratacao_id: dia.id,
      quantidade_ml: quantidade,
    });

  if (error) throw error;

  console.log("Consumo salvo:", quantidade, "ml");
}
