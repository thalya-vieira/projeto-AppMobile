
import { Tabs } from "expo-router";
import {
  House,
  ChartNoAxesColumn,
  Bell,
  UserRound,
} from "lucide-react-native";

import { useAppContext } from "../../contexts/AppContext";
import { typography } from "../../styles/typography";

// MENU DE NAVEGAÇÃO
export default function TabsLayout() {

  const { tema } = useAppContext();

  return (
    <Tabs
      screenOptions={{

        headerShown: false,
        tabBarHideOnKeyboard: true,

        // CORES DOS ÍCONES
        tabBarActiveTintColor: tema.accent,
        tabBarInactiveTintColor: tema.subtitle,

        // ESTILO DO MENU
        tabBarStyle: {
          backgroundColor: tema.surface,
          borderTopColor: tema.border,
          height: 76,
          paddingTop: 10,
          paddingBottom: 10,
        },

        // ESTILO DOS TEXTOS
        tabBarLabelStyle: {
          fontFamily: typography.fonts.medium,
          fontSize: typography.sizes.small,
        },

      }}
    >

      {/* TELA INICIAL */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Início",
          tabBarIcon: ({ color, size }) => (
            <House color={color} size={size} />
          ),
        }}
      />

      {/* TELA DE HISTÓRICO */}
      <Tabs.Screen
        name="historico"
        options={{
          title: "Histórico",
          tabBarIcon: ({ color, size }) => (
            <ChartNoAxesColumn
              color={color}
              size={size}
            />
          ),
        }}
      />

      {/* TELA DE ALARMES */}
      <Tabs.Screen
        name="alarme"
        options={{
          title: "Alarmes",
          tabBarIcon: ({ color, size }) => (
            <Bell color={color} size={size} />
          ),
        }}
      />

      {/* TELA DE PERFIL */}
      <Tabs.Screen
        name="cadastro"
        options={{
          title: "Perfil",
          tabBarIcon: ({ color, size }) => (
            <UserRound color={color} size={size} />
          ),
        }}
      />

    </Tabs>
  );
}
