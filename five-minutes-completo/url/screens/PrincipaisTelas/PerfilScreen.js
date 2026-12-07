import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import { Ionicons } from '@expo/vector-icons';
import styles from '../../../Styles/AllStyles';
import api from '../../../services/api';

export default function PerfilScreen() {
  const [nome, setNome] = useState('Nome da conta');
  const [editandoNome, setEditandoNome] = useState(false);
  const [email, setEmail] = useState('');
  const [estuda, setEstuda] = useState('');
  const [fotoPerfil, setFotoPerfil] = useState(null);
  const [dadosCarregados, setDadosCarregados] = useState(false);
  const [cdUsuario, setCdUsuario] = useState(null);

  useEffect(() => {
    const carregarPerfil = async () => {
      try {
        // 1. Pega o ID numérico do usuário logado salvo no AsyncStorage
        const idSalvo = await AsyncStorage.getItem('@cd_usuario');
        const idAtivo = idSalvo || '1';
        setCdUsuario(idAtivo);

        // 2. Busca os dados do usuário na tabela tb_usuarios via Axios
        const response = await api.get(`/tb_usuarios?cd_usuario=eq.${idAtivo}`);

        if (response.data && response.data.length > 0) {
          const perfilData = response.data[0];
          setNome(perfilData.nm_usuario || 'Nome da conta');
          setEmail(perfilData.ds_email_usuario || '');
          setEstuda(perfilData.ds_materia_usuario || '');
          if (perfilData.ds_foto_perfil_usuario) {
            setFotoPerfil(perfilData.ds_foto_perfil_usuario);
          }
        }


        // 4. Carrega a foto de perfil local se existir
        if (Platform.OS === 'web') {
          const fotoSalva = localStorage.getItem(`fotoPerfil_${idAtivo}`);
          if (fotoSalva) setFotoPerfil(fotoSalva);
        } else {
          const fotoSalva = await AsyncStorage.getItem(`fotoPerfil_${idAtivo}`);
          if (fotoSalva) {
            const arquivoExiste = await FileSystem.getInfoAsync(fotoSalva);
            if (arquivoExiste.exists) {
              setFotoPerfil(fotoSalva);
            } else {
              await AsyncStorage.removeItem(`fotoPerfil_${idAtivo}`);
            }
          }
        }
      } catch (erro) {
        console.log('Erro ao carregar dados do perfil:', erro.response?.data || erro.message);
      } finally {
        setDadosCarregados(true);
      }
    };

    carregarPerfil();
  }, []);



  // Atualiza o nome direto no banco via Axios
  const atualizarNomeNoBanco = async (novoNome) => {
    if (!cdUsuario || !novoNome.trim()) return;
    try {
      await api.patch(`/tb_usuarios?cd_usuario=eq.${cdUsuario}`, {
        nm_usuario: novoNome.trim(),
      });
    } catch (erro) {
      console.log('Erro ao atualizar nome:', erro.response?.data || erro.message);
    }
  };

  // Atualiza o campo "O que você estuda" direto no banco via Axios
  const atualizarEstudoNoBanco = async (novoEstudo) => {
    if (!cdUsuario) return;
    try {
      await api.patch(`/tb_usuarios?cd_usuario=eq.${cdUsuario}`, {
        ds_materia_usuario: novoEstudo,
      });
    } catch (erro) {
      console.log('Erro ao atualizar matéria:', erro.response?.data || erro.message);
    }
  };

  // Seleciona e salva a foto de perfil
  const selecionarFoto = async () => {
    try {
      const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissao.granted) {
        Alert.alert(
          'Permissão necessária',
          'Precisamos acessar sua galeria para escolher uma foto.'
        );
        return;
      }

      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
        base64: Platform.OS === 'web',
      });

      if (resultado.canceled) return;

      const uriOriginal = resultado.assets[0].uri;
      const chaveFoto = `fotoPerfil_${cdUsuario}`;

      if (Platform.OS === 'web') {
        const imagemBase64 = resultado.assets[0].base64;
        if (!imagemBase64) {
          Alert.alert('Erro', 'Não foi possível carregar essa imagem.');
          return;
        }
        const tipoImagem = resultado.assets[0].mimeType || 'image/jpeg';
        const fotoSalva = `data:${tipoImagem};base64,${imagemBase64}`;

        setFotoPerfil(fotoSalva);
        localStorage.setItem(chaveFoto, fotoSalva);
        Alert.alert('Sucesso', 'Foto de perfil atualizada!');
        return;
      }

      if (!FileSystem.documentDirectory) {
        throw new Error('Pasta de armazenamento do aplicativo indisponível.');
      }

      const extensao = uriOriginal.split('.').pop().split('?')[0] || 'jpg';
      const destino =
        FileSystem.documentDirectory +
        'foto-perfil-' +
        Date.now() +
        '.' +
        extensao;

      await FileSystem.copyAsync({
        from: uriOriginal,
        to: destino,
      });

      await AsyncStorage.setItem(chaveFoto, destino);
      setFotoPerfil(destino);

      // Atualiza o caminho da foto na tabela tb_usuarios
      await api.patch(`/tb_usuarios?cd_usuario=eq.${cdUsuario}`, {
        ds_foto_perfil_usuario: destino,
      });

      Alert.alert('Sucesso', 'Foto de perfil atualizada!');
    } catch (erro) {
      console.log('ERRO AO SELECIONAR FOTO:', erro);
      Alert.alert('Erro ao salvar foto', String(erro.message || erro));
    }
  };

  return (
    <View style={stylesPerfil.container}>
      <View style={styles.header}> </View>

      <View style={stylesPerfil.row}>
        <TouchableOpacity
          style={stylesPerfil.foto}
          onPress={selecionarFoto}
          activeOpacity={0.8}>
          {fotoPerfil ? (
            <Image source={{ uri: fotoPerfil }} style={stylesPerfil.imagemFoto} />
          ) : (
            <Ionicons name="person" size={50} color="#555" />
          )}
        </TouchableOpacity>

        {editandoNome ? (
          <View style={styles.title}>
            <TextInput
              style={stylesPerfil.inputNome}
              value={nome}
              onChangeText={setNome}
              onSubmitEditing={() => {
                setEditandoNome(false);
                atualizarNomeNoBanco(nome);
              }}
              onBlur={() => {
                setEditandoNome(false);
                atualizarNomeNoBanco(nome);
              }}
              autoFocus
            />
          </View>
        ) : (
          <TouchableOpacity
            style={stylesPerfil.nomeRow}
            onPress={() => setEditandoNome(true)}
            activeOpacity={0.7}>
            <Text style={styles.subText}>{nome}</Text>
            <Ionicons name="pencil" size={16} color="#555" style={{ marginLeft: 6 }} />
          </TouchableOpacity>
        )}
      </View>

      <View style={stylesPerfil.space}>
        <Text style={styles.subText}>Meus dados:</Text>

        <View>
          <Text style={stylesPerfil.label}>Email:</Text>
          <TextInput
            style={stylesPerfil.input}
            placeholder="Example: abc1@gmail.com"
            placeholderTextColor="#A99B72"
            keyboardType="email-address"
            value={email}
            editable={false}
          />
        </View>

        <View>
          <Text style={stylesPerfil.label}>Senha:</Text>
          <TextInput
            style={stylesPerfil.input}
            placeholder="**********"
            placeholderTextColor="#A99B72"
            secureTextEntry
            value="******"
            editable={false}
          />
          <TouchableOpacity style={stylesPerfil.mudarSenha}>
            <Text style={styles.text}>Mudar senha?</Text>
          </TouchableOpacity>
        </View>

        <View style={stylesPerfil.estudaContainer}>
          <Text style={styles.subText}>O que você estuda:</Text>
          <TextInput
            style={stylesPerfil.estudaInput}
            value={estuda}
            onChangeText={setEstuda}
            onEndEditing={() => atualizarEstudoNoBanco(estuda)}
            editable={true}
            placeholder="Curso ou algo que goste"
            placeholderTextColor="#A99B72"
            multiline
            textAlign="center"
          />
        </View>
      </View>
    </View>
  );
}

const stylesPerfil = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    flexDirection: 'column',
    gap: 20,
  },
  row: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  nomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  space: {
    paddingHorizontal: 20,
    gap: 10,
  },
  foto: {
    width: 100,
    height: 100,
    borderRadius: 60,
    backgroundColor: '#FFF0BD',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  imagemFoto: {
    width: '100%',
    height: '100%',
  },
  inputNome: {
    fontSize: 17,
    color: '#111111',
    borderBottomWidth: 1,
    borderColor: '#F5B800',
    minWidth: 120,
    padding: 2,
    textAlign: 'center',
  },
  label: {
    fontSize: 19,
    color: '#111111',
    marginBottom: 7,
  },
  input: {
    width: '100%',
    height: 42,
    backgroundColor: '#FFF0BD',
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 15,
    color: '#000000',
  },
  mudarSenha: {
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  estudaContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  estudaInput: {
    backgroundColor: '#FFF0BD',
    width: '75%',
    minHeight: 55,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 15,
    color: '#000000',
    fontFamily: 'serif',
    borderRadius: 5,
  },
});