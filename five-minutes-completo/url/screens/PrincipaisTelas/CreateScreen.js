import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StatusBar,
} from 'react-native';
import styles from '../../../Styles/AllStyles';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../../services/api';

const YELLOW_LIGHT = '#FCEEB5';
const YELLOW_GOLD = '#F6D03E';
const TILE_GRAY = '#E8E8E8';
const TILE_W = 128;
const TILE_H = 88;
const LINE_HEIGHT = 24;
const MAX_VIDEOS = 5;
const STORAGE_KEY = '@anotacoes';

const Header = () => (
  <View style={styles.header} />
);

const Area = ({ subtitulo }) => (
  <View style={stylesCreate.areaContainer}>
    <View style={stylesCreate.avatar}>
      <MaterialCommunityIcons name="timer-sand" size={30} color="#8E8E8E" />
    </View>
    {subtitulo ? (
      <Text style={stylesCreate.headerTextSub}>{subtitulo}</Text>
    ) : (
      <Text style={stylesCreate.headerTextBrand}>5minutes</Text>
    )}
  </View>
);

const Pill = ({ label, onPress }) => (
  <TouchableOpacity style={stylesCreate.pill} onPress={onPress}>
    <Text style={stylesCreate.pillText}>{label}</Text>
  </TouchableOpacity>
);

const Placeholder = ({ w, h }) => (
  <View style={{ width: w, height: h, backgroundColor: TILE_GRAY }} />
);

const TileVideo = ({ video, onRemover }) => (
  <View style={stylesCreate.tile}>
    <View style={stylesCreate.tileVideo}>
      <Feather name="play-circle" size={28} color="#fff" />
      <Text style={stylesCreate.tileTitulo} numberOfLines={1}>
        {video.titulo}
      </Text>
    </View>
    <TouchableOpacity style={stylesCreate.remover} onPress={onRemover}>
      <Feather name="x" size={14} color="#fff" />
    </TouchableOpacity>
  </View>
);

function Anotacao({ texto, setTexto, onSalvar }) {
  return (
    <View style={stylesCreate.screenContent}>
      <View style={stylesCreate.backRow}>
        <TouchableOpacity onPress={onSalvar}>
          <Feather name="arrow-left" size={32} color="#000" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={stylesCreate.linesScroll}
        contentContainerStyle={stylesCreate.linesArea}
        keyboardShouldPersistTaps="handled">
        {Array.from({ length: 15 }).map((_, i) => (
          <View key={i} style={stylesCreate.line} />
        ))}
        <TextInput
          style={stylesCreate.input}
          value={texto}
          onChangeText={setTexto}
          multiline
          autoFocus
          placeholder="Coloque sua Anotação"
          placeholderTextColor="#999"
          textAlignVertical="top"
        />
      </ScrollView>

      <View style={stylesCreate.footerButtons}>
        <Pill label="Salvar" onPress={onSalvar} />
      </View>
    </View>
  );
}

