import TelaComTeclado from "../../components/TelaComTeclado";
import { useState } from "react";

import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

import {
  GlassWater,
  Droplet,
  Bell,
} from "lucide-react-native";

import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppContext } from "../../contexts/AppContext";
import { typography } from "../../styles/typography";

import Cartao from "../../components/Cartao";
import Botao from "../../components/Botao";
import CampoTexto from "../../components/CampoTexto";
import Plantinha from "../../components/Plantinha";
import BarraProgresso from "../../components/BarraProgresso";

// TELA INICIAL
export default function InicioScreen() {

  const insets = useSafeAreaInsets();
  const router = useRouter();

  const {
    tema,
    temaAtual,
    nomeUsuario,
    quantidade,
    metaDiaria,
    progresso,
    registrarAgua,
  } = useAppContext();

  const [valorPersonalizado, setValorPersonalizado] =
    useState("");

  const [mostrarCampo, setMostrarCampo] =
    useState(false);

  const [erro, setErro] = useState("");

  // REGISTRAR QUANTIDADE PERSONALIZADA
  const registrarPersonalizado = () => {

    const valor = Number(valorPersonalizado);

    if (!Number.isInteger(valor) || valor <= 0) {
      setErro("Informe uma quantidade válida.");
      return;
    }

    registrarAgua(valor);
    setValorPersonalizado("");
    setMostrarCampo(false);
    setErro("");
  };

  const corBotao = temaAtual === "dark"
    ? "#05080B"
    : "#FFFFFF";

  return (
    <TelaComTeclado
      style={{
        flex: 1,
        backgroundColor: tema.background,
      }}
      contentContainerStyle={[
        styles.container,
        { paddingTop: insets.top + 20 },
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >

      {/* CABEÇALHO */}
      <View style={styles.cabecalho}>

        <View style={{ flex: 1 }}>

          <Text style={[
            styles.titulo,
            { color: tema.text },
          ]}>
            Olá, {nomeUsuario.trim() || "visitante"}! 👋
          </Text>

          <Text style={[
            styles.subtitulo,
            { color: tema.subtitle },
          ]}>
            Vamos nos hidratar hoje?
          </Text>

        </View>

        <Pressable
          onPress={() => router.push("/alarme")}
          accessibilityRole="button"
          accessibilityLabel="Abrir alarmes"
          hitSlop={10}
        >
          <Bell
            size={24}
            color={tema.text}
          />
        </Pressable>

      </View>

      {/* CARTÃO DA PLANTINHA */}
      <Cartao style={styles.plantaCard}>

        <Plantinha
          progresso={progresso}
          tamanho={230}
        />

        <Text style={[
          styles.mensagem,
          { color: tema.text },
        ]}>
          {progresso >= 100
            ? "Parabéns! Sua plantinha floresceu! 🌱"
            : "Continue bebendo água para sua plantinha crescer! 🌱"}
        </Text>

      </Cartao>

      {/* PROGRESSO DIÁRIO */}
      <Cartao style={styles.progressoCard}>

        <BarraProgresso
          quantidade={quantidade}
          meta={metaDiaria}
        />

      </Cartao>

      {/* BOTÃO PRINCIPAL */}
      <Pressable
        onPress={() => {
          setMostrarCampo(!mostrarCampo);
          setErro("");
        }}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.botaoPrincipal,
          {
            backgroundColor: tema.accent,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >

        <GlassWater
          color={corBotao}
          size={22}
        />

        <Text style={[
          styles.textoBotao,
          { color: corBotao },
        ]}>
          Registrar água
        </Text>

      </Pressable>

      {/* REGISTROS RÁPIDOS */}
      <View style={styles.opcoes}>

        {[200, 300, 500].map((ml) => (

          <Pressable
            key={ml}
            onPress={() => registrarAgua(ml)}
            accessibilityRole="button"
            accessibilityLabel={`Registrar ${ml} mililitros`}
            style={({ pressed }) => [
              styles.opcao,
              {
                backgroundColor: tema.surface,
                borderColor: tema.border,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >

            <GlassWater
              size={24}
              color={tema.text}
            />

            <Text style={[
              styles.quantidade,
              { color: tema.text },
            ]}>
              +{ml} ml
            </Text>

          </Pressable>

        ))}

      </View>

      {/* REGISTRO PERSONALIZADO */}
      {mostrarCampo && (
        <Cartao>

          <CampoTexto
            titulo="Quantidade de água"
            valor={valorPersonalizado}
            onChangeText={setValorPersonalizado}
            keyboardType="number-pad"
            placeholder="Ex: 250"
            icone={Droplet}
            unidade="ml"
          />

          {erro !== "" && (
            <Text style={{
              color: "#EF4444",
              marginBottom: 12,
            }}>
              {erro}
            </Text>
          )}

          <Botao
            titulo="Confirmar registro"
            onPress={registrarPersonalizado}
          />

          <View style={{ marginTop: 10 }}>
            <Botao
              titulo="Cancelar"
              secundario
              onPress={() => {
                setMostrarCampo(false);
                setValorPersonalizado("");
                setErro("");
              }}
            />
          </View>

        </Cartao>
      )}

    </TelaComTeclado>
  );
}

// ESTILOS DA TELA
const styles = StyleSheet.create({

  container: {
    paddingHorizontal: 18,
    paddingBottom: 24,
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
  },

  cabecalho: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 22,
  },

  titulo: {
    fontFamily: typography.fonts.bold,
    fontSize: 26,
  },

  subtitulo: {
    fontFamily: typography.fonts.regular,
    fontSize: 14,
    marginTop: 6,
  },

  plantaCard: {
    alignItems: "center",
    paddingVertical: 16,
    marginBottom: 12,
  },

  mensagem: {
    fontFamily: typography.fonts.medium,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
    paddingHorizontal: 12,
    marginBottom: 4,
  },

  progressoCard: {
    padding: 16,
    marginBottom: 12,
  },

  botaoPrincipal: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 54,
    borderRadius: 30,
    gap: 10,
    marginBottom: 12,
  },

  textoBotao: {
    fontFamily: typography.fonts.bold,
    fontSize: 16,
  },

  opcoes: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },

  opcao: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    gap: 8,
  },

  quantidade: {
    fontFamily: typography.fonts.medium,
    fontSize: 13,
  },

});
