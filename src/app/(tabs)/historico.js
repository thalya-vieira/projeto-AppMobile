import { ScrollView, Text, View } from "react-native";

import { useAppContext } from "../../contexts/AppContext";

const dias = [
  { dia: "Seg", copos: 7, percentual: 88 },
  { dia: "Ter", copos: 8, percentual: 100 },
  { dia: "Qua", copos: 6, percentual: 75 },
  { dia: "Qui", copos: 8, percentual: 100 },
  { dia: "Sex", copos: 5, percentual: 63 },
  { dia: "Sáb", copos: 7, percentual: 88 },
  { dia: "Dom", copos: 4, percentual: 50 },
];

export default function HistoricoScreen() {
  const { tema } = useAppContext();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: tema.background }}
      contentContainerStyle={{ padding: 20, paddingTop: 64, paddingBottom: 40 }}
    >
      <Text style={{ color: tema.text, fontSize: 28, fontWeight: "800" }}>Seu histórico</Text>
      <Text style={{ color: tema.subtitle, marginTop: 6, marginBottom: 20 }}>
        Evolução dos últimos 7 dias
      </Text>

      <View style={{ backgroundColor: tema.surface, borderRadius: 22, padding: 18 }}>
        <Text style={{ color: tema.text, fontSize: 17, fontWeight: "700", marginBottom: 18 }}>
          Consumo semanal
        </Text>

        <View
          style={{
            height: 190,
            flexDirection: "row",
            alignItems: "flex-end",
            justifyContent: "space-between",
            borderBottomWidth: 1,
            borderBottomColor: tema.progressTrack,
          }}
        >
          {dias.map((item) => (
            <View key={item.dia} style={{ alignItems: "center", width: "12%" }}>
              <View
                style={{
                  height: `${item.percentual * 1.5}px`,
                  width: 20,
                  borderRadius: 10,
                  backgroundColor: item.percentual >= 100 ? "#51A9D6" : "#A5CADB",
                }}
              />
              <Text style={{ color: tema.subtitle, fontSize: 12, marginTop: 8 }}>
                {item.dia}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <Text style={{ color: tema.text, fontSize: 18, fontWeight: "800", marginTop: 22, marginBottom: 10 }}>
        Dias registrados
      </Text>

      {dias.map((item) => (
        <View
          key={item.dia}
          style={{
            backgroundColor: tema.surface,
            borderRadius: 16,
            padding: 16,
            marginBottom: 10,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View>
            <Text style={{ color: tema.text, fontWeight: "800" }}>{item.dia}</Text>
            <Text style={{ color: tema.subtitle, marginTop: 3 }}>{item.percentual}% da meta</Text>
          </View>
          <Text style={{ color: "#1D6FA5", fontSize: 18, fontWeight: "800" }}>
            {item.copos} copos
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}
