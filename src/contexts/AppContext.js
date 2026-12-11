import {
  dataLocal,
  carregarConsumoDia,
  registrarConsumo,
} from "../services/hidratacaoService";

import { useRef } from "react";

import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import {
  View,
  Text,
  ActivityIndicator,
  Pressable,
} from "react-native";

import { colors } from "../styles/colors";
import { supabase } from "../services/supabase";

import {
  carregarPerfil,
  atualizarPerfil,
} from "../services/usuarioService";

const AppContext = createContext(null);

export function AppProvider({ children, usuarioId }) {

  // TEMA
  const [temaAtual, setTemaAtual] = useState("dark");

  // USUARIO
  const [nomeUsuario, setNomeUsuario] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [notificacoes, setNotificacoes] = useState(true);

  // HIDRATACAO
  const [quantidade, setQuantidade] = useState(0);
  const [metaDiaria, setMetaDiaria] = useState(2000);

  // CARREGAMENTO
  const [carregandoPerfil, setCarregandoPerfil] =
    useState(!!usuarioId);

  const [erroPerfil, setErroPerfil] = useState("");
  const [tentativa, setTentativa] = useState(0);

  // APLICAR DADOS DO BANCO
  const aplicarPerfil = (perfil) => {

    setNomeUsuario(perfil.nome || "");

    setDataNascimento(
      perfil.data_nascimento
        ? perfil.data_nascimento.split("-").reverse().join("/")
        : ""
    );

    setMetaDiaria(perfil.meta_diaria);
    setTemaAtual(perfil.tema);
    setNotificacoes(perfil.notificacoes);
  };

  // CARREGAR PERFIL AO ENTRAR
  useEffect(() => {

    if (!usuarioId) return;

    let ativo = true;

    async function carregar() {

      setCarregandoPerfil(true);
      setErroPerfil("");

      try {

        const perfil = await carregarPerfil(usuarioId);

        if (ativo) aplicarPerfil(perfil);

      } catch (error) {

        if (ativo) {
          setErroPerfil(
            "Não foi possível carregar seu perfil."
          );
        }

        console.error("Erro no perfil:", error.message);

      } finally {

        if (ativo) setCarregandoPerfil(false);

      }
    }

    carregar();

    return () => {
      ativo = false;
    };

  }, [usuarioId, tentativa]);

  // SALVAR PERFIL NO SUPABASE
  const salvarPerfil = async ({
    nome,
    nascimento,
    meta,
    lembretes,
  }) => {

    if (!usuarioId) {
      throw new Error("Usuário não autenticado.");
    }

    const perfil = await atualizarPerfil(usuarioId, {
      nome: nome.trim(),
      data_nascimento: nascimento
        ? nascimento.split("/").reverse().join("-")
        : null,
      meta_diaria: meta,
      notificacoes: lembretes,
      tema: temaAtual,
    });

    aplicarPerfil(perfil);
  };

  // CALCULAR PROGRESSO
  const progresso = metaDiaria > 0
    ? Math.round((quantidade / metaDiaria) * 100)
    : 0;

  const tema = colors[temaAtual] || colors.dark;

  // ALTERNAR TEMA
  const trocarTema = () => {
    setTemaAtual((anterior) =>
      anterior === "dark" ? "light" : "dark"
    );
  };

  // CONTROLE DE HIDRATACAO
  const [registrandoAgua, setRegistrandoAgua] =
    useState(false);

  const [carregandoConsumo, setCarregandoConsumo] =
    useState(!!usuarioId);

  const [erroConsumo, setErroConsumo] = useState("");
  const [dataConsumo, setDataConsumo] = useState(dataLocal);
  const [tentativaConsumo, setTentativaConsumo] = useState(0);

  const bloqueioRegistro = useRef(false);

  // RECUPERAR CONSUMO DO BANCO
  useEffect(() => {

    if (!usuarioId || carregandoPerfil || erroPerfil) {
      return;
    }

    let ativo = true;

    async function carregar() {

      setCarregandoConsumo(true);
      setErroConsumo("");

      try {

        const hoje = dataLocal();

        const total = await carregarConsumoDia(
          usuarioId,
          hoje
        );

        if (ativo) {
          setQuantidade(total);
          setDataConsumo(hoje);
        }

        console.log("Consumo recuperado:", total, "ml");

      } catch (error) {

        if (ativo) {
          setErroConsumo("Erro ao carregar consumo: " + error.message);
        }

      } finally {

        if (ativo) setCarregandoConsumo(false);

      }
    }

    carregar();

    return () => {
      ativo = false;
    };

  }, [
    usuarioId,
    carregandoPerfil,
    erroPerfil,
    tentativaConsumo
  ]);

  const recarregarConsumo = () => {
    setTentativaConsumo(n => n + 1);
  };

  // REGISTRAR AGUA NO SUPABASE
  const registrarAgua = async (ml) => {

    const valor = Number(ml);

    if (
      !Number.isInteger(valor) ||
      valor <= 0 ||
      valor > 2147483647
    ) {
      throw new Error("Quantidade inválida.");
    }

    if (
      !usuarioId ||
      carregandoConsumo ||
      erroConsumo ||
      bloqueioRegistro.current
    ) {
      return false;
    }

    bloqueioRegistro.current = true;
    setRegistrandoAgua(true);

    try {

      const hoje = dataLocal();

      const totalAnterior = hoje === dataConsumo
        ? quantidade
        : await carregarConsumoDia(usuarioId, hoje);

      await registrarConsumo(
        usuarioId,
        hoje,
        metaDiaria,
        valor
      );

      setDataConsumo(hoje);
      setQuantidade(totalAnterior + valor);

      return true;

    } finally {

      bloqueioRegistro.current = false;
      setRegistrandoAgua(false);

    }
  };

  // AGUARDAR DADOS DO BANCO
  if (usuarioId && (carregandoPerfil || erroPerfil)) {
    return (
      <View style={{
        flex: 1,
        backgroundColor: "#05080B",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        gap: 18,
      }}>

        {carregandoPerfil ? (
          <ActivityIndicator
            size="large"
            color="#00B4F0"
          />
        ) : (
          <>
            <Text style={{
              color: "#FFFFFF",
              textAlign: "center",
            }}>
              {erroPerfil}
            </Text>

            <Pressable
              onPress={() => setTentativa(n => n + 1)}
            >
              <Text style={{ color: "#00B4F0" }}>
                Tentar novamente
              </Text>
            </Pressable>

            <Pressable
              onPress={() => supabase.auth.signOut({
                scope: "local",
              })}
            >
              <Text style={{ color: "#EF4444" }}>
                Sair da conta
              </Text>
            </Pressable>
          </>
        )}

      </View>
    );
  }

  return (
    <AppContext.Provider
      value={{
        usuarioId,

        temaAtual,
        tema,
        trocarTema,

        nomeUsuario,
        setNomeUsuario,
        dataNascimento,
        setDataNascimento,
        notificacoes,
        setNotificacoes,

        quantidade,
        metaDiaria,
        setMetaDiaria,
        progresso,

        salvarPerfil,
        registrarAgua,
        registrandoAgua,
        carregandoConsumo,
        erroConsumo,
        recarregarConsumo,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {

  const contexto = useContext(AppContext);

  if (!contexto) {
    throw new Error(
      "useAppContext precisa estar dentro de AppProvider"
    );
  }

  return contexto;
}
