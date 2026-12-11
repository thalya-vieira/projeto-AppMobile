import { supabase } from "../../services/supabase";
import TelaComTeclado from "../../components/TelaComTeclado";
import { useState, useEffect } from "react";

import {
  View,
  Text,
  Switch,
  Pressable,
  StyleSheet,
} from "react-native";

import {
  UserRound,
  CalendarDays,
  Target,
  Bell,
  Palette,
  ChevronRight,
  LogOut,
} from "lucide-react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppContext } from "../../contexts/AppContext";
import { typography } from "../../styles/typography";

import CampoTexto from "../../components/CampoTexto";
import Botao from "../../components/Botao";
import Cartao from "../../components/Cartao";

// TELA DE PERFIL
export default function CadastroScreen() {

  const insets = useSafeAreaInsets();

  const {
    tema,
    temaAtual,
    salvarPerfil,
    trocarTema,
    nomeUsuario,
    setNomeUsuario,
    dataNascimento,
    setDataNascimento,
    metaDiaria,
    setMetaDiaria,
    notificacoes,
    setNotificacoes,
  } = useAppContext();

  // CAMPOS DO FORMULÁRIO
  const [nome, setNome] = useState(nomeUsuario);
  const [nascimento, setNascimento] =
    useState(dataNascimento);

  const [meta, setMeta] =
    useState(String(metaDiaria));

  const [lembretes, setLembretes] =
    useState(notificacoes);

  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState(false);

  // SINCRONIZAR PREFERÊNCIAS
  useEffect(() => {
    setLembretes(notificacoes);
  }, [notificacoes]);

  // FORMATAR DATA DE NASCIMENTO
  const formatarData = (texto) => {

    let valor = texto.replace(/\D/g, "").slice(0, 8);

    valor = valor.replace(/^(\d{2})(\d)/, "$1/$2");
    valor = valor.replace(/(\d{2})(\d{4})$/, "$1/$2");

    setNascimento(valor);
  };

  // VALIDAR DATA
  const dataValida = (valor) => {

    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(valor)) {
      return false;
    }

    const [dia, mes, ano] = valor.split("/").map(Number);
    const data = new Date(ano, mes - 1, dia);

    return (
      data.getDate() === dia &&
      data.getMonth() === mes - 1 &&
      data.getFullYear() === ano &&
      data <= new Date()
    );
  };

  const [saindo, setSaindo] = useState(false);

  // ENCERRAR SESSAO
  const sairConta = async () => {

    setSaindo(true);

    try {

      const { error } = await supabase.auth.signOut({
        scope: "local",
      });

      if (error) throw error;

    } catch (error) {

      setErro(true);
      setMensagem("Nao foi possivel sair da conta.");

    } finally {
      setSaindo(false);
    }
  };

  // SALVAR CONFIGURAÇÕES
  const [salvando, setSalvando] = useState(false);

  const salvar = async () => {

    const novaMeta = Number(meta);

    if (!nome.trim()) {
      setErro(true);
      setMensagem("Informe seu nome.");
      return;
    }

    if (!Number.isSafeInteger(novaMeta) || novaMeta <= 0) {
      setErro(true);
      setMensagem("Informe uma meta diária válida.");
      return;
    }

    if (nascimento && !dataValida(nascimento)) {
      setErro(true);
      setMensagem("Informe uma data de nascimento válida.");
      return;
    }

    setSalvando(true);
    setMensagem("");

    try {

      await salvarPerfil({
        nome,
        nascimento,
        meta: novaMeta,
        lembretes,
      });

      setErro(false);
      setMensagem("Alterações salvas com sucesso!");

    } catch (error) {

      setErro(true);
      setMensagem("Não foi possível salvar os dados.");
      console.error("Erro ao salvar perfil:", error.message);

    } finally {
      setSalvando(false);
    }
  };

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
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >

      {/* CABEÇALHO */}
      <Text style={[
        styles.titulo,
        { color: tema.text },
      ]}>
        Perfil e configurações
      </Text>

      <Text style={[
        styles.subtitulo,
        { color: tema.subtitle },
      ]}>
        Personalize sua rotina de hidratação.
      </Text>

      {/* AVATAR */}
      <View style={styles.perfil}>

        <View style={[
          styles.avatar,
          {
            backgroundColor: tema.surface,
            borderColor: tema.border,
          },
        ]}>
          <UserRound
            size={44}
            color={tema.accent}
          />
        </View>

        <Text style={[
          styles.nome,
          { color: tema.text },
        ]}>
          {nomeUsuario || "Visitante"}
        </Text>

      </View>

      {/* DADOS DO USUÁRIO */}
      <Text style={[
        styles.secao,
        { color: tema.text },
      ]}>
        Dados do usuário
      </Text>

      <CampoTexto
        titulo="Nome"
        valor={nome}
        onChangeText={setNome}
        placeholder="Digite seu nome"
        icone={UserRound}
      />

      <CampoTexto
        titulo="Data de nascimento (opcional)"
        valor={nascimento}
        onChangeText={formatarData}
        placeholder="DD/MM/AAAA"
        keyboardType="number-pad"
        icone={CalendarDays}
      />

      <CampoTexto
        titulo="Meta diária de água"
        valor={meta}
        onChangeText={(texto) =>
          setMeta(texto.replace(/\D/g, ""))
        }
        placeholder="2000"
        keyboardType="number-pad"
        icone={Target}
        unidade="ml"
      />

      {/* PREFERÊNCIAS */}
      <Text style={[
        styles.secao,
        { color: tema.text },
      ]}>
        Preferências
      </Text>

      {/* NOTIFICAÇÕES */}
      <Cartao style={styles.preferencia}>

        <Bell color={tema.text} size={24} />

        <View style={styles.descricao}>

          <Text style={[
            styles.label,
            { color: tema.text },
          ]}>
            Lembretes de hidratação
          </Text>

          <Text style={[
            styles.detalhe,
            { color: tema.subtitle },
          ]}>
            Preferência de notificações
          </Text>

        </View>

        <Switch
          value={lembretes}
          onValueChange={setLembretes}
          accessibilityLabel="Lembretes de hidratação"
          thumbColor="#FFFFFF"
          trackColor={{
            false: tema.progressTrack,
            true: tema.accent,
          }}
        />

      </Cartao>

      {/* TEMA */}
      <Pressable
        onPress={trocarTema}
        accessibilityRole="button"
        accessibilityLabel="Alternar tema"
      >

        <Cartao style={styles.preferencia}>

          <Palette color={tema.text} size={24} />

          <View style={styles.descricao}>

            <Text style={[
              styles.label,
              { color: tema.text },
            ]}>
              Tema
            </Text>

            <Text style={[
              styles.detalhe,
              { color: tema.subtitle },
            ]}>
              {temaAtual === "dark"
                ? "Escuro (padrão)"
                : "Claro"}
            </Text>

          </View>

          <ChevronRight
            size={20}
            color={tema.subtitle}
          />

        </Cartao>

      </Pressable>

      {/* SALVAR */}
      <Botao
        titulo={salvando ? "Salvando..." : "Salvar alterações"}
        disabled={salvando}
        onPress={salvar}
      />

      {mensagem !== "" && (
        <Text
          accessibilityLiveRegion="polite"
          style={[
            styles.mensagem,
            {
              color: erro
                ? "#EF4444"
                : "#22C55E",
            },
          ]}
        >
          {mensagem}
        </Text>
      )}


      {/* SAIR DA CONTA */}
      <Pressable
        onPress={sairConta}
        disabled={saindo}
        accessibilityRole="button"
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          borderWidth: 1,
          borderColor: "#EF4444",
          borderRadius: 16,
          minHeight: 54,
          marginTop: 28,
          opacity: saindo ? 0.5 : 1,
        }}
      >

        <LogOut size={20} color="#EF4444" />

        <Text style={{
          color: "#EF4444",
          fontFamily: typography.fonts.semibold,
          fontSize: 15,
        }}>
          {saindo ? "Saindo..." : "Sair da conta"}
        </Text>

      </Pressable>

    </TelaComTeclado>
  );
}

// ESTILOS DA TELA
const styles = StyleSheet.create({

  container: {
    paddingHorizontal: 18,
    paddingBottom: 30,
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
  },

  titulo: {
    fontFamily: typography.fonts.bold,
    fontSize: 24,
  },

  subtitulo: {
    fontFamily: typography.fonts.regular,
    fontSize: 13,
    marginTop: 6,
  },

  perfil: {
    alignItems: "center",
    marginVertical: 22,
    gap: 10,
  },

  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  nome: {
    fontFamily: typography.fonts.semibold,
    fontSize: 17,
  },

  secao: {
    fontFamily: typography.fonts.bold,
    fontSize: 17,
    marginBottom: 14,
  },

  preferencia: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 16,
    marginBottom: 12,
  },

  descricao: {
    flex: 1,
    gap: 4,
  },

  label: {
    fontFamily: typography.fonts.semibold,
    fontSize: 14,
  },

  detalhe: {
    fontFamily: typography.fonts.regular,
    fontSize: 12,
  },

  mensagem: {
    fontFamily: typography.fonts.medium,
    textAlign: "center",
    fontSize: 13,
    marginTop: 14,
  },

});
