import { useState, useRef } from "react";

import {
  View,
  Text,
  TextInput,
  Pressable,
} from "react-native";

import {
  Mail,
  ShieldCheck,
  Lock,
  ArrowLeft,
  CheckCircle,
} from "lucide-react-native";

import TelaComTeclado from "./TelaComTeclado";
import Botao from "./Botao";

import {
  solicitarCodigo,
  validarCodigo,
  salvarNovaSenha,
  cancelarRecuperacao,
} from "../services/recuperacaoService";

export default function RecuperacaoSenha({
  voltar,
  emailInicial,
  styles,
  insets,
}) {

  const [etapa, setEtapa] = useState(0);
  const [email, setEmail] = useState(emailInicial || "");
  const [codigo, setCodigo] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState(false);
  const [carregando, setCarregando] = useState(false);

  const bloqueio = useRef(false);

  const sair = async () => {
    if (bloqueio.current) return;
    await cancelarRecuperacao();
    voltar();
  };

  const executar = async () => {

    if (bloqueio.current) return;

    bloqueio.current = true;
    setCarregando(true);
    setMensagem("");
    setErro(false);

    try {

      if (etapa === 0) {

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
          throw new Error("Informe um e-mail valido.");
        }

        await solicitarCodigo(email);

        setCodigo("");
        setEtapa(1);

        setMensagem(
          "Se cadastrado, voce recebera um codigo por e-mail."
        );

      } else if (etapa === 1) {

        if (!/^\d{6,10}$/.test(codigo)) {
          throw new Error("Informe o codigo completo.");
        }

        await validarCodigo(email, codigo);

        setCodigo("");
        setEtapa(2);
        setMensagem("Codigo confirmado!");

      } else if (etapa === 2) {

        if (senha.length < 8) {
          throw new Error("Utilize pelo menos 8 caracteres.");
        }

        if (senha !== confirmacao) {
          throw new Error("As senhas nao coincidem.");
        }

        await salvarNovaSenha(senha);

        setSenha("");
        setConfirmacao("");
        setEtapa(3);

      }

    } catch (error) {

      setErro(true);

      if (error.code === "otp_expired") {

        setMensagem(
          "Codigo invalido ou expirado. Confira o ultimo e-mail recebido."
        );

      } else if (error.status === 429) {

        setMensagem(
          "Aguarde antes de solicitar outro codigo."
        );

      } else {

        setMensagem(error.message);

      }

      console.warn(
        "Recuperacao - etapa:",
        etapa,
        error.code || error.status || "validacao"
      );

    } finally {

      bloqueio.current = false;
      setCarregando(false);

    }
  };

  const campo = (
    titulo,
    valor,
    alterar,
    opcoes = {}
  ) => (

    <View>

      <Text style={styles.label}>
        {titulo}
      </Text>

      <View style={styles.campo}>

        <TextInput
          style={styles.input}
          value={valor}
          onChangeText={alterar}
          placeholder={titulo}
          placeholderTextColor="#A0B4C4"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!carregando}
          {...opcoes}
        />

      </View>

    </View>
  );

  const Icone = [
    Mail,
    ShieldCheck,
    Lock,
    CheckCircle,
  ][etapa];

  return (

    <TelaComTeclado
      style={styles.tela}
      contentContainerStyle={[
        styles.container,
        { paddingTop: insets.top + 30 },
      ]}
      keyboardShouldPersistTaps="handled"
    >

      <Pressable
        onPress={sair}
        disabled={carregando}
        style={{ marginBottom: 24 }}
      >
        <ArrowLeft size={24} color="#FFFFFF" />
      </Pressable>

      <View style={styles.logoArea}>

        <View style={styles.logo}>
          <Icone size={42} color="#00B4F0" />
        </View>

        <Text style={styles.titulo}>
          {[
            "Recuperar senha",
            "Validar código",
            "Nova senha",
            "Senha alterada!",
          ][etapa]}
        </Text>

        <Text style={styles.subtitulo}>
          {[
            "Informe seu e-mail cadastrado.",
            "Digite o código mais recente recebido.",
            "Escolha uma nova senha.",
            "Entre novamente na sua conta.",
          ][etapa]}
        </Text>

      </View>

      {etapa === 0 && campo(
        "E-mail",
        email,
        setEmail,
        { keyboardType: "email-address" }
      )}

      {etapa === 1 && campo(
        "Código de recuperação",
        codigo,
        texto => setCodigo(
          texto.replace(/\D/g, "")
        ),
        { keyboardType: "number-pad" }
      )}

      {etapa === 2 && (

        <>

          {campo(
            "Nova senha",
            senha,
            setSenha,
            { secureTextEntry: true }
          )}

          {campo(
            "Confirmar senha",
            confirmacao,
            setConfirmacao,
            { secureTextEntry: true }
          )}

        </>

      )}

      <Botao
        titulo={
          carregando
            ? "Aguarde..."
            : [
                "Enviar código",
                "Validar código",
                "Salvar nova senha",
                "Voltar ao login",
              ][etapa]
        }
        onPress={etapa === 3 ? sair : executar}
        disabled={carregando}
      />

      {!!mensagem && (

        <Text style={[
          styles.mensagem,
          { color: erro ? "#EF4444" : "#22C55E" },
        ]}>

          {mensagem}

        </Text>

      )}

      {(etapa === 1 || etapa === 2) && (

        <Pressable
          disabled={carregando}
          onPress={async () => {
            await cancelarRecuperacao();
            setEtapa(0);
            setCodigo("");
            setSenha("");
            setConfirmacao("");
            setMensagem("");
            setErro(false);
          }}
          style={styles.alternar}
        >

          <Text style={styles.link}>
            Solicitar outro código
          </Text>

        </Pressable>

      )}

    </TelaComTeclado>

  );
}
