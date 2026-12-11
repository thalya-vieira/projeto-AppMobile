import Comemoracao from "../components/Comemoracao";
import ControleTeclado from "../components/ControleTeclado";
import { useEffect, useState } from "react";

import {
  View,
  ActivityIndicator,
  AppState,
  Platform,
} from "react-native";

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

import { supabase } from "../services/supabase";

// NAVEGACAO PROTEGIDA
function Navegacao({ sessao }) {

  const { temaAtual } = useAppContext();

  return (
    <>
      <StatusBar
        style={
          !sessao || temaAtual === "dark"
            ? "light"
            : "dark"
        }
      />

      <Stack screenOptions={{ headerShown: false }}>

        <Stack.Protected guard={!sessao}>
          <Stack.Screen name="login" />
        </Stack.Protected>

        <Stack.Protected guard={!!sessao}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>

      </Stack>

      {!!sessao && <Comemoracao />}
    </>
  );
}

// INICIALIZACAO DO APLICATIVO
export default function RootLayout() {

  const [sessao, setSessao] = useState(null);
  const [carregando, setCarregando] = useState(true);

  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  // MONITORAR AUTENTICACAO
  useEffect(() => {

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange(
        (evento, session) => {
          setSessao(session);
          setCarregando(false);
        }
      );

    return () => subscription.unsubscribe();

  }, []);

  // ATUALIZAR SESSAO NO CELULAR
  useEffect(() => {

    if (Platform.OS === "web") return;

    if (AppState.currentState === "active") {
      supabase.auth.startAutoRefresh();
    }

    const listener = AppState.addEventListener(
      "change",
      (estado) => {
        if (estado === "active") {
          supabase.auth.startAutoRefresh();
        } else {
          supabase.auth.stopAutoRefresh();
        }
      }
    );

    return () => {
      listener.remove();
      supabase.auth.stopAutoRefresh();
    };

  }, []);

  if (carregando || (!fontsLoaded && !fontError)) {

    return (
      <View style={{
        flex: 1,
        backgroundColor: "#05080B",
        alignItems: "center",
        justifyContent: "center",
      }}>
        <ActivityIndicator
          size="large"
          color="#00B4F0"
        />
      </View>
    );
  }

  return (
    <ControleTeclado>
      <AppProvider
        key={sessao?.user?.id || "visitante"}
        usuarioId={sessao?.user?.id}
      >
      <Navegacao sessao={sessao} />
    </AppProvider>
    </ControleTeclado>
  );
}
