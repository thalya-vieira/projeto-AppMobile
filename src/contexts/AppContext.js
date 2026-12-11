import { createContext, useContext, useState } from "react";

import { colors } from "../styles/colors";

// CONTEXTO GLOBAL
const AppContext = createContext(null);

export function AppProvider({ children }) {

  // TEMA
  const [temaAtual, setTemaAtual] = useState("dark");

  // USUÁRIO
  const [nomeUsuario, setNomeUsuario] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [notificacoes, setNotificacoes] = useState(true);

  // HIDRATAÇÃO
  const [quantidade, setQuantidade] = useState(0);
  const [metaDiaria, setMetaDiaria] = useState(2000);

  // CALCULAR PROGRESSO
  const progresso = metaDiaria > 0
    ? Math.round((quantidade / metaDiaria) * 100)
    : 0;

  // PALETA ATUAL
  const tema = colors[temaAtual] || colors.dark;

  // ALTERNAR TEMA
  const trocarTema = () => {
    setTemaAtual((anterior) =>
      anterior === "dark" ? "light" : "dark"
    );
  };

  // REGISTRAR ÁGUA
  const registrarAgua = (ml) => {

    const valor = Number(ml);

    if (!Number.isFinite(valor) || valor <= 0) {
      return;
    }

    setQuantidade((anterior) => anterior + valor);
  };

  // REMOVER QUANTIDADE
  const removerAgua = (ml) => {

    const valor = Number(ml);

    if (!Number.isFinite(valor) || valor <= 0) {
      return;
    }

    setQuantidade((anterior) =>
      Math.max(0, anterior - valor)
    );
  };

  return (
    <AppContext.Provider
      value={{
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

        registrarAgua,
        removerAgua,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// ACESSAR CONTEXTO
export function useAppContext() {

  const contexto = useContext(AppContext);

  if (!contexto) {
    throw new Error(
      "useAppContext precisa estar dentro de AppProvider"
    );
  }

  return contexto;
}
