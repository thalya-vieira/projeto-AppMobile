import { View, Text, StyleSheet } from "react-native";

import { useAppContext } from "../contexts/AppContext";
import { typography } from "../styles/typography";

// BARRA DE PROGRESSO DA HIDRATAÇÃO
export default function BarraProgresso({
  quantidade = 0,
  meta = 2000,
}) {
  const { tema } = useAppContext();

  // CALCULAR O PERCENTUAL
  const percentual = meta > 0
    ? Math.max(0, Math.round((quantidade / meta) * 100))
    : 0;

  const progresso = Math.min(percentual, 100);
  const restante = Math.max(meta - quantidade, 0);

  return (
    <View style={styles.container}>

      <View style={styles.cabecalho}>

        <Text style={[styles.quantidade, {
          color: tema.accent,
        }]}>
          {quantidade} ml
        </Text>

        <Text style={[styles.meta, {
          color: tema.subtitle,
        }]}>
          / {meta} ml
        </Text>

      </View>

      <View style={[
        styles.trilho,
        { backgroundColor: tema.progressTrack },
      ]}>
        <View
          style={[
            styles.progresso,
            {
              width: `${progresso}%`,
              backgroundColor: tema.accent,
            },
          ]}
        />
      </View>

      <Text style={[styles.percentual, {
        color: tema.accent,
      }]}>
        {percentual}% da meta
      </Text>

      <Text style={[styles.mensagem, {
        color: tema.subtitle,
      }]}>
        {meta > 0 && restante === 0
          ? "Parabéns! Meta atingida."
          : `Faltam ${restante} ml para sua meta.`}
      </Text>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },

  cabecalho: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },

  quantidade: {
    fontFamily: typography.fonts.bold,
    fontSize: 28,
  },

  meta: {
    fontFamily: typography.fonts.regular,
    fontSize: 14,
  },

  trilho: {
    height: 12,
    borderRadius: 20,
    overflow: "hidden",
  },

  progresso: {
    height: "100%",
    borderRadius: 20,
  },

  percentual: {
    fontFamily: typography.fonts.semibold,
    textAlign: "right",
    fontSize: 14,
  },

  mensagem: {
    fontFamily: typography.fonts.regular,
    fontSize: 13,
  },
});
