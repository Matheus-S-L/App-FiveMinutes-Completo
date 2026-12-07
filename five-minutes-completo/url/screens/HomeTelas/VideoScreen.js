import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Modal,
  useWindowDimensions,
  Alert,
  StatusBar,
  Platform,
} from 'react-native';
import styles from '../../../Styles/AllStyles';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { VideoView, useVideoPlayer } from 'expo-video';
import AsyncStorage from '@react-native-async-storage/async-storage';

const YELLOW_LIGHT = '#FCEEB5';
const YELLOW_GOLD = '#F6D03E';
const TILE_GRAY = '#E8E8E8';
const GAP = 10;
const PADDING = 18;
const COLUNAS = 3;
const LIMITE_VIDEOS = 50;
const MAX_VIDEOS_INICIAL = 10;
const TOTAL_SLOTS_INICIAL = 12;
const STORAGE_KEY = '@videos_locais';

// 1. HEADER (A barra padrão do topo vinda de AllStyles.js)
const Header = () => <View style={styles.header} />;

// 2. AREA (O bloco separado com o avatar e as informações de limite/usado lado a lado)
const Area = ({ locais }) => (
  <View style={stylesVideos.areaContainer}>
    <View style={stylesVideos.avatar}>
      <MaterialCommunityIcons name="timer-sand" size={32} color="#8E8E8E" />
    </View>
    <View style={{ marginLeft: 8 }}>
      <Text style={stylesVideos.headerText}>Limite: {LIMITE_VIDEOS}</Text>
      <Text style={stylesVideos.headerText}>
        Usado: {locais.length}/{LIMITE_VIDEOS}
      </Text>
    </View>
  </View>
);

// Quadro cinza liso para espaço vazio
const Placeholder = ({ w, h }) => (
  <View style={{ width: w, height: h, backgroundColor: TILE_GRAY }} />
);

// Primeiro quadrado da tela: botão (+) para ADICIONAR vídeo
const QuadroAdicionar = ({ w, h, onPress }) => (
  <TouchableOpacity activeOpacity={0.7} onPress={onPress}>
    <Placeholder w={w} h={h} />
    <View style={stylesVideos.mais} pointerEvents="none">
      <Feather name="plus" size={30} color="#8E8E8E" />
    </View>
  </TouchableOpacity>
);

