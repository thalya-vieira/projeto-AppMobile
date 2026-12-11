import { createContext, useContext, useState } from "react";

import { colors } from "../styles/colors";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [temaAtual, setTemaAtual] = useState("light");
  const [nomeUsuario, setNomeUsuario] = useState("");
  const tema = colors[temaAtual] || colors.light;

  const trocarTema = () => {
    const temas = ["light", "dark", "purpleTheme"];
    const indiceAtual = temas.indexOf(temaAtual);
    setTemaAtual(temas[(indiceAtual + 1) % temas.length]);
  };

  return (
    <AppContext.Provider
      value={{ temaAtual, tema, trocarTema, nomeUsuario, setNomeUsuario }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const contexto = useContext(AppContext);

  if (!contexto) {
    throw new Error("useAppContext precisa estar dentro de AppProvider");
  }

  return contexto;
}
