import { View, Text, StyleSheet } from "react-native";

import { useAppContext } from "../contexts/AppContext";
import { typography } from "../styles/typography";

// GRÁFICO DE CONSUMO REUTILIZÁVEL
export default function GraficoConsumo({
  dados = [],
  meta = 2000,
}) {
  const { tema } = useAppContext();

  const maiorValor = Math.max(
    1,
    meta,
    ...dados.map((item) => item.ml || 0)
  );

  return (
    <View style={styles.grafico}>

      {dados.map((item, index) => (

        <View key={index} style={styles.coluna}>

          <Text style={[
            styles.valor,
            { color: tema.subtitle },
          ]}>
            {item.ml === null
              ? "—"
              : item.ml.toLocaleString("pt-BR")}
          </Text>

          <View style={[
            styles.trilho,
            { backgroundColor: tema.progressTrack },
          ]}>

            <View style={[
              styles.barra,
              {
                height: ((item.ml || 0) / maiorValor) * 125,
                backgroundColor: tema.accent,
              },
            ]} />

          </View>

          <Text style={[
            styles.label,
            { color: tema.subtitle },
          ]}>
            {item.label}
          </Text>

        </View>

      ))}

    </View>
  );
}

const styles = StyleSheet.create({
  grafico: {
    flexDirection: "row",
    justifyContent: "space-around",
    gap: 6,
    marginVertical: 18,
  },

  coluna: {
    flex: 1,
    alignItems: "center",
    gap: 8,
  },

  trilho: {
    height: 125,
    width: "75%",
    maxWidth: 42,
    borderRadius: 6,
    justifyContent: "flex-end",
    overflow: "hidden",
  },

  barra: {
    width: "100%",
    borderRadius: 6,
  },

  valor: {
    fontFamily: typography.fonts.medium,
    fontSize: 10,
  },

  label: {
    fontFamily: typography.fonts.regular,
    fontSize: 11,
  },
});
