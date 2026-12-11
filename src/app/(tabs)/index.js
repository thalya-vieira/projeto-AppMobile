import { Pressable, ScrollView, Text, View } from "react-native";

import { useAppContext } from "../../contexts/AppContext";

export default function InicioScreen() {
  const { tema, nomeUsuario } = useAppContext();
  const quantidade = 4;
  const meta = 8;
  const progresso = Math.round((quantidade / meta) * 100);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: tema.background }}
      contentContainerStyle={{ padding: 20, paddingTop: 64, paddingBottom: 40 }}
    >
      <Text style={{ color: tema.subtitle, fontSize: 15 }}>
        Olá, {nomeUsuario.trim() || "aguado"} 👋
      </Text>
      <Text style={{ color: tema.text, fontSize: 28, fontWeight: "800", marginTop: 4 }}>
        Bora beber água?
      </Text>

      <View
        style={{
          alignItems: "center",
          marginTop: 24,
          marginBottom: 20,
          borderRadius: 28,
          backgroundColor: tema.surface,
          paddingVertical: 28,
          shadowColor: "#86A8B8",
          shadowOpacity: 0.12,
          shadowRadius: 16,
          elevation: 3,
        }}
      >
        <Text style={{ fontSize: 90 }}>🌱</Text>
        <Text style={{ color: tema.text, fontSize: 18, fontWeight: "700", marginTop: 8 }}>
          Sua plantinha está crescendo
        </Text>
      </View>

      <View
        style={{
          backgroundColor: tema.surface,
          borderRadius: 22,
          padding: 18,
        }}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ color: tema.text, fontSize: 17, fontWeight: "700" }}>Progresso diário</Text>
          <Text style={{ color: "#1D6FA5", fontSize: 17, fontWeight: "800" }}>
            {quantidade}/{meta} copos
          </Text>
        </View>

        <View
          style={{
            height: 14,
            borderRadius: 10,
            backgroundColor: "#DDEBF1",
            marginTop: 16,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              height: "100%",
              width: `${progresso}%`,
              borderRadius: 10,
              backgroundColor: "#51A9D6",
            }}
          />
        </View>

        <Text style={{ color: tema.subtitle, textAlign: "center", marginTop: 10 }}>
          {progresso}% da meta concluída
        </Text>

        <Pressable
          style={{
            backgroundColor: "#51A9D6",
            marginTop: 18,
            borderRadius: 16,
            minHeight: 54,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: "#FFFFFF", fontSize: 17, fontWeight: "800" }}>+ Registrar copo</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
