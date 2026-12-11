import { useEffect, useState } from "react";

import {
  Modal,
  View,
  Text,
  ScrollView,
  StyleSheet,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Trophy } from "lucide-react-native";

import { useAppContext } from "../contexts/AppContext";
import { typography } from "../styles/typography";

import Plantinha from "./Plantinha";
import Botao from "./Botao";
import Cartao from "./Cartao";

// ALTERAR PARA TRUE SOMENTE DURANTE OS TESTES
const TESTAR_COMEMORACAO = false;

export default function Comemoracao() {

  const {
    usuarioId,
    tema,
    diasConcluidos,
    carregandoPlanta,
    erroPlanta,
    registrandoAgua,
    carregandoConsumo,
  } = useAppContext();

  const [visivel, setVisivel] = useState(false);
  const [encerrada, setEncerrada] = useState(false);

  const teste = __DEV__ && TESTAR_COMEMORACAO;

  const chave = `comemoracao:30:${usuarioId}`;

  useEffect(() => {

    if (!usuarioId || encerrada) return;

    if (teste) {
      setVisivel(true);
      return;
    }

    if (
      diasConcluidos !== 30 ||
      carregandoPlanta ||
      erroPlanta ||
      registrandoAgua ||
      carregandoConsumo
    ) {
      return;
    }

    let ativo = true;

    async function verificar() {

      try {

        const comemorou = await AsyncStorage.getItem(chave);

        if (ativo && !comemorou) {
          setVisivel(true);
        }

      } catch (error) {
        console.warn(error.message);
      }
    }

    verificar();

    return () => {
      ativo = false;
    };

  }, [
    usuarioId,
    chave,
    diasConcluidos,
    carregandoPlanta,
    erroPlanta,
    registrandoAgua,
    carregandoConsumo,
    encerrada,
    teste
  ]);

  const continuar = async () => {

    if (!teste) {

      try {
        await AsyncStorage.setItem(chave, "true");
      } catch (error) {
        console.warn(error.message);
      }

    }

    setEncerrada(true);
    setVisivel(false);
  };

  return (
    <Modal
      visible={visivel}
      animationType="fade"
      onRequestClose={continuar}
    >

      <SafeAreaView style={{
        flex: 1,
        backgroundColor: tema.background,
      }}>

        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >

          <Trophy size={42} color="#FFC52C" />

          <Text style={[
            styles.titulo,
            { color: tema.text },
          ]}>
            Parabéns!
          </Text>

          <Text style={[
            styles.subtitulo,
            { color: tema.subtitle },
          ]}>
            Você cultivou um novo hábito.
          </Text>

          <Plantinha
            progresso={100}
            tamanho={230}
          />

          <Text style={[
            styles.conquista,
            { color: tema.text },
          ]}>
            Sua plantinha floresceu!
          </Text>

          <Cartao style={styles.cartao}>

            <Text style={{
              color: tema.accent,
              fontFamily: typography.fonts.bold,
              fontSize: 30,
            }}>
              30 / 30
            </Text>

            <Text style={{
              color: tema.subtitle,
              fontFamily: typography.fonts.medium,
            }}>
              Metas diárias concluídas
            </Text>

            <View style={{
              height: 9,
              width: "100%",
              backgroundColor: tema.accent,
              borderRadius: 10,
              marginTop: 12,
            }} />

          </Cartao>

          <Text style={[
            styles.mensagem,
            { color: tema.subtitle },
          ]}>
            Cada gota fez a diferença.
            Continue cuidando de você e da sua plantinha!
          </Text>

          <View style={{ width: "100%" }}>
            <Botao
              titulo="Continuar minha jornada"
              onPress={continuar}
            />
          </View>

        </ScrollView>

      </SafeAreaView>

    </Modal>
  );
}

const styles = StyleSheet.create({

  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 14,
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
  },

  titulo: {
    fontFamily: typography.fonts.bold,
    fontSize: 34,
    textAlign: "center",
  },

  subtitulo: {
    fontFamily: typography.fonts.regular,
    fontSize: 15,
    textAlign: "center",
  },

  conquista: {
    fontFamily: typography.fonts.bold,
    fontSize: 23,
    textAlign: "center",
  },

  cartao: {
    width: "100%",
    alignItems: "center",
    padding: 22,
    gap: 8,
  },

  mensagem: {
    fontFamily: typography.fonts.regular,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 12,
  },

});
