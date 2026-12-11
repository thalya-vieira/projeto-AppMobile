
import { createContext, useContext, useState } from "react";

import { colors } from "../styles/colors";

// CRIANDO O CONTEXTO GLOBAL
const AppContext = createContext(null);

// PROVIDER DO APLICATIVO
export function AppProvider({ children }) {

  // ESTADO GLOBAL DO TEMA
  const [temaAtual, setTemaAtual] = useState("dark");

  // ESTADO GLOBAL DO USUÁRIO
  const [nomeUsuario, setNomeUsuario] = useState("");

  // PALETA ATUAL
  const tema = colors[temaAtual] || colors.dark;

  // ALTERNAR ENTRE TEMA CLARO E ESCURO
  const trocarTema = () => {
    setTemaAtual((anterior) =>
      anterior === "dark" ? "light" : "dark"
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
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// ACESSAR O CONTEXTO GLOBAL
export function useAppContext() {

  const contexto = useContext(AppContext);

  if (!contexto) {
    throw new Error(
      "useAppContext precisa estar dentro de AppProvider"
    );
  }

  return contexto;
}
