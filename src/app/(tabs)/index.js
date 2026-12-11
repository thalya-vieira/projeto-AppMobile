import { useState } from "react";

import {
  ScrollView,
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

import {
  GlassWater,
  Droplet,
  Plus,
} from "lucide-react-native";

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

  const {
    tema,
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

  // REGISTRO PERSONALIZADO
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

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: tema.background,
      }}
      contentContainerStyle={[
        styles.container,
        { paddingTop: insets.top + 20 },
      ]}
      keyboardShouldPersistTaps="handled"
    >

      {/* CABEÇALHO */}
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
        Hidrate-se e cuide da sua plantinha.
      </Text>

      {/* CARTÃO DA PLANTINHA */}
      <Cartao style={styles.plantaCard}>

        <Text style={[
          styles.secao,
          { color: tema.text },
        ]}>
          Minha plantinha
        </Text>

        <Plantinha progresso={progresso} />

        <Text style={[
          styles.secao,
          { color: tema.text },
        ]}>
          {progresso >= 100
            ? "Sua plantinha floresceu!"
            : progresso >= 50
              ? "Sua plantinha está crescendo!"
              : quantidade > 0
                ? "Sua plantinha está brotando!"
                : "Sua plantinha espera por água!"}
        </Text>

        <Text style={[
          styles.mensagem,
          { color: tema.subtitle },
        ]}>
          Cada copo ajuda sua planta a crescer.
        </Text>

      </Cartao>

      {/* META DIÁRIA */}
      <Cartao>

        <Text style={[
          styles.secao,
          { color: tema.text, marginBottom: 14 },
        ]}>
          Meta diária
        </Text>

        <BarraProgresso
          quantidade={quantidade}
          meta={metaDiaria}
        />

      </Cartao>

      {/* REGISTRO RÁPIDO */}
      <Text style={[
        styles.secao,
        { color: tema.text, marginBottom: 14 },
      ]}>
        Registrar água
      </Text>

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
              color={tema.accent}
              size={32}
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
      <Pressable
        onPress={() => {
          setMostrarCampo(!mostrarCampo);
          setErro("");
        }}
        accessibilityRole="button"
        style={[
          styles.personalizado,
          { borderColor: tema.accent },
        ]}
      >

        <Plus color={tema.accent} size={20} />

        <Text style={[
          styles.quantidade,
          { color: tema.accent },
        ]}>
          Outra quantidade
        </Text>

      </Pressable>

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
            <Text style={{ color: "#EF4444", marginBottom: 12 }}>
              {erro}
            </Text>
          )}

          <Botao
            titulo="Registrar água"
            onPress={registrarPersonalizado}
          />

        </Cartao>
      )}

    </ScrollView>
  );
}

// ESTILOS DA TELA
const styles = StyleSheet.create({

  container: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
  },

  titulo: {
    fontFamily: typography.fonts.bold,
    fontSize: 28,
  },

  subtitulo: {
    fontFamily: typography.fonts.regular,
    fontSize: 14,
    marginTop: 6,
    marginBottom: 22,
  },

  plantaCard: {
    alignItems: "center",
    paddingVertical: 22,
  },

  secao: {
    fontFamily: typography.fonts.semibold,
    fontSize: 17,
  },

  mensagem: {
    fontFamily: typography.fonts.regular,
    fontSize: 13,
    textAlign: "center",
    marginTop: 8,
  },

  opcoes: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },

  opcao: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
    gap: 10,
  },

  quantidade: {
    fontFamily: typography.fonts.semibold,
    fontSize: 14,
  },

  personalizado: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 16,
    minHeight: 54,
    gap: 8,
    marginBottom: 16,
  },

});
