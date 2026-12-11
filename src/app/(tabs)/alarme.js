import { useState } from "react";
import { Pressable, ScrollView, Switch, Text, View } from "react-native";

import { useAppContext } from "../../contexts/AppContext";

const horarios = ["08:00", "10:30", "13:00", "15:30", "18:00", "20:30"];

export default function AlarmeScreen() {
  const { tema } = useAppContext();
  const [ativo, setAtivo] = useState(true);
  const [selecionado, setSelecionado] = useState("10:30");

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: tema.background }}
      contentContainerStyle={{ padding: 20, paddingTop: 64, paddingBottom: 40 }}
    >
      <Text style={{ color: tema.text, fontSize: 28, fontWeight: "800" }}>Alarmes</Text>
      <Text style={{ color: tema.subtitle, marginTop: 6, marginBottom: 20 }}>
        Escolha os horários para hidratar
      </Text>

      <View
        style={{
          backgroundColor: tema.surface,
          borderRadius: 22,
          padding: 18,
          marginBottom: 18,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View>
          <Text style={{ color: tema.text, fontSize: 17, fontWeight: "800" }}>Lembretes ativos</Text>
          <Text style={{ color: tema.subtitle, marginTop: 3 }}>Avisar ao longo do dia</Text>
        </View>
        <Switch
          value={ativo}
          onValueChange={setAtivo}
          thumbColor="#FFFFFF"
          trackColor={{ false: "#CBD5E1", true: "#51A9D6" }}
        />
      </View>

      <View style={{ backgroundColor: tema.surface, borderRadius: 22, padding: 18 }}>
        <Text style={{ color: tema.text, fontSize: 17, fontWeight: "800", marginBottom: 14 }}>
          Próximos lembretes
        </Text>

        {horarios.map((horario) => {
          const marcado = horario === selecionado;

          return (
            <Pressable
              key={horario}
              onPress={() => setSelecionado(horario)}
              style={{
                minHeight: 58,
                borderRadius: 14,
                marginBottom: 9,
                paddingHorizontal: 16,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                backgroundColor: marcado ? "#E4F2F8" : tema.inputBackground,
                borderWidth: 1,
                borderColor: marcado ? "#51A9D6" : tema.border,
              }}
            >
              <Text style={{ color: tema.text, fontSize: 21, fontWeight: "800" }}>{horario}</Text>
              <Text style={{ color: marcado ? "#1D6FA5" : tema.subtitle, fontWeight: "700" }}>
                {marcado ? "Selecionado" : "Todo dia"}
              </Text>
            </Pressable>
          );
        })}

        <Pressable
          style={{
            marginTop: 8,
            minHeight: 54,
            borderRadius: 14,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#51A9D6",
          }}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: "800" }}>Adicionar novo horário</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
