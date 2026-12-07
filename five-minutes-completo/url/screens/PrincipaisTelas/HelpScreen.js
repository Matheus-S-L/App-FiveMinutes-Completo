import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import styles from '../../../Styles/AllStyles';

const SUGESTOES_KEY = '@five_minutes_sugestoes';

const recomendacoes = [
  {
    id: 1,
    texto:
      'Organize seu horário de estudos e estabeleça pequenas metas para cada dia.',
  },
  {
    id: 2,
    texto:
      'Faça pequenas pausas durante os estudos para manter sua concentração.',
  },
  {
    id: 3,
    texto:
      'Revise os conteúdos estudados para melhorar sua aprendizagem.',
  },
];

export default function App() {
  const [sugestao, setSugestao] = useState('');
  const [enviando, setEnviando] = useState(false);

  // SALVAR SUGESTÃO
  const enviarSugestao = async () => {
    if (sugestao.trim() === '') {
      Alert.alert('Atenção', 'Escreva uma sugestão antes de enviar.');
      return;
    }

    if (sugestao.trim().length < 5) {
      Alert.alert(
        'Sugestão muito curta',
        'Escreva pelo menos 5 caracteres.'
      );
      return;
    }

    try {
      setEnviando(true);

      const salvas = await AsyncStorage.getItem(SUGESTOES_KEY);
      const lista = salvas ? JSON.parse(salvas) : [];

      lista.push({
        id: Date.now(),
        texto: sugestao.trim(),
        data: new Date().toISOString(),
      });

      await AsyncStorage.setItem(
        SUGESTOES_KEY,
        JSON.stringify(lista)
      );

      setSugestao('');

      Alert.alert(
        'Sugestão registrada!',
        'Obrigado por contribuir com o 5Minutes!'
      );
    } catch (erro) {
      console.log('Erro ao registrar sugestão:', erro);

      Alert.alert(
        'Erro',
        'Não foi possível registrar sua sugestão.'
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        backgroundColor="#FFF0BD"
        barStyle="dark-content"
      />

      {/* Header importado do AllStyles */}
      <View style={styles.header} />

      <ScrollView
        style={stylesHelp.scrollPrincipal}
        contentContainerStyle={stylesHelp.conteudoPrincipal}
        showsVerticalScrollIndicator={false}
      >
        {/* CABEÇALHO */}
        <View style={stylesHelp.cabecalho}>
          <Text style={stylesHelp.titulo}>
            Precisa de ajuda?
          </Text>
        </View>

        {/* VÍDEOS RECOMENDADOS */}
        <View style={stylesHelp.areaVideos}>
          <Text style={stylesHelp.tituloSecao}>
            Vídeos mais recomendados:
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={stylesHelp.listaVideos}
          >
            {[1, 2, 3].map((item) => (
              <View
                key={item}
                style={stylesHelp.cardVideo}
              >
                <View style={stylesHelp.imagemVideo}>
                  <Ionicons
                    name="play-circle"
                    size={52}
                    color="#FFFFFF"
                  />
                </View>

                <Text style={stylesHelp.textoVideo}>
                  Vídeo recomendado {item}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* RECOMENDAÇÕES DOS USUÁRIOS */}
        <View style={stylesHelp.areaRecomendacoes}>
          <Text style={stylesHelp.tituloSecao}>
            Outros usuários recomendam:
          </Text>

          <View style={stylesHelp.listaRecomendacoes}>
            {recomendacoes.map((item) => (
              <View
                key={item.id}
                style={stylesHelp.cardRecomendacao}
              >
                <Text style={stylesHelp.textoRecomendacao}>
                  {item.texto}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* CAMPO DE SUGESTÃO */}
        <View style={stylesHelp.areaSugestao}>
          <Text style={stylesHelp.tituloSugestao}>
            Tem algo para sugerir?
          </Text>

          <TextInput
            style={stylesHelp.inputSugestao}
            value={sugestao}
            onChangeText={setSugestao}
            placeholder="Escreva aqui..."
            placeholderTextColor="#8A7B55"
            multiline
            maxLength={300}
            textAlignVertical="top"
          />

          <Text style={stylesHelp.contadorCaracteres}>
            {sugestao.length}/300
          </Text>

          <TouchableOpacity
            style={stylesHelp.botaoEnviar}
            onPress={enviarSugestao}
            disabled={enviando}
          >
            <Text style={stylesHelp.textoBotaoEnviar}>
              {enviando ? 'Enviando...' : 'Enviar'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={stylesHelp.faixaInferior} />
    </SafeAreaView>
  );
}

const stylesHelp = StyleSheet.create({
  faixaInferior: {
    height: 10,
    backgroundColor: '#FFF0BD',
  },

  scrollPrincipal: {
    flex: 1,
  },

  conteudoPrincipal: {
    flexGrow: 1,
    paddingTop: 12,
    // Aumentado o padding inferior para dar espaço acima da navbar flutuante (height: 100)
    paddingBottom: 130,
  },

  // CABEÇALHO
  cabecalho: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
  },

  titulo: {
    fontSize: 23,
    color: '#111111',
    fontFamily: 'serif',
    fontWeight: '500',
  },

  // VÍDEOS
  areaVideos: {
    marginTop: 8,
    paddingLeft: 12,
  },

  tituloSecao: {
    fontSize: 17,
    color: '#111111',
    fontFamily: 'serif',
    marginBottom: 8,
  },

  listaVideos: {
    paddingRight: 12,
    gap: 12,
  },

  cardVideo: {
    width: 164,
  },

  imagemVideo: {
    width: '100%',
    height: 145,
    backgroundColor: '#D9D9D9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  textoVideo: {
    fontSize: 16,
    color: '#333333',
    marginTop: 5,
    fontFamily: 'serif',
  },

  // RECOMENDAÇÕES
  areaRecomendacoes: {
    flexGrow: 1,
    marginTop: 35,
    paddingHorizontal: 12,
    paddingBottom: 12,
  },

  listaRecomendacoes: {
    gap: 22,
  },

  cardRecomendacao: {
    backgroundColor: '#FFD83F',
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 15,
    minHeight: 68,
    justifyContent: 'center',
  },

  textoRecomendacao: {
    fontSize: 17,
    color: '#111111',
    fontFamily: 'serif',
    lineHeight: 24,
  },

  // SUGESTÕES
  areaSugestao: {
    // Removido o marginTop: 'auto' que espremia o layout, substituído por espaçamento fixo
    marginTop: 40,
    marginHorizontal: 35,
    alignItems: 'center',
    paddingTop: 12,
  },

  tituloSugestao: {
    width: '100%',
    textAlign: 'center',
    backgroundColor: '#FFF0BD',
    borderWidth: 2,
    borderColor: '#111111',
    borderRadius: 8,
    paddingVertical: 9,
    fontSize: 16,
    color: '#111111',
    fontFamily: 'serif',
  },

  inputSugestao: {
    width: '100%',
    minHeight: 65,
    maxHeight: 100,
    backgroundColor: '#FFF0BD',
    borderWidth: 1,
    borderColor: '#D1B85F',
    borderRadius: 4,
    padding: 9,
    fontSize: 15,
    color: '#111111',
    fontFamily: 'serif',
    marginTop: 10,
  },

  contadorCaracteres: {
    alignSelf: 'flex-end',
    color: '#777777',
    fontSize: 11,
    marginTop: 3,
  },

  botaoEnviar: {
    width: '65%',
    backgroundColor: '#FFF0BD',
    borderWidth: 1,
    borderColor: '#777777',
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    marginTop: 10,
    marginBottom: 20,
  },

  textoBotaoEnviar: {
    fontSize: 15,
    color: '#333333',
    fontFamily: 'serif',
  },
});