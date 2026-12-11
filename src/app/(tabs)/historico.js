import { useState } from "react";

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
    quantidade,
    metaDiaria,
    progresso,
  } = useAppContext();

  const [periodo, setPeriodo] = useState("Semanal");

  const hoje = new Date();

  const metaAtingida =
    metaDiaria > 0 && quantidade >= metaDiaria;

  const formatar = (valor) =>
    valor.toLocaleString("pt-BR");

  // ORGANIZAR OS DADOS DO GRÁFICO
  const gerarDados = () => {

    if (periodo === "Diário") {
      return [
        { label: "Hoje", ml: quantidade },
      ];
    }

    if (periodo === "Semanal") {

      const dias = [
        "Dom", "Seg", "Ter", "Qua",
        "Qui", "Sex", "Sáb",
      ];

      return Array.from({ length: 7 }, (_, i) => {

        const data = new Date(hoje);
        data.setDate(hoje.getDate() - (6 - i));

        return {
          label: dias[data.getDay()],
          ml: i === 6 ? quantidade : null,
        };

      });
    }

    const ultimoDia = new Date(
      hoje.getFullYear(),
      hoje.getMonth() + 1,
      0
    ).getDate();

    const semanas = Math.ceil(ultimoDia / 7);

    const semanaAtual = Math.floor(
      (hoje.getDate() - 1) / 7
    );

    return Array.from({ length: semanas }, (_, i) => ({
      label: `S${i + 1}`,
      ml: i === semanaAtual ? quantidade : null,
    }));
  };

  const dados = gerarDados();

  // INDICADORES
  const indicadores = [
    {
      icone: CalendarDays,
      valor: quantidade > 0 ? "1" : "0",
      titulo: "Dia registrado",
    },
    {
      icone: Trophy,
      valor: metaAtingida ? "1" : "0",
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
              {quantidade > 0
                ? `${formatar(quantidade)} ml`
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
          Dados da sessão atual. O histórico permanente
          será integrado ao banco de dados.
        </Text>

      </Cartao>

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
