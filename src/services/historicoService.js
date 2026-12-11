import { supabase } from "./supabase";

// CONSULTAR HISTORICO POR PERIODO
export async function carregarHistorico(
  usuarioId,
  inicio,
  fim
) {

  const { data: dias, error } = await supabase
    .from("hidratacao_diaria")
    .select("id, data, meta_ml")
    .eq("usuario_id", usuarioId)
    .gte("data", inicio)
    .lte("data", fim)
    .order("data");

  if (error) throw error;
  if (!dias.length) return [];

  const ids = dias.map(dia => dia.id);
  const totais = {};
  const detalhes = {};

  let pagina = 0;

  while (true) {

    const { data: registros, error: erroConsumo } =
      await supabase
        .from("consumo")
        .select("id, hidratacao_id, quantidade_ml, data_hora")
        .eq("usuario_id", usuarioId)
        .in("hidratacao_id", ids)
        .order("id")
        .range(pagina, pagina + 499);

    if (erroConsumo) throw erroConsumo;

    registros.forEach(registro => {

      const id = registro.hidratacao_id;

      if (!detalhes[id]) detalhes[id] = [];

      detalhes[id].push(registro);

      totais[id] =
        (totais[id] || 0) + registro.quantidade_ml;
    });

    if (registros.length < 500) break;

    pagina += 500;
  }

  return dias.map(dia => ({
    data: dia.data,
    meta: dia.meta_ml,
    ml: totais[dia.id] || 0,
    registros: detalhes[dia.id] || [],
  }));
}


// EXCLUIR REGISTRO INDIVIDUAL
export async function excluirConsumo(usuarioId, id) {

  const { error } = await supabase
    .from("consumo")
    .delete()
    .eq("usuario_id", usuarioId)
    .eq("id", id)
    .select("id")
    .single();

  if (error) throw error;

  console.log("Registro de consumo excluido.");
}


// CONTAR METAS DIARIAS CONCLUIDAS
export async function carregarDiasConcluidos(
  usuarioId,
  hoje
) {

  let concluidos = 0;
  let limite = hoje;
  let primeiraConsulta = true;

  while (concluidos < 30) {

    let consulta = supabase
      .from("hidratacao_diaria")
      .select("data")
      .eq("usuario_id", usuarioId);

    consulta = primeiraConsulta
      ? consulta.lte("data", limite)
      : consulta.lt("data", limite);

    const { data: dias, error } = await consulta
      .order("data", { ascending: false })
      .limit(30);

    if (error) throw error;
    if (!dias.length) break;

    const registros = await carregarHistorico(
      usuarioId,
      dias[dias.length - 1].data,
      dias[0].data
    );

    concluidos += registros.filter(
      dia => dia.meta > 0 && dia.ml >= dia.meta
    ).length;

    if (dias.length < 30) break;

    limite = dias[dias.length - 1].data;
    primeiraConsulta = false;
  }

  return Math.min(concluidos, 30);
}