// Quadro dos vídeos salvos
const QuadroLocal = ({ w, h, titulo, onPress, onLongPress, marcado }) => (
  <TouchableOpacity
    activeOpacity={0.8}
    onPress={onPress}
    onLongPress={onLongPress}
    style={{
      width: w,
      height: h,
      backgroundColor: '#3A3A3A',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
    <Feather name="play-circle" size={24} color="#fff" />
    <Text style={stylesVideos.tituloLocal} numberOfLines={1}>
      {titulo}
    </Text>

    {marcado && (
      <View style={stylesVideos.selecionado} pointerEvents="none">
        <Feather name="check-circle" size={18} color={YELLOW_GOLD} />
      </View>
    )}
  </TouchableOpacity>
);

const Pill = ({ label, onPress }) => (
  <TouchableOpacity style={stylesVideos.pill} onPress={onPress}>
    <Text style={stylesVideos.pillText}>{label}</Text>
  </TouchableOpacity>
);

// Vídeo da tela Cheia
function Player({ uri, onFechar }) {
  const player = useVideoPlayer(uri, (p) => {
    p.play();
  });

  return (
    <Modal visible animationType="slide" onRequestClose={onFechar}>
      <View style={stylesVideos.playerBox}>
        <TouchableOpacity style={stylesVideos.fechar} onPress={onFechar}>
          <Feather name="x" size={30} color="#fff" />
        </TouchableOpacity>
        <VideoView
          player={player}
          style={stylesVideos.video}
          nativeControls
          allowsFullscreen
        />
      </View>
    </Modal>
  );
}

// SEGUNDA TELA: Mostra APENAS os vídeos salvos
function TelaTodosVideos({
  visible,
  onVoltar,
  locais,
  selecionados,
  onAlternar,
  onTocar,
  tileW,
  tileH,
}) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onVoltar}>
      <SafeAreaView style={styles.container}>
        <StatusBar backgroundColor={YELLOW_LIGHT} barStyle="dark-content" />

        <Header />
        <Area locais={locais} />

        <View style={stylesVideos.titleRow}>
          <TouchableOpacity onPress={onVoltar}>
            <Feather name="arrow-left" size={36} color="#000" />
          </TouchableOpacity>
          <Text style={stylesVideos.title}>Todos os Videos Videos</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 24 }}>
          {locais.length === 0 ? (
            <Text style={stylesVideos.vazioText}>
              Nenhum video foi colocado
            </Text>
          ) : (
            <View style={stylesVideos.grid}>
              {locais.map((item, i) => {
                const margemDireita = i % COLUNAS === COLUNAS - 1 ? 0 : GAP;
                const marcado = selecionados.includes(item.id);

                return (
                  <View
                    key={item.id}
                    style={{ marginBottom: GAP, marginRight: margemDireita }}>
                    <QuadroLocal
                      w={tileW}
                      h={tileH}
                      titulo={`Vídeo ${i + 1}`}
                      marcado={marcado}
                      onPress={() => onTocar(item.uri)}
                      onLongPress={() => onAlternar(item.id)}
                    />
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>

        <View style={styles.footer} />
      </SafeAreaView>
    </Modal>
  );
}

export default function Videos({ navigation, onVoltar }) {
  const { width } = useWindowDimensions();
  const [selecionados, setSelecionados] = useState([]);
  const [locais, setLocais] = useState([]);
  const [tocando, setTocando] = useState(null);
  const [carregado, setCarregado] = useState(false);
  const [telaTodosAberta, setTelaTodosAberta] = useState(false);
  const [qtdVazios, setQtdVazios] = useState(0);

  const tileW = Math.floor(
    (width - PADDING * 2 - GAP * (COLUNAS - 1) - 0.5) / COLUNAS
  );
  const tileH = tileW * 0.62;

  useEffect(() => {
    (async () => {
      try {
        const salvo = await AsyncStorage.getItem(STORAGE_KEY);
        if (salvo) setLocais(JSON.parse(salvo));
      } catch (e) {}
      setCarregado(true);
    })();
  }, []);

  useEffect(() => {
    if (carregado) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(locais)).catch(() => {});
    }
  }, [locais, carregado]);

  // Função segura para voltar (funciona com prop ou com navigation do Stack)
  const lidarComVoltar = () => {
    if (onVoltar) {
      onVoltar();
    } else if (navigation && navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const alternar = (id) => {
    setSelecionados((atual) =>
      atual.includes(id) ? atual.filter((x) => x !== id) : [...atual, id]
    );
  };

  const adicionar = (uri) => {
    if (locais.length >= LIMITE_VIDEOS) {
      Alert.alert(
        'Limite atingido',
        `Você já atingiu o limite de ${LIMITE_VIDEOS} videos.`
      );
      return;
    }
    setLocais((atual) => [
      ...atual,
      {
        id: 'local' + Date.now(),
        titulo: `Video ${atual.length + 1}`,
        uri,
        local: true,
      },
    ]);
  };

  const daGaleria = async () => {
    try {
      const r = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['videos'],
        quality: 1,
      });
      if (r.canceled) return;
      adicionar(r.assets[0].uri);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível abrir a galeria');
    }
  };

  const gravar = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Camera',
          'Permita o acesso a camera para gravar um vídeo.'
        );
        return;
      }

      const r = await ImagePicker.launchCameraAsync({
        mediaTypes: ['videos'],
        videoMaxDuration: 600,
        quality: 1,
      });
      if (r.canceled) return;

      let uri = r.assets[0].uri;
      let salvoNaGaleria = false;

      try {
        const p = await MediaLibrary.requestPermissionsAsync(true);
        if (p.granted) {
          const asset = await MediaLibrary.createAssetAsync(uri);
          const info = await MediaLibrary.getAssetInfoAsync(asset);
          uri = info.localUri || asset.uri;
          salvoNaGaleria = true;
        }
      } catch (e) {}

      adicionar(uri);
      Alert.alert(
        'Vídeo salvo',
        salvoNaGaleria
          ? 'O vídeo foi salvo na galeria'
          : 'O vídeo foi adicionado'
      );
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível gravar o vídeo');
    }
  };

  const opcoesAdicionar = () => {
    Alert.alert('Adicionar vídeo', 'Como você quer colocar o video ?', [
      { text: 'Gravar um vídeo', onPress: gravar },
      { text: 'Escolher da galeria', onPress: daGaleria },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  const excluirSelecionados = () => {
    if (selecionados.length === 0) {
      Alert.alert(
        'Nenhum selecionado',
        'Segure em cima dos vídeos que deseja excluir para jogar fora'
      );
      return;
    }
    Alert.alert(
      'Excluir vídeos',
      `Deseja excluir ${selecionados.length} vídeo(s) selecionado(s)?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            setLocais((atual) =>
              atual.filter((v) => !selecionados.includes(v.id))
            );
            setSelecionados([]);
          },
        },
      ]
    );
  };

  const videosIniciais = locais.slice(0, MAX_VIDEOS_INICIAL);
  const slotsIniciais = ['ADICIONAR', ...videosIniciais];

  for (
    let n = 0;
    n < qtdVazios && slotsIniciais.length < TOTAL_SLOTS_INICIAL;
    n++
  ) {
    slotsIniciais.push('VAZIO');
  }

  const aoTocarMais = () => {
    setQtdVazios((atual) => atual + 1);
    opcoesAdicionar();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />

      {/* Header padrão no topo */}
      <Header />

      {/* Area separada logo abaixo do header, com avatar e texto lado a lado */}
      <Area locais={locais} />

      {/* Seta e título MEUS VÍDEOS */}
      <View style={stylesVideos.titleRow}>
        <TouchableOpacity onPress={lidarComVoltar}>
          <Feather name="arrow-left" size={36} color="#000" />
        </TouchableOpacity>
        <Text style={stylesVideos.title}>Meus Vídeos</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={stylesVideos.grid}>
          {slotsIniciais.map((item, i) => {
            const margemDireita = i % COLUNAS === COLUNAS - 1 ? 0 : GAP;

            if (item === 'ADICIONAR') {
              return (
                <View
                  key="adicionar"
                  style={{ marginBottom: GAP, marginRight: margemDireita }}>
                  <QuadroAdicionar w={tileW} h={tileH} onPress={aoTocarMais} />
                </View>
              );
            }

            if (item === 'VAZIO') {
              return (
                <View
                  key={`vazio-${i}`}
                  style={{ marginBottom: GAP, marginRight: margemDireita }}>
                  <Placeholder w={tileW} h={tileH} />
                </View>
              );
            }

            const marcado = selecionados.includes(item.id);
            return (
              <View
                key={item.id}
                style={{ marginBottom: GAP, marginRight: margemDireita }}>
                <QuadroLocal
                  w={tileW}
                  h={tileH}
                  titulo={`Vídeo ${i}`}
                  marcado={marcado}
                  onPress={() => setTocando(item.uri)}
                  onLongPress={() => alternar(item.id)}
                />
              </View>
            );
          })}
        </View>

        <TouchableOpacity
          style={stylesVideos.labelBox}
          onPress={() => setTelaTodosAberta(true)}>
          <Text style={stylesVideos.label}>MAIS...</Text>
          <View style={stylesVideos.labelLine} />
        </TouchableOpacity>

        {/* Botões */}
        <View style={stylesVideos.footerRow}>
          <Pill label="Gravar um vídeo" onPress={opcoesAdicionar} />
          <Pill label="Excluir algum vídeo" onPress={excluirSelecionados} />
        </View>
      </ScrollView>

      {/* Rodapé padrão */}
      <View style={styles.footer} />

      {/* Segunda tela: Apenas os vídeos */}
      <TelaTodosVideos
        visible={telaTodosAberta}
        onVoltar={() => setTelaTodosAberta(false)}
        locais={locais}
        selecionados={selecionados}
        onAlternar={alternar}
        onTocar={(uri) => setTocando(uri)}
        tileW={tileW}
        tileH={tileH}
      />

      {tocando && <Player uri={tocando} onFechar={() => setTocando(null)} />}
    </SafeAreaView>
  );
}

const stylesVideos = StyleSheet.create({
  areaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 12,
  },

  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#D0D0D0',
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerText: {
    fontSize: 13,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: '#777',
  },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    marginTop: 20,
    marginBottom: 18,
  },

  title: {
    fontSize: 19,
    color: '#111',
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    direction: 'ltr',
    justifyContent: 'flex-start',
    paddingHorizontal: PADDING,
  },

  selecionado: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 2.5,
    borderColor: YELLOW_GOLD,
    alignItems: 'flex-end',
    padding: 3,
  },

  mais: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tituloLocal: {
    color: '#fff',
    fontSize: 9,
    marginTop: 2,
    paddingHorizontal: 4,
  },

  vazioText: {
    textAlign: 'center',
    color: '#888',
    fontSize: 14,
    marginTop: 40,
  },

  labelBox: {
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 42,
  },

  label: {
    fontSize: 16,
    color: '#111',
  },

  labelLine: {
    width: 210,
    height: 2,
    backgroundColor: YELLOW_GOLD,
    marginTop: 2,
  },

  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 12,
  },

  pill: {
    flex: 1,
    maxWidth: 155,
    height: 28,
    backgroundColor: YELLOW_LIGHT,
    borderWidth: 1.5,
    borderColor: YELLOW_GOLD,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },

  pillText: {
    fontSize: 12,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: '#111',
    textAlign: 'center',
  },

  playerBox: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
  },
  video: {
    width: '100%',
    height: 300,
  },
  fechar: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
  },
});
