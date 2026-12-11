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
    diasConcluidos,
    progressoPlanta,
    carregandoPlanta,
    erroPlanta,
    recarregarPlanta,
    registrarAgua,
    registrandoAgua,
    carregandoConsumo,
    erroConsumo,
    recarregarConsumo,
  } = useAppContext();

  const [valorPersonalizado, setValorPersonalizado] =
    useState("");

  const [mostrarCampo, setMostrarCampo] =
    useState(false);

  const [erro, setErro] = useState("");

  // REGISTRAR QUANTIDADE PERSONALIZADA
  const registrarPersonalizado = async () => {

    const valor = Number(valorPersonalizado);

    if (!Number.isInteger(valor) || valor <= 0) {
      setErro("Informe uma quantidade válida.");
      return;
    }

    const sucesso = await registrarRapido(valor);

    if (sucesso) {
      setValorPersonalizado("");
      setMostrarCampo(false);
    }
  };

  const registrarRapido = async (ml) => {

    setErro("");

    try {
      return await registrarAgua(ml);
    } catch (error) {
      console.error("Erro ao registrar:", error.message);
      setErro("Erro ao salvar: " + error.message);
      return false;
    }
  };

  const bloqueado =
    registrandoAgua ||
    carregandoConsumo ||
    !!erroConsumo;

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
          progresso={progressoPlanta}
          tamanho={230}
        />

        <Text style={[
          styles.mensagem,
          { color: tema.text },
        ]}>
          {erroPlanta
            ? erroPlanta
            : carregandoPlanta
              ? "Atualizando sua plantinha..."
              : diasConcluidos >= 30
                ? "Parabéns! Sua plantinha floresceu!"
                : "Continue atingindo suas metas diárias!"}
        </Text>

        <Text style={{
          color: tema.accent,
          fontFamily: typography.fonts.bold,
          fontSize: 16,
          marginTop: 12,
          textAlign: "center",
        }}>
          {diasConcluidos ?? "—"} de 30 metas concluídas
        </Text>

        <View style={{
          width: "85%",
          height: 8,
          borderRadius: 8,
          backgroundColor: tema.progressTrack,
          marginTop: 10,
          overflow: "hidden",
        }}>

          <View style={{
            height: 8,
            width: `${progressoPlanta}%`,
            backgroundColor: tema.accent,
            borderRadius: 8,
          }} />

        </View>

        {!!erroPlanta && (
          <Pressable
            onPress={recarregarPlanta}
            style={{ padding: 12 }}
          >
            <Text style={{ color: tema.accent }}>
              Tentar novamente
            </Text>
          </Pressable>
        )}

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
          if (!mostrarCampo) {
            setValorPersonalizado("");
          }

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
            onPress={() => registrarRapido(ml)}
            disabled={bloqueado}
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

      {(erro || erroConsumo) !== "" && (
        <Text style={{
          color: "#EF4444",
          textAlign: "center",
          marginBottom: 12,
        }}>
          {erro || erroConsumo}
        </Text>
      )}

      {carregandoConsumo && (
        <Text style={{
          color: tema.subtitle,
          textAlign: "center",
        }}>
          Carregando consumo...
        </Text>
      )}

      {!!erroConsumo && (
        <Botao
          titulo="Tentar novamente"
          onPress={recarregarConsumo}
        />
      )}

      {/* REGISTRO PERSONALIZADO */}
      {mostrarCampo && (
        <Cartao>

          <Text style={{
            color: tema.subtitle,
            marginBottom: 8,
          }}>
            Já consumido hoje
          </Text>

          <Text style={{
            color: tema.accent,
            fontFamily: typography.fonts.bold,
            fontSize: 24,
            marginBottom: 16,
          }}>
            {quantidade} ml
          </Text>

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
            titulo={registrandoAgua
              ? "Registrando..."
              : "Confirmar registro"}
            disabled={bloqueado}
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
