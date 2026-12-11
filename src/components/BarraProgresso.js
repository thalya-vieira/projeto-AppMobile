import { View, Text, StyleSheet } from "react-native";
import { Droplet } from "lucide-react-native";

import { useAppContext } from "../contexts/AppContext";
import { typography } from "../styles/typography";

export default function BarraProgresso({
  quantidade = 0,
  meta = 2000,
}) {
  const { tema } = useAppContext();

  // CALCULAR O PROGRESSO
  const percentual = meta > 0
    ? Math.max(0, Math.round((quantidade / meta) * 100))
    : 0;

  const progresso = Math.min(percentual, 100);

  // FORMATAR OS NÚMEROS
  const formatar = (valor) =>
    valor.toLocaleString("pt-BR");

  return (
    <View style={styles.container}>

      <Droplet
        size={34}
        color={tema.accent}
        strokeWidth={2}
      />

      <View style={styles.conteudo}>

        <View style={styles.cabecalho}>

          <Text style={[
            styles.texto,
            { color: tema.text },
          ]}>
            {formatar(quantidade)} ml de {formatar(meta)} ml
          </Text>

          <Text style={[
            styles.texto,
            { color: tema.text },
          ]}>
            {percentual}%
          </Text>

        </View>

        <View style={[
          styles.trilho,
          { backgroundColor: tema.progressTrack },
        ]}>

          <View style={[
            styles.progresso,
            {
              width: `${progresso}%`,
              backgroundColor: tema.accent,
            },
          ]} />

        </View>

      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },

  conteudo: {
    flex: 1,
    gap: 10,
  },

  cabecalho: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 6,
  },

  texto: {
    fontFamily: typography.fonts.semibold,
    fontSize: 13,
  },

  trilho: {
    height: 11,
    borderRadius: 20,
    overflow: "hidden",
  },

  progresso: {
    height: "100%",
    borderRadius: 20,
  },
});
