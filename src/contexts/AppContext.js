import {
  excluirConsumo,
  carregarDiasConcluidos,
} from "../services/historicoService";

import {
  sincronizarNotificacoes,
} from "../services/notificacaoService";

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
  AppState,
  Pressable,
} from "react-native";

import { colors } from "../styles/colors";
import { supabase } from "../services/supabase";

import {
  carregarPerfil,
  salvarPerfilCompleto,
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
  const [diaAtual, setDiaAtual] = useState(dataLocal);

  const [consumoDia, setConsumoDia] = useState({
    data: null,
    total: 0,
  });

  const quantidade = consumoDia.data === diaAtual
    ? consumoDia.total
    : 0;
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

    if (bloqueioRegistro.current || carregandoConsumo) {
      throw new Error("Aguarde a atualizacao do consumo.");
    }

    bloqueioRegistro.current = true;
    setRegistrandoAgua(true);

    try {

    const perfil = await salvarPerfilCompleto({
      nome: nome.trim(),
      data_nascimento: nascimento
        ? nascimento.split("/").reverse().join("-")
        : null,
      meta_diaria: meta,
      notificacoes: lembretes,
      tema: temaAtual,
    }, dataLocal());

    aplicarPerfil(perfil);

    setCarregandoConsumo(true);
    recarregarConsumo();

    } finally {
      bloqueioRegistro.current = false;
      setRegistrandoAgua(false);
    }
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

  const [carregandoBanco, setCarregandoConsumo] =
    useState(!!usuarioId);

  const [erroConsumo, setErroConsumo] = useState("");
  const carregandoConsumo =
    carregandoBanco ||
    (!!usuarioId && !erroConsumo &&
      consumoDia.data !== diaAtual);
  const [tentativaConsumo, setTentativaConsumo] = useState(0);

  const bloqueioRegistro = useRef(false);

  // MONITORAR VIRADA DO DIA
  useEffect(() => {

    const verificarData = () => {
      setDiaAtual(dataLocal());
    };

    verificarData();

    const intervalo = setInterval(
      verificarData,
      1000
    );

    const listener = AppState.addEventListener(
      "change",
      estado => {
        if (estado === "active") {
          verificarData();
        }
      }
    );

    return () => {
      clearInterval(intervalo);
      listener.remove();
    };

  }, []);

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

        const hoje = diaAtual;

        const total = await carregarConsumoDia(
          usuarioId,
          hoje
        );

        if (ativo) {
          setConsumoDia({
            data: hoje,
            total,
          });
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
    diaAtual,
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

    if (dataLocal() !== diaAtual) {
      setDiaAtual(dataLocal());
      throw new Error(
        "Novo dia iniciado. Tente registrar novamente."
      );
    }

    bloqueioRegistro.current = true;
    setRegistrandoAgua(true);

    try {

      const hoje = diaAtual;
      const totalAnterior = quantidade;

      await registrarConsumo(
        usuarioId,
        hoje,
        metaDiaria,
        valor
      );

      if (dataLocal() === hoje) {
        setConsumoDia({
          data: hoje,
          total: totalAnterior + valor,
        });
      } else {
        setDiaAtual(dataLocal());
      }

      return true;

    } finally {

      bloqueioRegistro.current = false;
      setRegistrandoAgua(false);

    }
  };

  // CONTROLE DE NOTIFICACOES
  const [revisaoNotificacoes, setRevisaoNotificacoes] =
    useState(0);

  const [statusNotificacoes, setStatusNotificacoes] =
    useState("");

  const atualizarNotificacoes = () => {
    setRevisaoNotificacoes(n => n + 1);
  };

  useEffect(() => {

    if (usuarioId && (carregandoPerfil || erroPerfil)) {
      return;
    }

    let ativo = true;
    let revisao = 0;

    async function sincronizar() {

      const atual = ++revisao;

      try {

        const status = await sincronizarNotificacoes(
          usuarioId,
          notificacoes
        );

        if (ativo && atual === revisao) {
          setStatusNotificacoes(status);
        }

      } catch (error) {

        console.error(
          "Erro nas notificacoes:",
          error.message
        );

        if (ativo && atual === revisao) {
          setStatusNotificacoes(
            "Não foi possível programar os lembretes."
          );
        }
      }
    }

    sincronizar();

    const listener = AppState.addEventListener(
      "change",
      estado => {
        if (estado === "active") {
          sincronizar();
        }
      }
    );

    return () => {
      ativo = false;
      listener.remove();
    };

  }, [
    usuarioId,
    notificacoes,
    carregandoPerfil,
    erroPerfil,
    revisaoNotificacoes
  ]);

  // EXCLUIR REGISTRO DE CONSUMO
  const excluirRegistro = async (id) => {

    if (
      !usuarioId ||
      carregandoConsumo ||
      bloqueioRegistro.current
    ) {
      return false;
    }

    bloqueioRegistro.current = true;
    setRegistrandoAgua(true);

    try {

      await excluirConsumo(usuarioId, id);

      setCarregandoConsumo(true);
      recarregarConsumo();

      return true;

    } finally {

      bloqueioRegistro.current = false;
      setRegistrandoAgua(false);

    }
  };

  // CRESCIMENTO PERMANENTE DA PLANTINHA
  const [diasConcluidos, setDiasConcluidos] =
    useState(null);

  const [carregandoPlanta, setCarregandoPlanta] =
    useState(true);

  const [erroPlanta, setErroPlanta] = useState("");

  const [tentativaPlanta, setTentativaPlanta] =
    useState(0);

  const progressoPlanta = Math.floor(
    ((diasConcluidos ?? 0) / 30) * 100
  );

  const recarregarPlanta = () => {
    setTentativaPlanta(n => n + 1);
  };

  useEffect(() => {

    if (
      !usuarioId ||
      carregandoPerfil ||
      erroPerfil ||
      registrandoAgua ||
      carregandoConsumo
    ) {
      return;
    }

    let ativo = true;

    async function carregarPlanta() {

      setCarregandoPlanta(true);
      setErroPlanta("");

      try {

        const dias = await carregarDiasConcluidos(
          usuarioId,
          diaAtual
        );

        if (ativo) {
          setDiasConcluidos(dias);
        }

        console.log("Metas concluidas:", dias, "/ 30");

      } catch (error) {

        if (ativo) {
          setErroPlanta(
            "Não foi possível atualizar a plantinha."
          );
        }

        console.error(error.message);

      } finally {

        if (ativo) {
          setCarregandoPlanta(false);
        }
      }
    }

    carregarPlanta();

    return () => {
      ativo = false;
    };

  }, [
    usuarioId,
    diaAtual,
    quantidade,
    carregandoPerfil,
    erroPerfil,
    registrandoAgua,
    carregandoConsumo,
    tentativaConsumo,
    tentativaPlanta
  ]);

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

        diaAtual,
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
        excluirRegistro,
        diasConcluidos,
        progressoPlanta,
        carregandoPlanta,
        erroPlanta,
        recarregarPlanta,
        statusNotificacoes,
        atualizarNotificacoes,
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
