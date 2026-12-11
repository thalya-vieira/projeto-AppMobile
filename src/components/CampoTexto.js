import {
  View,
  Text,
  TextInput,
  StyleSheet,
} from "react-native";

import { useAppContext } from "../contexts/AppContext";
import { typography } from "../styles/typography";

// CAMPO DE TEXTO REUTILIZÁVEL
export default function CampoTexto({
  titulo,
  valor,
  onChangeText,
  placeholder,
  keyboardType = "default",
  icone: Icone,
  unidade,
}) {
  const { tema } = useAppContext();

  return (
    <View style={styles.container}>

      <Text style={[styles.titulo, { color: tema.text }]}>
        {titulo}
      </Text>

      <View
        style={[
          styles.campo,
          {
            backgroundColor: tema.inputBackground,
            borderColor: tema.border,
          },
        ]}
      >
        {Icone && (
          <Icone color={tema.accent} size={20} />
        )}

        <TextInput
          value={valor}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={tema.subtitle}
          keyboardType={keyboardType}
          accessibilityLabel={titulo}
          style={[styles.input, { color: tema.text }]}
        />

        {unidade && (
          <Text style={{ color: tema.subtitle }}>
            {unidade}
          </Text>
        )}

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 18,
  },

  titulo: {
    fontFamily: typography.fonts.medium,
    fontSize: 14,
    marginBottom: 8,
  },

  campo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    minHeight: 54,
    paddingHorizontal: 14,
  },

  input: {
    flex: 1,
    fontFamily: typography.fonts.regular,
    fontSize: 16,
    paddingVertical: 12,
  },
});
