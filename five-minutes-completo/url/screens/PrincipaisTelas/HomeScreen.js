import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import styles from '../../../Styles/AllStyles';
import CalendarState from '../../../components/CalendarComponent';
import api from '../../../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function HomeScreen({ navigation }) {
  const [nomeUsuario, setNomeUsuario] = useState('Usuário');
  const [duvida, setDuvida] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    async function carregarNomeUsuario() {
      try {
        const cdUsuario = await AsyncStorage.getItem('@cd_usuario');
        if (!cdUsuario) return;

        const response = await api.get(`/tb_usuarios?cd_usuario=eq.${cdUsuario}`);

        if (response.data && response.data.length > 0) {
          setNomeUsuario(response.data[0].nm_usuario);
        }
      } catch (error) {
        console.log('Erro ao carregar nome do usuário:', error);
      }
    }

    carregarNomeUsuario();
  }, []);

  async function enviarDuvida() {
    if (enviando) return;

    if (!duvida.trim()) {
      Alert.alert('Atenção', 'Escreva sua dúvida antes de enviar.');
      return;
    }

    try {
      setEnviando(true);
      const idSalvo = await AsyncStorage.getItem('@cd_usuario');
      const idUsuario = idSalvo ? Number(idSalvo) : 1;

      await api.post('/tb_perguntas', {
        ds_pergunta: duvida.trim(),
        id_usuario: idUsuario,
        id_comunidade: 1, // Comunidade padrão 'Geral'
      });

      setDuvida('');
      Alert.alert('Sucesso', 'Sua dúvida foi enviada!');
    } catch (error) {
      console.log('Erro ao enviar dúvida:', error.response?.data || error.message);
      Alert.alert('Erro', 'Não foi possível enviar sua dúvida.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}> </View>

      <View style={stylesHome.rowHorizontal}>
        <View style={styles.imgLogo}> </View>
        <Text style={styles.title}>5Minutes.</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.subText}>Olá, {nomeUsuario}</Text>

        <View style={stylesHome.blocoMessage}>
          <Text style={styles.text}>
            É melhor você tentar algo, vê-lo não funcionar e aprender com isso,
            do que não fazer nada.
          </Text>
        </View>
        <View style={styles.rowHorizontal}>
          <Pressable onPress={() => navigation.navigate('Calendar')}>
            <CalendarState />
          </Pressable>
          <View style={stylesHome.gapArea}>
            <Text
              style={styles.subText}
              onPress={() => navigation.navigate('Video')}>
              Meus vídeos
            </Text>
            <Text
              style={styles.subText}
              onPress={() => navigation.navigate('Text')}>
              Anotações
            </Text>
            <Text
              style={styles.subText}
              onPress={() => navigation.navigate('Timer')}>
              Timer
            </Text>
            <Text
              style={styles.subText}
              onPress={() => navigation.navigate('Curiosidad')}>
              Curiosidades
            </Text>
            <Text
              style={styles.subText}
              onPress={() => navigation.navigate('Music')}>
              Músicas
            </Text>
            <View style={styles.hr}> </View>
          </View>
        </View>

        <Text style={styles.subText}>Tem uma dúvida? Escreva aqui.</Text>
        <TextInput
          style={stylesHome.inputText}
          value={duvida}
          onChangeText={setDuvida}
          placeholder="Digite sua dúvida..."
          placeholderTextColor="#777"
          multiline
          textAlignVertical="top"
        />
        <TouchableOpacity
          style={[styles.button, enviando && { opacity: 0.6 }]}
          onPress={enviarDuvida}
          disabled={enviando}>
          <Text style={styles.text}>{enviando ? 'ENVIANDO...' : 'ENVIAR'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const stylesHome = StyleSheet.create({
  rowHorizontal: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    margin: 10,
    gap: 10,
  },
  blocoMessage: {
    backgroundColor: '#F7CF3757',
    justifyContent: 'center',
    alignItems: 'center',
    width: '90%',
    height: 80,
    borderWidth: 2,
    borderStyle: 'solid',
    borderRadius: 10,
    padding: 10,
  },
  gapArea: {
    gap: 10,
    marginTop: 20,
  },
  inputText: {
    backgroundColor: '#E8E8E8',
    width: '90%',
    height: 100,
    borderWidth: 2,
    borderStyle: 'solid',
    borderRadius: 10,
    padding: 10,
  },
});