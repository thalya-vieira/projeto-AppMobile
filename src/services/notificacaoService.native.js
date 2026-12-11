import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { carregarAlarmes } from "./alarmeService";

const CANAL = "hidratacao";
let canalDisponivel = false;
const PREFIXO = "hidratacao:";

// EXIBIR NOTIFICACOES COM O APP ABERTO
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// PERMISSAO DO CELULAR
async function verificarPermissao() {

  canalDisponivel = false;

  if (Platform.OS === "android") {

    try {

      await Notifications.setNotificationChannelAsync(
        CANAL,
        {
          name: "Lembretes de hidratação",
          importance: Notifications.AndroidImportance.HIGH,
        }
      );

      canalDisponivel = true;

    } catch (error) {

      console.warn(
        "Canal personalizado indisponivel. Usando canal padrao."
      );

    }
  }

  let permissao = await Notifications.getPermissionsAsync();

  console.log("Permissao inicial:", permissao.status);
  console.log("Pode solicitar:", permissao.canAskAgain);

  if (
    !permissao.granted &&
    permissao.canAskAgain
  ) {
    permissao = await Notifications.requestPermissionsAsync();
  }

  return (
    permissao.granted ||
    permissao.ios?.status ===
      Notifications.IosAuthorizationStatus.PROVISIONAL
  );
}

// SINCRONIZAR ALARMES
async function sincronizar(usuarioId, habilitado) {

  const programadas =
    await Notifications.getAllScheduledNotificationsAsync();

  const nossas = programadas.filter(
    item => item.identifier.startsWith(PREFIXO)
  );

  // CANCELAR NOTIFICACOES AO SAIR DA CONTA
  // OU DESATIVAR OS LEMBRETES
  if (!usuarioId || !habilitado) {

    for (const item of nossas) {
      await Notifications.cancelScheduledNotificationAsync(
        item.identifier
      );
    }

    return "Lembretes desativados.";
  }

  // REMOVER ALARMES DE OUTRAS CONTAS
  const prefixoUsuario = PREFIXO + usuarioId + ":";

  for (const item of nossas) {
    if (!item.identifier.startsWith(prefixoUsuario)) {
      await Notifications.cancelScheduledNotificationAsync(
        item.identifier
      );
    }
  }

  const alarmes = await carregarAlarmes(usuarioId);
  const ativos = alarmes.filter(item => item.ativo);

  console.log("Alarmes ativos:", ativos.length);

  const identificador = (alarme) =>
    prefixoUsuario + alarme.id + ":" + alarme.horario;

  const desejadas = new Set(
    ativos.map(identificador)
  );

  // CANCELAR HORARIOS EXCLUIDOS OU ALTERADOS
  for (const item of nossas) {

    if (
      item.identifier.startsWith(prefixoUsuario) &&
      !desejadas.has(item.identifier)
    ) {
      await Notifications.cancelScheduledNotificationAsync(
        item.identifier
      );
    }
  }

  if (!ativos.length) {
    return "Nenhum lembrete ativo.";
  }

  const permitido = await verificarPermissao();

  console.log("Notificacoes permitidas:", permitido);

  if (!permitido) {

    for (const item of nossas) {
      if (desejadas.has(item.identifier)) {
        await Notifications.cancelScheduledNotificationAsync(
          item.identifier
        );
      }
    }

    return "Permissão negada. Ative as notificações nas configurações do celular.";
  }

  const existentes = new Set(
    nossas.map(item => item.identifier)
  );

  // PROGRAMAR NOTIFICACOES DIARIAS
  for (const alarme of ativos) {

    const id = identificador(alarme);

    if (existentes.has(id)) continue;

    const [hora, minuto] =
      alarme.horario.split(":").map(Number);

    await Notifications.scheduleNotificationAsync({
      identifier: id,

      content: {
        title: "Hora de beber água! 💧",
        body: "Hidrate-se e ajude sua plantinha a crescer.",
        sound: "default",
      },

      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: hora,
        minute: minuto,
        ...(canalDisponivel
          ? { channelId: CANAL }
          : {}),
      },
    });

    console.log("Notificacao programada:", alarme.horario);
  }

  const conferidas =
    await Notifications.getAllScheduledNotificationsAsync();

  const total = conferidas.filter(
    item => desejadas.has(item.identifier)
  ).length;

  console.log("Notificacoes agendadas:", total);

  return `${total} de ${ativos.length} lembrete(s) programado(s).`;
}

// EVITAR SINCRONIZACOES SIMULTANEAS
let fila = Promise.resolve();

export function sincronizarNotificacoes(
  usuarioId,
  habilitado
) {

  const tarefa = fila.then(() =>
    sincronizar(usuarioId, habilitado)
  );

  fila = tarefa.catch(() => {});

  return tarefa;
}
