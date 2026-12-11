import { useState } from "react";
import { Pressable, ScrollView, Switch, Text, TextInput, View } from "react-native";

import { useAppContext } from "../../contexts/AppContext";

export default function CadastroScreen() {
  const { tema, nomeUsuario, setNomeUsuario, trocarTema, temaAtual } = useAppContext();
  const [metaDiaria, setMetaDiaria] = useState("8");
  const [permissao, setPermissao] = useState(true);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: tema.background }}
      contentContainerStyle={{ padding: 20, paddingTop: 64, paddingBottom: 40 }}
    >
      <Text style={{ color: tema.text, fontSize: 28, fontWeight: "800" }}>Seu cadastro</Text>
      <Text style={{ color: tema.subtitle, marginTop: 6, marginBottom: 20 }}>
        Personalize sua rotina de hidratação
      </Text>

      <View style={{ backgroundColor: tema.surface, borderRadius: 22, padding: 18 }}>
        <Text style={{ color: tema.text, fontWeight: "700", marginBottom: 8 }}>Nome</Text>
        <TextInput
          value={nomeUsuario}
          onChangeText={setNomeUsuario}
          placeholder="Como podemos chamar você?"
          placeholderTextColor={tema.subtitle}
          style={{
            borderWidth: 1,
            borderColor: tema.border,
            backgroundColor: tema.inputBackground,
            color: tema.text,
            borderRadius: 14,
            paddingHorizontal: 14,
            height: 52,
          }}
        />

        <Text style={{ color: tema.text, fontWeight: "700", marginTop: 20, marginBottom: 8 }}>
          Meta diária de copos
        </Text>
        <TextInput
          value={metaDiaria}
          onChangeText={setMetaDiaria}
          keyboardType="number-pad"
          placeholder="8"
          placeholderTextColor={tema.subtitle}
          style={{
            borderWidth: 1,
            borderColor: tema.border,
            backgroundColor: tema.inputBackground,
            color: tema.text,
            borderRadius: 14,
            paddingHorizontal: 14,
            height: 52,
          }}
        />

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 22,
          }}
        >
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={{ color: tema.text, fontWeight: "700" }}>Permitir notificações</Text>
            <Text style={{ color: tema.subtitle, fontSize: 13, marginTop: 3 }}>
              Receber lembretes para beber água
            </Text>
          </View>
          <Switch
            value={permissao}
            onValueChange={setPermissao}
            thumbColor={permissao ? "#FFFFFF" : "#CBD5E1"}
            trackColor={{ false: "#CBD5E1", true: "#51A9D6" }}
          />
        </View>

        <Pressable
          onPress={trocarTema}
          style={{
            marginTop: 22,
            minHeight: 52,
            borderRadius: 14,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: temaAtual === "light" ? "#E7F3F8" : "#334155",
          }}
        >
          <Text style={{ color: tema.text, fontWeight: "800" }}>Alternar tema</Text>
        </Pressable>

        <Pressable
          style={{
            marginTop: 12,
            minHeight: 54,
            borderRadius: 14,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#51A9D6",
          }}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: "800" }}>Salvar configurações</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
