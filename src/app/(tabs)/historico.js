import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";

import { carregarHistorico } from
  "../../services/historicoService";

import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from "react-native";

import {
  CalendarDays,
  Trophy,
  TrendingUp,
  CheckCircle,
  Lock,
} from "lucide-react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppContext } from "../../contexts/AppContext";
import { typography } from "../../styles/typography";

import Cartao from "../../components/Cartao";
import Plantinha from "../../components/Plantinha";
import GraficoConsumo from "../../components/GraficoConsumo";

// TELA DE HISTÓRICO
export default function HistoricoScreen() {

  const insets = useSafeAreaInsets();

  const {
    tema,
    temaAtual,
    usuarioId,
    quantidade,
    metaDiaria,
    progresso,
  } = useAppContext();

  const [periodo, setPeriodo] = useState("Semanal");

  const [historico, setHistorico] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [tentativa, setTentativa] = useState(0);

  const hoje = new Date();

  const dataISO = (data) => {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
  };

  const fim = dataISO(hoje);
  const primeiraData = new Date(hoje);

  if (periodo === "Semanal") {
    primeiraData.setDate(hoje.getDate() - 6);
  }

  if (periodo === "Mensal") {
    primeiraData.setDate(1);
  }

  const inicio = dataISO(primeiraData);

  // ATUALIZAR AO ABRIR A TELA
  useFocusEffect(
    useCallback(() => {

      if (!usuarioId) return;

      let ativo = true;

      async function carregar() {

        setCarregando(true);
        setErro("");
        setHistorico([]);

        try {

          const registros = await carregarHistorico(
            usuarioId,
            inicio,
            fim
          );

          if (ativo) setHistorico(registros);

          console.log("Historico carregado:", registros.length);

        } catch (error) {

          if (ativo) {
            setErro("Não foi possível carregar o histórico.");
          }

          console.error(error.message);

        } finally {

          if (ativo) setCarregando(false);

        }
      }

      carregar();

      return () => {
        ativo = false;
      };

    }, [usuarioId, inicio, fim, quantidade, tentativa])
  );

  const registrosValidos = historico.filter(
    dia => dia.ml > 0
  );

  const diasRegistrados = registrosValidos.length;

  const metasAtingidas = registrosValidos.filter(
    dia => dia.ml >= dia.meta
  ).length;

  const total = registrosValidos.reduce(
    (soma, dia) => soma + dia.ml,
    0
  );

  const media = diasRegistrados > 0
    ? Math.round(total / diasRegistrados)
    : 0;

  const metaAtingida =
    metaDiaria > 0 && quantidade >= metaDiaria;

  const formatar = (valor) =>
    valor.toLocaleString("pt-BR");

  // DADOS DO GRAFICO
  const gerarDados = () => {

    if (periodo === "Diário") {

      const dia = historico.find(
        item => item.data === fim
      );

      return [
        {
          label: "Hoje",
          ml: dia?.ml ?? null,
        },
      ];
    }

    if (periodo === "Semanal") {

      const nomes = [
        "Dom", "Seg", "Ter", "Qua",
        "Qui", "Sex", "Sáb",
      ];

      return Array.from({ length: 7 }, (_, i) => {

        const data = new Date(hoje);
        data.setDate(hoje.getDate() - (6 - i));

        const registro = historico.find(
          item => item.data === dataISO(data)
        );

        return {
          label: nomes[data.getDay()],
          ml: registro?.ml ?? null,
        };
      });
    }

    const ultimoDia = new Date(
      hoje.getFullYear(),
      hoje.getMonth() + 1,
      0
    ).getDate();

    const semanas = Math.ceil(ultimoDia / 7);

    return Array.from({ length: semanas }, (_, i) => {

      const registros = historico.filter(item => {

        const dia = Number(item.data.split("-")[2]);

        return Math.floor((dia - 1) / 7) === i;
      });

      return {
        label: `S${i + 1}`,
        ml: registros.length
          ? registros.reduce(
              (soma, dia) => soma + dia.ml,
              0
            )
          : null,
      };
    });
  };

  const dados = gerarDados();

  // INDICADORES
  const indicadores = [
    {
      icone: CalendarDays,
      valor: carregando || erro ? "—" : String(diasRegistrados),
      titulo: "Dias registrados",
    },
    {
      icone: Trophy,
      valor: carregando || erro ? "—" : String(metasAtingidas),
      titulo: "Metas atingidas",
    },
    {
      icone: TrendingUp,
      valor: `${progresso}%`,
      titulo: "Meta de hoje",
    },
  ];

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: tema.background,
      }}
      contentContainerStyle={[
        styles.container,
        { paddingTop: insets.top + 20 },
      ]}
      showsVerticalScrollIndicator={false}
    >

      {/* CABEÇALHO */}
      <Text style={[
        styles.titulo,
        { color: tema.text },
      ]}>
        Histórico
      </Text>

      <Text style={[
        styles.subtitulo,
        { color: tema.subtitle },
      ]}>
        Acompanhe sua evolução.
      </Text>

      {/* FILTROS */}
      <View style={[
        styles.filtros,
        { backgroundColor: tema.surface },
      ]}>

        {["Diário", "Semanal", "Mensal"].map((item) => {

          const selecionado = periodo === item;

          return (
            <Pressable
              key={item}
              onPress={() => setPeriodo(item)}
              accessibilityRole="button"
              accessibilityState={{
                selected: selecionado,
              }}
              style={[
                styles.filtro,
                {
                  backgroundColor: selecionado
                    ? tema.accent
                    : tema.surface,
                },
              ]}
            >

              <Text style={[
                styles.textoFiltro,
                {
                  color: selecionado
                    ? temaAtual === "dark"
                      ? "#05080B"
                      : "#FFFFFF"
                    : tema.text,
                },
              ]}>
                {item}
              </Text>

            </Pressable>
          );
        })}

      </View>

      {/* PERÍODO */}
      <Cartao style={styles.periodo}>

        <CalendarDays size={20} color={tema.accent} />

        <Text style={[
          styles.label,
          { color: tema.text },
        ]}>
          {periodo === "Diário"
            ? hoje.toLocaleDateString("pt-BR")
            : periodo === "Semanal"
              ? "Últimos 7 dias"
              : hoje.toLocaleDateString("pt-BR", {
                  month: "long",
                  year: "numeric",
                })}
        </Text>

      </Cartao>

      {/* GRÁFICO DE CONSUMO */}
      <Cartao>

        <View style={styles.cabecalhoGrafico}>

          <Text style={[
            styles.secao,
            { color: tema.text, flex: 1 },
          ]}>
            Consumo de água
          </Text>

          <View style={{ alignItems: "flex-end" }}>

            <Text style={[
              styles.detalhe,
              { color: tema.subtitle },
            ]}>
              Média registrada
            </Text>

            <Text style={[
              styles.media,
              { color: tema.accent },
            ]}>
              {!carregando && !erro && diasRegistrados > 0
                ? `${formatar(media)} ml`
                : "—"}
            </Text>

          </View>

        </View>

        <GraficoConsumo
          dados={dados}
          meta={metaDiaria}
        />

        <Text style={[
          styles.detalhe,
          { color: tema.subtitle },
        ]}>
          {carregando
            ? "Carregando histórico..."
            : erro
              ? erro
              : diasRegistrados === 0
                ? "Nenhum consumo registrado neste período."
                : periodo === "Mensal"
                  ? "Total por semana. Média por dia registrado."
                  : "Dados salvos no Supabase."}
        </Text>

      </Cartao>

      {!!erro && (
        <Pressable
          onPress={() => setTentativa(n => n + 1)}
          style={{ padding: 16, alignItems: "center" }}
        >
          <Text style={{ color: tema.accent }}>
            Tentar novamente
          </Text>
        </Pressable>
      )}

      {/* EVOLUÇÃO DA PLANTINHA */}
      <Cartao>

        <Text style={[
          styles.secao,
          { color: tema.text },
        ]}>
          Evolução da plantinha
        </Text>

        <View style={styles.evolucao}>

          {[0, 25, 50, 75, 100].map((fase) => {

            const atingida = fase === 100
              ? metaAtingida
              : progresso >= fase;

            return (
              <View key={fase} style={styles.fase}>

                <View style={{
                  opacity: atingida ? 1 : 0.4,
                }}>
                  <Plantinha
                    progresso={fase}
                    tamanho={46}
                  />
                </View>

                {atingida ? (
                  <CheckCircle
                    size={18}
                    color={tema.accent}
                  />
                ) : (
                  <Lock
                    size={16}
                    color={tema.subtitle}
                  />
                )}

                <Text style={[
                  styles.detalhe,
                  { color: tema.subtitle },
                ]}>
                  {fase}%
                </Text>

              </View>
            );

          })}

        </View>

      </Cartao>

      {/* INDICADORES */}
      <View style={styles.indicadores}>

        {indicadores.map((item) => {

          const Icone = item.icone;

          return (
            <Cartao
              key={item.titulo}
              style={styles.indicador}
            >

              <Icone
                size={22}
                color={tema.accent}
              />

              <Text style={[
                styles.numero,
                { color: tema.text },
              ]}>
                {item.valor}
              </Text>

              <Text style={[
                styles.detalhe,
                {
                  color: tema.subtitle,
                  textAlign: "center",
                },
              ]}>
                {item.titulo}
              </Text>

            </Cartao>
          );

        })}

      </View>

    </ScrollView>
  );
}

