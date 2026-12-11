import { View, StyleSheet } from "react-native";

import { useAppContext } from "../contexts/AppContext";

// COMPONENTE DE CARTÃO REUTILIZÁVEL
export default function Cartao({ children, style }) {

  const { tema } = useAppContext();

  return (
    <View
      style={[
        styles.cartao,
        {
          backgroundColor: tema.surface,
          borderColor: tema.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  cartao: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
    marginBottom: 16,
  },
});
