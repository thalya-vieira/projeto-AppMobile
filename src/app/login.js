import RecuperacaoSenha from "../components/RecuperacaoSenha";
import TelaComTeclado from "../components/TelaComTeclado";
import { useState } from "react";

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
} from "react-native";

import {
  Droplet,
  Mail,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react-native";

import { useSafeAreaInsets } from
  "react-native-safe-area-context";

import { supabase } from "../services/supabase";
import { typography } from "../styles/typography";
import Botao from "../components/Botao";

// TELA DE AUTENTICACAO
export default function LoginScreen() {

  const insets = useSafeAreaInsets();

  const [recuperando, setRecuperando] = useState(false);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");

  const [cadastro, setCadastro] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);

  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState(false);

  // AUTENTICAR USUARIO
  const autenticar = async () => {

    setMensagem("");
    setErro(false);

    if (!email.includes("@") || !senha) {
      setErro(true);
      setMensagem("Informe seu e-mail e senha.");
      return;
    }

    if (cadastro && senha.length < 8) {
      setErro(true);
      setMensagem("Utilize pelo menos 8 caracteres.");
      return;
    }

    if (cadastro && senha !== confirmacao) {
      setErro(true);
      setMensagem("As senhas não coincidem.");
      return;
    }

    setCarregando(true);

    try {

      if (cadastro) {

        const { data, error } =
          await supabase.auth.signUp({
            email: email.trim().toLowerCase(),
            password: senha,
          });

        if (error) throw error;

        if (!data.session) {
          setCadastro(false);
          setSenha("");
          setConfirmacao("");
          setMensagem(
            "Confira seu e-mail para confirmar a conta e depois faça login."
          );
        }

      } else {

        const { error } =
          await supabase.auth.signInWithPassword({
            email: email.trim().toLowerCase(),
            password: senha,
          });

        if (error) throw error;

      }

    } catch (error) {

      setErro(true);

      if (error.code === "invalid_credentials") {
        setMensagem("E-mail ou senha incorretos.");
      } else if (error.code === "email_not_confirmed") {
        setMensagem("Confirme seu e-mail antes de entrar.");
      } else {
        setMensagem(error.message || "Erro de autenticação.");
      }

    } finally {
      setCarregando(false);
    }
  };

  if (recuperando) {
    return (
      <RecuperacaoSenha
        emailInicial={email}
        styles={styles}
        insets={insets}
        voltar={() => {
          setRecuperando(false);
          setSenha("");
          setConfirmacao("");
          setMensagem("");
        }}
      />
    );
  }

  return (
    <TelaComTeclado
      style={styles.tela}
      contentContainerStyle={[
        styles.container,
        { paddingTop: insets.top + 40 },
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >

      {/* IDENTIDADE VISUAL */}
      <View style={styles.logoArea}>

        <View style={styles.logo}>
          <Droplet size={50} color="#00B4F0" />
        </View>

        <Text style={styles.nomeApp}>
          Hidratação
        </Text>

        <Text style={styles.subtitulo}>
          Cuide de você. Cultive bons hábitos.
        </Text>

      </View>

      <Text style={styles.titulo}>
        {cadastro ? "Criar conta" : "Bem-vindo!"}
      </Text>

      <Text style={styles.descricao}>
        {cadastro
          ? "Crie sua conta para começar."
          : "Entre para acompanhar sua hidratação."}
      </Text>

      {/* EMAIL */}
      <Text style={styles.label}>E-mail</Text>

      <View style={styles.campo}>

        <Mail size={20} color="#00B4F0" />

        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Seu e-mail"
          placeholderTextColor="#A0B4C4"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="E-mail"
        />

      </View>

      {/* SENHA */}
      <Text style={styles.label}>Senha</Text>

      <View style={styles.campo}>

        <Lock size={20} color="#00B4F0" />

        <TextInput
          style={styles.input}
          value={senha}
          onChangeText={setSenha}
          placeholder="Sua senha"
          placeholderTextColor="#A0B4C4"
          secureTextEntry={!mostrarSenha}
          autoCapitalize="none"
          accessibilityLabel="Senha"
        />

        <Pressable
          onPress={() => setMostrarSenha(!mostrarSenha)}
          accessibilityRole="button"
          accessibilityLabel={
            mostrarSenha ? "Ocultar senha" : "Mostrar senha"
          }
          hitSlop={10}
        >
          {mostrarSenha
            ? <EyeOff size={20} color="#A0B4C4" />
            : <Eye size={20} color="#A0B4C4" />}
        </Pressable>

      </View>

      {!cadastro && (
        <Pressable
          disabled={carregando}
          onPress={() => setRecuperando(true)}
          style={{
            alignSelf: "flex-end",
            marginBottom: 20,
          }}
        >
          <Text style={styles.link}>
            Esqueci minha senha
          </Text>
        </Pressable>
      )}

      {/* CONFIRMACAO DA SENHA */}
      {cadastro && (
        <>
          <Text style={styles.label}>
            Confirmar senha
          </Text>

          <View style={styles.campo}>

            <Lock size={20} color="#00B4F0" />

            <TextInput
              style={styles.input}
              value={confirmacao}
              onChangeText={setConfirmacao}
              placeholder="Repita sua senha"
              placeholderTextColor="#A0B4C4"
              secureTextEntry={!mostrarSenha}
              accessibilityLabel="Confirmar senha"
            />

          </View>
        </>
      )}

      <Botao
        titulo={
          carregando
            ? "Aguarde..."
            : cadastro
              ? "Criar conta"
              : "Entrar"
        }
        onPress={autenticar}
        disabled={carregando}
      />

      {mensagem !== "" && (
        <Text style={[
          styles.mensagem,
          { color: erro ? "#EF4444" : "#22C55E" },
        ]}>
          {mensagem}
        </Text>
      )}

      <Pressable
        disabled={carregando}
        onPress={() => {
          setCadastro(!cadastro);
          setMensagem("");
          setSenha("");
          setConfirmacao("");
        }}
        style={styles.alternar}
      >

        <Text style={styles.link}>
          {cadastro
            ? "Já possui uma conta? Entrar"
            : "Não possui uma conta? Cadastre-se"}
        </Text>

      </Pressable>

    </TelaComTeclado>
  );
}

// ESTILOS
const styles = StyleSheet.create({

  tela: {
    flex: 1,
    backgroundColor: "#05080B",
  },

  container: {
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingBottom: 30,
  },

  logoArea: {
    alignItems: "center",
    marginBottom: 38,
    gap: 12,
  },

  logo: {
    width: 90,
    height: 90,
    backgroundColor: "#0E1A24",
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },

  nomeApp: {
    fontFamily: typography.fonts.bold,
    color: "#FFFFFF",
    fontSize: 28,
  },

  subtitulo: {
    fontFamily: typography.fonts.regular,
    color: "#A0B4C4",
    fontSize: 13,
    textAlign: "center",
  },

  titulo: {
    fontFamily: typography.fonts.bold,
    color: "#FFFFFF",
    fontSize: 26,
  },

  descricao: {
    fontFamily: typography.fonts.regular,
    color: "#A0B4C4",
    fontSize: 14,
    marginTop: 8,
    marginBottom: 26,
  },

  label: {
    fontFamily: typography.fonts.medium,
    color: "#FFFFFF",
    fontSize: 14,
    marginBottom: 8,
  },

  campo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#0E1A24",
    borderColor: "#203644",
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 54,
    marginBottom: 20,
  },

  input: {
    flex: 1,
    minWidth: 0,
    color: "#FFFFFF",
    fontFamily: typography.fonts.regular,
    fontSize: 15,
    paddingVertical: 14,
  },

  mensagem: {
    fontFamily: typography.fonts.medium,
    fontSize: 13,
    textAlign: "center",
    marginTop: 16,
  },

  alternar: {
    marginTop: 20,
    paddingVertical: 12,
  },

  link: {
    color: "#00B4F0",
    fontFamily: typography.fonts.medium,
    fontSize: 13,
    textAlign: "center",
  },

});
