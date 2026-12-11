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

  let pagina = 0;

  while (true) {

    const { data: registros, error: erroConsumo } =
      await supabase
        .from("consumo")
        .select("hidratacao_id, quantidade_ml")
        .eq("usuario_id", usuarioId)
        .in("hidratacao_id", ids)
        .order("id")
        .range(pagina, pagina + 499);

    if (erroConsumo) throw erroConsumo;

    registros.forEach(registro => {

      const id = registro.hidratacao_id;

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
  }));
}
