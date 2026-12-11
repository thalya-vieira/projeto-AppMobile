import { Pressable, Text, StyleSheet } from "react-native";

import { useAppContext } from "../contexts/AppContext";
import { typography } from "../styles/typography";

// COMPONENTE DE BOTÃO REUTILIZÁVEL
export default function Botao({
  titulo,
  onPress,
  secundario = false,
  disabled = false,
}) {
  const { tema, temaAtual } = useAppContext();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.botao,
        {
          backgroundColor: secundario
            ? "transparent"
            : tema.accent,

          borderColor: tema.accent,
          opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
        },
      ]}
    >
      <Text
        style={[
          styles.texto,
          {
            color: secundario
              ? tema.accent
              : temaAtual === "dark"
                ? "#05080B"
                : "#FFFFFF",
          },
        ]}
      >
        {titulo}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  botao: {
    minHeight: 54,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
  },

  texto: {
    fontFamily: typography.fonts.bold,
    fontSize: typography.sizes.body,
  },
});