export default function CreateScreen({ navigation }) {
  const [videos, setVideos] = useState([]);
  const [notas, setNotas] = useState([]);
  const [atualId, setAtualId] = useState(null);
  const [texto, setTexto] = useState('');
  const [carregado, setCarregado] = useState(false);
  const [mostrarTodasNotas, setMostrarTodasNotas] = useState(false);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const salvo = await AsyncStorage.getItem(STORAGE_KEY);
        if (salvo) setNotas(JSON.parse(salvo));
      } catch (e) {
        Alert.alert('Erro', 'Não foi possível salvar!' || e.message);
      }
      setCarregado(true);
    })();
  }, []);

  useEffect(() => {
    if (carregado) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notas)).catch(() => {});
    }
  }, [notas, carregado]);

  const abrirNota = (id) => {
    const nota = notas.find((n) => n.id === id);
    setAtualId(id);
    setTexto(nota ? nota.texto : '');
  };

  const novaNota = () => {
    const id = Date.now().toString();
    setNotas((atual) => [{ id, texto: '' }, ...atual]);
    setAtualId(id);
    setTexto('');
  };

  const salvarNota = () => {
    setNotas((atual) =>
      texto.trim() === ''
        ? atual.filter((n) => n.id !== atualId)
        : atual.map((n) => (n.id === atualId ? { ...n, texto } : n))
    );
    setAtualId(null);
  };

  const apagarNota = (id) => {
    Alert.alert('Apagar anotação', 'Você quer apagar ?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Apagar',
        style: 'destructive',
        onPress: () => setNotas((atual) => atual.filter((n) => n.id !== id)),
      },
    ]);
  };

  const vazios = Math.max(0, 3 - videos.length);

  const adicionar = (uri) => {
    setVideos((atual) => [
      ...atual,
      { id: 'v' + Date.now(), titulo: `Vídeo ${atual.length + 1}`, uri },
    ]);
  };

  const remover = (id) => {
    setVideos((atual) => atual.filter((v) => v.id !== id));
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
      Alert.alert('Erro', 'Não foi possível abrir a sua galeria');
    }
  };

  const gravar = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Câmera', 'Permita o acesso para a câmera abrir.');
        return;
      }
      const r = await ImagePicker.launchCameraAsync({
        mediaTypes: ['videos'],
        videoMaxDuration: 600,
        quality: 1,
      });
      if (r.canceled) return;

      let uri = r.assets[0].uri;
      try {
        const p = await MediaLibrary.requestPermissionsAsync(true);
        if (p.granted) {
          const asset = await MediaLibrary.createAssetAsync(uri);
          const info = await MediaLibrary.getAssetInfoAsync(asset);
          uri = info.localUri || asset.uri;
        }
      } catch (e) {}

      adicionar(uri);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível gravar o vídeo.');
    }
  };

  const escolherOrigem = () => {
    if (videos.length >= MAX_VIDEOS) {
      Alert.alert('Limite', `Você pode anexar até ${MAX_VIDEOS} vídeos.`);
      return;
    }
    Alert.alert('Adicionar vídeo', 'De onde você quer pegar o vídeo?', [
      { text: 'Da galeria', onPress: daGaleria },
      { text: 'Gravar vídeo', onPress: gravar },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  const publicar = async () => {
    if (videos.length === 0 && notas.length === 0) {
      Alert.alert('Nada para publicar', 'Adicione um vídeo ou uma anotação.');
      return;
    }

    try {
      setEnviando(true);
      const idUsuarioPadrao = 1; 
      const idComunidadeGeral = 1; 

      const textoPrincipal = notas.length > 0 && notas[0].texto ? notas[0].texto : 'Publicação sem texto';
      const videoUri = videos.length > 0 ? videos[0].uri : null;

      await api.post('/tb_publicacoes', {
        nm_titulo: videos.length > 0 ? videos[0].titulo : 'Anotação do Usuário',
        ds_conteudo_texto: textoPrincipal,
        ds_video_publicacao: videoUri,
        id_usuario: idUsuarioPadrao,
        id_comunidade: idComunidadeGeral,
      });

      setVideos();
      Alert.alert('Publicado', 'Sua publicação foi salva no banco com sucesso!');
    } catch (e) {
      console.log('Erro ao publicar no banco:', e.response?.data || e.message);
      Alert.alert('Erro', 'Não foi possível salvar no banco de dados.');
    } finally {
      setEnviando(false);
    }
  };

  const notasVisiveis = mostrarTodasNotas ? notas : notas.slice(0, 5);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        
        <Header />
        <Area subtitulo={atualId !== null ? 'Selecionados: 0' : null} />

        {atualId !== null ? (
          <Anotacao texto={texto} setTexto={setTexto} onSalvar={salvarNota} />
        ) : (
          <>
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={stylesCreate.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled">
              <Text style={stylesCreate.titulo}>Meu espaço</Text>

              <View style={stylesCreate.secaoHeader}>
                <Text style={stylesCreate.secao}>Videos:</Text>
                <TouchableOpacity onPress={escolherOrigem}>
                  <Text style={stylesCreate.maisTopo}>MAIS</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={stylesCreate.linhaVideos}>
                {videos.map((v) => (
                  <TileVideo key={v.id} video={v} onRemover={() => remover(v.id)} />
                ))}

                {Array.from({ length: vazios }).map((_, i) => (
                  <TouchableOpacity
                    key={'vazio' + i}
                    style={stylesCreate.tile}
                    onPress={escolherOrigem}>
                    <Placeholder w={TILE_W} h={TILE_H} />
                  </TouchableOpacity>
                ))}

                {videos.length >= 3 && videos.length < MAX_VIDEOS && (
                  <TouchableOpacity
                    style={[stylesCreate.tile, stylesCreate.tileMais]}
                    onPress={escolherOrigem}>
                    <Feather name="plus" size={30} color="#555" />
                  </TouchableOpacity>
                )}
              </ScrollView>

              <View style={[stylesCreate.secaoHeader, { marginTop: 28, marginBottom: 10 }]}>
                <Text style={stylesCreate.secao}>Anotações</Text>
                <TouchableOpacity style={stylesCreate.btnNovaNota} onPress={novaNota}>
                  <Feather name="plus" size={14} color="#111" />
                  <Text style={stylesCreate.btnNovaNotaTexto}>Nova anotação</Text>
                </TouchableOpacity>
              </View>

              <View style={stylesCreate.areaNotas}>
                {notasVisiveis.map((nota) => (
                  <TouchableOpacity
                    key={nota.id}
                    style={stylesCreate.barraNota}
                    onPress={() => abrirNota(nota.id)}
                    onLongPress={() => apagarNota(nota.id)}>
                    <Text style={stylesCreate.barraNotaTexto} numberOfLines={1}>
                      {nota.texto.split('\n')[0]}
                    </Text>
                  </TouchableOpacity>
                ))}

                {notas.length === 0 && (
                  <Text style={stylesCreate.vazio}>
                    Nenhuma anotação ainda salva
                  </Text>
                )}
              </View>

              {notas.length > 5 && (
                <TouchableOpacity
                  style={stylesCreate.labelBox}
                  onPress={() => setMostrarTodasNotas(!mostrarTodasNotas)}>
                  <Text style={stylesCreate.label}>
                    {mostrarTodasNotas ? 'MENOS' : 'MAIS'}
                  </Text>
                  <View style={stylesCreate.labelLine} />
                </TouchableOpacity>
              )}

              <TouchableOpacity 
                style={[stylesCreate.botao, enviando && { opacity: 0.6 }]} 
                onPress={publicar}
                disabled={enviando}>
                <Text style={stylesCreate.botaoTexto}>
                  {enviando ? 'ENVIANDO...' : 'PUBLICAR'}
                </Text>
              </TouchableOpacity>

            </ScrollView>
          </>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const stylesCreate = StyleSheet.create({
  screenContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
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
  headerTextBrand: {
    marginLeft: 10,
    fontSize: 28,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: YELLOW_GOLD,
  },
  headerTextSub: {
    marginLeft: 10,
    fontSize: 16,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: '#777',
  },
  scrollContent: {
    paddingBottom: 28,
  },
  titulo: {
    fontSize: 30,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    textAlign: 'center',
    marginTop: 22,
    marginBottom: 24,
    color: '#111',
  },
  secaoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  secao: {
    fontSize: 20,
    color: '#111',
  },
  maisTopo: {
    fontSize: 13,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: '#111',
  },
  btnNovaNota: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: YELLOW_LIGHT,
    borderWidth: 1,
    borderColor: YELLOW_GOLD,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 4,
  },
  btnNovaNotaTexto: {
    fontSize: 12,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: '#111',
  },
  linhaVideos: {
    paddingHorizontal: 16,
  },
  tile: {
    width: TILE_W,
    height: TILE_H,
    marginRight: 10,
  },
  tileVideo: {
    width: TILE_W,
    height: TILE_H,
    backgroundColor: '#3A3A3A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileTitulo: {
    color: '#fff',
    fontSize: 11,
    marginTop: 4,
    paddingHorizontal: 6,
  },
  tileMais: {
    backgroundColor: TILE_GRAY,
    alignItems: 'center',
    justifyContent: 'center',
  },
  remover: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#D32F2F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  areaNotas: {
    marginHorizontal: 16,
  },
  barraNota: {
    height: 28,
    backgroundColor: YELLOW_GOLD,
    borderRadius: 5,
    marginBottom: 8,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  barraNotaTexto: {
    fontSize: 13,
    color: '#111',
  },
  vazio: {
    textAlign: 'center',
    color: '#888',
    marginVertical: 14,
    fontSize: 13,
  },
  labelBox: {
    alignItems: 'center',
    marginTop: 6,
  },
  label: {
    fontSize: 13,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: '#111',
  },
  labelLine: {
    width: 155,
    height: 1,
    backgroundColor: '#808080',
    marginTop: 2,
  },
  botao: {
    alignSelf: 'center',
    width: 185,
    height: 32,
    backgroundColor: YELLOW_LIGHT,
    borderWidth: 1,
    borderColor: '#808080',
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
  },
  botaoTexto: {
    fontSize: 18,
    color: '#111',
  },
  backRow: {
    paddingHorizontal: 18,
    marginTop: 12,
    marginBottom: 16,
  },
  linesScroll: {
    flex: 1,
    marginHorizontal: 24,
  },
  linesArea: {
    height: LINE_HEIGHT * 15,
    position: 'relative',
  },
  line: {
    height: LINE_HEIGHT,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  input: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: LINE_HEIGHT * 15,
    padding: 0,
    fontSize: 15,
    lineHeight: LINE_HEIGHT,
    color: '#000',
  },
  footerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 16,
    gap: 10,
  },
  pill: {
    flex: 1,
    maxWidth: 165,
    height: 34,
    backgroundColor: YELLOW_LIGHT,
    borderWidth: 1.5,
    borderColor: YELLOW_GOLD,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  pillText: {
    fontSize: 13,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: '#111',
    textAlign: 'center',
  },
});