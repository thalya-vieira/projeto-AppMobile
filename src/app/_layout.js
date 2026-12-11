
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";

import {
  AppProvider,
  useAppContext,
} from "../contexts/AppContext";

// CONFIGURAÇÃO DA NAVEGAÇÃO PRINCIPAL
function Navegacao() {

  const { temaAtual } = useAppContext();

  return (
    <>
      <StatusBar
        style={temaAtual === "dark" ? "light" : "dark"}
      />

      <Stack
        screenOptions={{
          headerShown: false,
        }}
      />
    </>
  );
}

// INICIALIZAÇÃO DO APLICATIVO
export default function RootLayout() {

  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <AppProvider>
      <Navegacao />
    </AppProvider>
  );
}
