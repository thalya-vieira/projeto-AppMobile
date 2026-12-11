import { KeyboardAvoidingView } from "react-native";
import { useState, useEffect, useRef } from "react";

import {
  carregarAlarmes,
  criarAlarme,
  atualizarAlarme,
  removerAlarme,
} from "../../services/alarmeService";

import {
  atualizarPerfil,
} from "../../services/usuarioService";

import {
  View,
  Text,
  ScrollView,
  Pressable,
  Switch,
  Modal,
  StyleSheet,
} from "react-native";

import {
  Bell,
  Droplet,
  Plus,
  Pencil,
  Trash2,
  Clock,
} from "lucide-react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppContext } from "../../contexts/AppContext";
import { typography } from "../../styles/typography";

import Cartao from "../../components/Cartao";
import Botao from "../../components/Botao";
import CampoTexto from "../../components/CampoTexto";

// TELA DE ALARMES
export default function AlarmeScreen() {

  const insets = useSafeAreaInsets();

  const {
    tema,
    usuarioId,
    notificacoes,
    setNotificacoes,
    statusNotificacoes,
    atualizarNotificacoes,
  } = useAppContext();

  // ALARMES DO BANCO
  const [alarmes, setAlarmes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erroLista, setErroLista] = useState("");
  const [tentativa, setTentativa] = useState(0);

  const bloqueio = useRef(false);

  useEffect(() => {

    if (!usuarioId) return;

    let ativo = true;

    async function carregar() {

      setCarregando(true);
      setErroLista("");

      try {

        const dados = await carregarAlarmes(usuarioId);

        if (ativo) setAlarmes(dados);

        console.log("Alarmes recuperados:", dados.length);

      } catch (error) {

        if (ativo) {
          setErroLista("Erro ao carregar alarmes.");
        }

        console.error(error.message);

      } finally {

        if (ativo) setCarregando(false);

      }
    }

    carregar();

    return () => {
      ativo = false;
    };

  }, [usuarioId, tentativa]);

  const executar = async (acao, erroModal = false) => {

    if (bloqueio.current || carregando) return false;

    bloqueio.current = true;
    setSalvando(true);
    setErro("");
    setErroLista("");

    try {

      await acao();
      atualizarNotificacoes();
      return true;

    } catch (error) {

      const mensagem = error.code === "23505"
        ? "Este horário já está cadastrado."
        : "Não foi possível salvar: " + error.message;

      if (erroModal) {
        setErro(mensagem);
      } else {
        setErroLista(mensagem);
      }

      console.error(error.message);

      return false;

    } finally {

      bloqueio.current = false;
      setSalvando(false);

    }
  };

  // CONFIGURACAO GERAL DE LEMBRETES
  const alternarLembretes = (valor) => {

    executar(async () => {

      const perfil = await atualizarPerfil(
        usuarioId,
        { notificacoes: valor }
      );

      setNotificacoes(perfil.notificacoes);

    });
  };

  const [modalVisivel, setModalVisivel] =
    useState(false);

  const [horario, setHorario] = useState("");
  const [editando, setEditando] = useState(null);
  const [erro, setErro] = useState("");

  // ABRIR CADASTRO
  const adicionarAlarme = () => {
    setHorario("");
    setEditando(null);
    setErro("");
    setModalVisivel(true);
  };

  // EDITAR ALARME
  const editarAlarme = (alarme) => {
    setHorario(alarme.horario);
    setEditando(alarme.id);
    setErro("");
    setModalVisivel(true);
  };

  // FORMATAR HORÁRIO
  const formatarHorario = (texto) => {

    const valor = texto.replace(/\D/g, "").slice(0, 4);

    setHorario(
      valor.length > 2
        ? valor.slice(0, 2) + ":" + valor.slice(2)
        : valor
    );

    setErro("");
  };

  // SALVAR ALARME
  const salvarAlarme = async () => {

    const valido =
      /^([01]\d|2[0-3]):[0-5]\d$/.test(horario);

    if (!valido) {
      setErro("Informe um horário válido.");
      return;
    }

    const duplicado = alarmes.some(
      (item) =>
        item.horario === horario &&
        item.id !== editando
    );

    if (duplicado) {
      setErro("Este horário já está cadastrado.");
      return;
    }

    const sucesso = await executar(async () => {

      if (editando !== null) {

        const atualizado = await atualizarAlarme(
          usuarioId,
          editando,
          { horario }
        );

        setAlarmes(anterior =>
          anterior.map(item =>
            item.id === editando
              ? atualizado
              : item
          )
        );

      } else {

        const novo = await criarAlarme(
          usuarioId,
          horario
        );

        setAlarmes(anterior => [...anterior, novo]);

      }

      console.log("Alarme salvo:", horario);

    }, true);

    if (sucesso) {
      setModalVisivel(false);
      setErro("");
    }
  };

  // ATIVAR OU DESATIVAR
  const alternarAlarme = (id) => {

    const alarme = alarmes.find(item => item.id === id);

    if (!alarme) return;

    executar(async () => {

      const atualizado = await atualizarAlarme(
        usuarioId,
        id,
        { ativo: !alarme.ativo }
      );

      setAlarmes(anterior =>
        anterior.map(item =>
          item.id === id ? atualizado : item
        )
      );

    });
  };

  // EXCLUIR ALARME
  const excluirAlarme = (id) => {

    executar(async () => {

      await removerAlarme(usuarioId, id);

      setAlarmes(anterior =>
        anterior.filter(item => item.id !== id)
      );

      console.log("Alarme excluido.");

    });
  };

  // ORDENAR POR HORÁRIO
  const alarmesOrdenados = [...alarmes].sort(
    (a, b) => a.horario.localeCompare(b.horario)
  );

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: tema.background,
      }}
      contentContainerStyle={[
        styles.container,
        { paddingTop: insets.top + 20 },
      ]}
      showsVerticalScrollIndicator={false}
    >

      {/* CABEÇALHO */}
      <Text style={[
        styles.titulo,
        { color: tema.text },
      ]}>
        Alarmes
      </Text>

      <Text style={[
        styles.subtitulo,
        { color: tema.subtitle },
      ]}>
        Agende lembretes para se hidratar.
      </Text>

      {/* INTERRUPTOR PRINCIPAL */}
      <Cartao style={styles.linha}>

        <Bell size={26} color={tema.text} />

        <View style={styles.descricao}>

          <Text style={[
            styles.label,
            { color: tema.text },
          ]}>
            Lembretes de hidratação
          </Text>

          <Text style={[
            styles.detalhe,
            { color: tema.subtitle },
          ]}>
            Ativar lembretes programados
          </Text>

        </View>

        <Switch
          value={notificacoes}
          onValueChange={alternarLembretes}
          disabled={salvando || carregando}
          accessibilityLabel="Ativar lembretes"
          thumbColor="#FFFFFF"
          trackColor={{
            false: tema.progressTrack,
            true: tema.accent,
          }}
        />

      </Cartao>

      <Text style={[
        styles.secao,
        { color: tema.text },
      ]}>
        Meus alarmes
      </Text>

      {carregando && (
        <Text style={{
          color: tema.subtitle,
          textAlign: "center",
          marginBottom: 12,
        }}>
          Carregando alarmes...
        </Text>
      )}

      {!!erroLista && (
        <Cartao>
          <Text style={{ color: "#EF4444" }}>
            {erroLista}
          </Text>

          <Botao
            titulo="Tentar novamente"
            disabled={salvando || carregando}
            onPress={() => setTentativa(n => n + 1)}
          />
        </Cartao>
      )}

      {/* LISTA DE ALARMES */}
      
      {alarmesOrdenados.map((alarme) => {

        const ativo = notificacoes && alarme.ativo;

        return (
          <Cartao
            key={alarme.id}
            style={{
              padding: 12,
              borderRadius: 16,
              marginBottom: 10,
            }}
          >

            <View style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
            }}>

              <Droplet
                size={24}
                color={ativo ? tema.accent : tema.subtitle}
              />

              <View style={{ flex: 1 }}>

                <Text style={[
                  styles.horario,
                  { color: tema.text },
                ]}>
                  {alarme.horario}
                </Text>

                <Text style={[
                  styles.detalhe,
                  { color: tema.subtitle },
                ]}>
                  Todos os dias
                </Text>

              </View>

              <Switch
                value={ativo}
                disabled={!notificacoes || salvando || carregando}
                onValueChange={() =>
                  alternarAlarme(alarme.id)
                }
                accessibilityLabel={
                  `Alarme das ${alarme.horario}`
                }
                thumbColor="#FFFFFF"
                trackColor={{
                  false: tema.progressTrack,
                  true: tema.accent,
                }}
              />

              <Pressable
                onPress={() => editarAlarme(alarme)}
                disabled={salvando || carregando}
                accessibilityRole="button"
                accessibilityLabel="Editar alarme"
                style={{
                  minWidth: 36,
                  minHeight: 44,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Pencil
                  size={18}
                  color={tema.subtitle}
                />
              </Pressable>

              <Pressable
                onPress={() => excluirAlarme(alarme.id)}
                disabled={salvando || carregando}
                accessibilityRole="button"
                accessibilityLabel="Excluir alarme"
                style={{
                  minWidth: 36,
                  minHeight: 44,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Trash2
                  size={18}
                  color="#EF4444"
                />
              </Pressable>

            </View>

          </Cartao>
        );
      })}

      {/* LISTA VAZIA */}
      {!carregando && !erroLista && alarmes.length === 0 && (
        <Cartao>
          <Text style={{
            color: tema.subtitle,
            textAlign: "center",
          }}>
            Nenhum alarme cadastrado.
          </Text>
        </Cartao>
      )}

      {/* ADICIONAR ALARME */}
      <Pressable
        onPress={adicionarAlarme}
        disabled={salvando || carregando}
        accessibilityRole="button"
        style={[
          styles.adicionar,
          { backgroundColor: tema.accent },
        ]}
      >

        <Plus size={22} color="#05080B" />

        <Text style={styles.textoBotao}>
          Adicionar alarme
        </Text>

      </Pressable>

      <Text style={[
        styles.aviso,
        { color: tema.subtitle },
      ]}>
        {statusNotificacoes || "Sincronizando lembretes..."}
      </Text>

      {/* MODAL DE CADASTRO E EDIÇÃO */}
      <Modal
        visible={modalVisivel}
        transparent
        animationType="fade"
        onRequestClose={() =>
          setModalVisivel(false)
        }
      >

        <KeyboardAvoidingView
          behavior="padding"
          style={{ flex: 1 }}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.fundoModal,
              { flex: undefined, flexGrow: 1 },
            ]}
          >

          <View style={[
            styles.modal,
            {
              backgroundColor: tema.surface,
              borderColor: tema.border,
            },
          ]}>

            <Text style={[
              styles.secao,
              { color: tema.text },
            ]}>
              {editando !== null
                ? "Editar alarme"
                : "Novo alarme"}
            </Text>

            <CampoTexto
              titulo="Horário"
              valor={horario}
              onChangeText={formatarHorario}
              placeholder="08:00"
              keyboardType="number-pad"
              icone={Clock}
            />

            {erro !== "" && (
              <Text style={{
                color: "#EF4444",
                marginBottom: 12,
              }}>
                {erro}
              </Text>
            )}

            <Botao
              titulo={salvando ? "Salvando..." : "Salvar horário"}
              disabled={salvando || carregando}
              onPress={salvarAlarme}
            />

            <View style={{ marginTop: 10 }}>

              <Botao
                titulo="Cancelar"
                secundario
                onPress={() =>
                  setModalVisivel(false)
                }
              />

            </View>

          </View>

        </ScrollView>
        </KeyboardAvoidingView>

      </Modal>

    </ScrollView>
  );
}