// ESTILOS DA TELA
const styles = StyleSheet.create({

  container: {
    paddingHorizontal: 18,
    paddingBottom: 24,
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
  },

  titulo: {
    fontFamily: typography.fonts.bold,
    fontSize: 26,
  },

  subtitulo: {
    fontFamily: typography.fonts.regular,
    fontSize: 13,
    marginTop: 6,
    marginBottom: 20,
  },

  filtros: {
    flexDirection: "row",
    borderRadius: 30,
    padding: 4,
    marginBottom: 14,
  },

  filtro: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 30,
    alignItems: "center",
  },

  textoFiltro: {
    fontFamily: typography.fonts.semibold,
    fontSize: 12,
  },

  periodo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 12,
    marginBottom: 12,
  },

  label: {
    fontFamily: typography.fonts.medium,
    fontSize: 14,
  },

  cabecalhoGrafico: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },

  secao: {
    fontFamily: typography.fonts.bold,
    fontSize: 15,
  },

  media: {
    fontFamily: typography.fonts.bold,
    fontSize: 16,
  },

  detalhe: {
    fontFamily: typography.fonts.regular,
    fontSize: 11,
  },

  evolucao: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    gap: 3,
  },

  fase: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },

  indicadores: {
    flexDirection: "row",
    gap: 8,
  },

  indicador: {
    flex: 1,
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
  },

  numero: {
    fontFamily: typography.fonts.bold,
    fontSize: 18,
  },

});