// ESTILOS DA TELA
const styles = StyleSheet.create({

  painelControles: {
    width: 112,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    paddingVertical: 6,
  },

  switchMaior: {
    transform: [{ scale: 1.5 }],
    marginVertical: 8,
  },

  acoesIcones: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },

  areaIcone: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },


  container: {
    paddingHorizontal: 18,
    paddingBottom: 24,
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
  },

  titulo: {
    fontFamily: typography.fonts.bold,
    fontSize: 26,
  },

  subtitulo: {
    fontFamily: typography.fonts.regular,
    fontSize: 14,
    marginTop: 6,
    marginBottom: 20,
  },

  linha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  descricao: {
    flex: 1,
    gap: 4,
  },

  label: {
    fontFamily: typography.fonts.semibold,
    fontSize: 14,
  },

  detalhe: {
    fontFamily: typography.fonts.regular,
    fontSize: 12,
  },

  secao: {
    fontFamily: typography.fonts.bold,
    fontSize: 17,
    marginBottom: 14,
  },

  alarmeCard: {
    padding: 14,
    borderRadius: 16,
    marginBottom: 10,
  },

  horario: {
    fontFamily: typography.fonts.bold,
    fontSize: 21,
  },

  acoes: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 20,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },

  acao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  adicionar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 54,
    borderRadius: 30,
    gap: 10,
    marginTop: 8,
  },

  textoBotao: {
    fontFamily: typography.fonts.bold,
    fontSize: 15,
    color: "#05080B",
  },

  aviso: {
    fontFamily: typography.fonts.regular,
    fontSize: 11,
    textAlign: "center",
    marginTop: 14,
  },

  fundoModal: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  modal: {
    width: "100%",
    maxWidth: 380,
    borderWidth: 1,
    borderRadius: 22,
    padding: 22,
  },

});
