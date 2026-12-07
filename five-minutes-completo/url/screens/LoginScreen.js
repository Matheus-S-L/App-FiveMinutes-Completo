
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

function Botao({ titulo, onPress, estilo, textoEstilo, disabled }) {
  return (
    <TouchableOpacity
      style={[styles.botao, estilo, disabled && { opacity: 0.6 }]}
      onPress={onPress}
      activeOpacity={0.75}
      disabled={disabled}>
      <Text style={[styles.textoBotao, textoEstilo]}>{titulo}</Text>
    </TouchableOpacity>
  );
}

function Campo({
  titulo,
  placeholder,
  valor,
  alterar,
  senhaCampo = false,
  teclado = 'default',
  mostrarSenha = false,
  setMostrarSenha,
}) {
  return (
    <View style={styles.grupoCampo}>
      <Text style={styles.rotulo}>{titulo}</Text>
      <View style={styles.caixaCampo}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="#A49A7B"
          value={valor}
          onChangeText={alterar}
          secureTextEntry={senhaCampo && !mostrarSenha}
          keyboardType={teclado}
          autoCapitalize="none"
        />

        {senhaCampo && (
          <TouchableOpacity
            onPress={() => setMostrarSenha(!mostrarSenha)}
            style={styles.olho}>
            <Ionicons
              name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'}
              size={19}
              color="#555"
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function Cabecalho({ titulo, voltar }) {
  return (
    <View style={styles.cabecalho}>
      <TouchableOpacity onPress={voltar} style={styles.voltar}>
        <Ionicons name="arrow-back" size={23} color="#111" />
      </TouchableOpacity>

      <Text style={styles.tituloCabecalho}>{titulo}</Text>
    </View>
  );
}

function Avatar() {
  return (
    <View style={styles.avatar}>
      <Ionicons name="person" size={78} color="#000" />
    </View>
  );
}

export default function LoginScreen({ navigation }) {
  const [tela, setTela] = useState('login');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [objetivo, setObjetivo] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);

  function voltar() {
    if (tela === 'cadastro') setTela('login');
    else if (tela === 'entrar') setTela('login');
    else if (tela === 'esqueci') setTela('entrar');
    else if (tela === 'mensagem') setTela('esqueci');
    else if (tela === 'novaSenha') setTela('login');
    else setTela('login');
  }

  function validarEmail(valor) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim());
  }

  function mostrarErro(error, titulo) {
    const dados = error.response?.data;

    const mensagem =
      dados?.message ||
      dados?.details ||
      dados?.hint ||
      (typeof dados === 'string' ? dados : null) ||
      error.message ||
      'Erro desconhecido.';

    Alert.alert(titulo, String(mensagem));
  }

  // CADASTRAR USUARIO
  async function cadastrar() {
    if (carregando) return;

    if (!nome.trim() || !email.trim() || !senha.trim() || !objetivo.trim()) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }

    if (!validarEmail(email)) {
      Alert.alert('E-mail inválido', 'Digite um endereço de e-mail válido.');
      return;
    }

    if (senha.length < 6) {
      Alert.alert(
        'Senha inválida',
        'A senha precisa ter pelo menos 6 caracteres.'
      );
      return;
    }

    try {
      setCarregando(true);

      const response = await api.post('/tb_usuarios', {
        nm_usuario: nome.trim(),
        ds_email_usuario: email.trim().toLowerCase(),
        ds_senha_usuario: senha,
        ds_materia_usuario: objetivo.trim(),
      });

      const usuarioCriado = response.data?.[0];

      if (!usuarioCriado) {
        throw new Error('O Supabase não retornou os dados do usuário.');
      }

      await AsyncStorage.setItem(
        '@cd_usuario',
        String(usuarioCriado.cd_usuario)
      );

      Alert.alert('Sucesso', 'Conta criada com sucesso!');

      if (navigation && navigation.replace) {
        navigation.replace('MainTabs');
      } else {
        setTela('finalizado');
      }

    } catch (error) {
      mostrarErro(error, 'Erro no cadastro');
    } finally {
      setCarregando(false);
    }
  }

  // FAZER LOGIN
  async function entrar() {
    if (carregando) return;

    if (!email.trim() || !senha.trim()) {
      Alert.alert('Atenção', 'Informe seu e-mail e sua senha.');
      return;
    }

    try {
      setCarregando(true);

      const emailFormatado = email.trim().toLowerCase();

      const response = await api.get('/tb_usuarios', {
        params: {
          select: 'cd_usuario,nm_usuario,ds_email_usuario,ds_senha_usuario,ds_materia_usuario',
          ds_email_usuario: `eq.${emailFormatado}`,
          ds_senha_usuario: `eq.${senha}`,
        },
      });

      if (response.data && response.data.length > 0) {
        const usuario = response.data[0];

        await AsyncStorage.setItem(
          '@cd_usuario',
          String(usuario.cd_usuario)
        );

        Alert.alert('Sucesso', 'Login realizado com sucesso!');

        if (navigation && navigation.replace) {
          navigation.replace('MainTabs');
        } else {
          setTela('finalizado');
        }

      } else {
        Alert.alert(
          'Erro ao entrar',
          'E-mail ou senha incorretos.'
        );
      }

    } catch (error) {
      mostrarErro(error, 'Erro ao entrar');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF0BD" />

      <View style={styles.faixaSuperior} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

        <ScrollView
          contentContainerStyle={styles.conteudo}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>

          {/* TELA DE LOGIN PRINCIPAL */}

          {tela === 'login' && (
            <View style={styles.loginPrincipal}>
              <Avatar />

              <Text style={styles.tituloPrincipal}>5Minutes</Text>

              <View style={styles.areaPrincipal}>
                <Botao
                  titulo="Criar conta"
                  onPress={() => setTela('cadastro')}
                  estilo={styles.botaoPrincipal}
                  textoEstilo={styles.textoEsquerda}
                />

                <Text style={styles.ou}>ou</Text>

                <Botao
                  titulo="Entrar na conta"
                  onPress={() => setTela('entrar')}
                  estilo={styles.botaoPrincipal}
                  textoEstilo={styles.textoEsquerda}
                />
              </View>
            </View>
          )}

          {/* CADASTRO */}

          {tela === 'cadastro' && (
            <View style={styles.telaFormulario}>
              <Cabecalho titulo="Criar conta" voltar={voltar} />

              <Avatar />

              <Text style={styles.subtitulo}>Crie sua conta:</Text>

              <View style={styles.formulario}>
                <Campo
                  titulo="Digite seu nome:"
                  placeholder="Seu nome"
                  valor={nome}
                  alterar={setNome}
                />

                <Campo
                  titulo="Digite seu email:"
                  placeholder="Ex: abc@gmail.com"
                  valor={email}
                  alterar={setEmail}
                  teclado="email-address"
                />

                <Campo
                  titulo="Digite uma senha:"
                  placeholder="Ex 123Abc"
                  valor={senha}
                  alterar={setSenha}
                  senhaCampo
                  mostrarSenha={mostrarSenha}
                  setMostrarSenha={setMostrarSenha}
                />

                <Campo
                  titulo="Digite o que irá estudar:"
                  placeholder="Ex: Programação"
                  valor={objetivo}
                  alterar={setObjetivo}
                />

                <Botao
                  titulo={carregando ? 'Aguarde...' : 'Finalizar cadastro'}
                  onPress={cadastrar}
                  disabled={carregando}
                  estilo={styles.botaoCentral}
                />
              </View>
            </View>
          )}

          {/* ENTRAR NA CONTA */}

          {tela === 'entrar' && (
            <View style={styles.telaFormulario}>
              <Cabecalho titulo="Entrar na conta" voltar={voltar} />

              <Avatar />

              <Text style={styles.subtitulo}>Entre na sua conta:</Text>

              <View style={styles.formulario}>
                <Campo
                  titulo="Digite seu email:"
                  placeholder="Ex: abc@gmail.com"
                  valor={email}
                  alterar={setEmail}
                  teclado="email-address"
                />

                <Campo
                  titulo="Digite sua senha:"
                  placeholder="Ex 123Abc"
                  valor={senha}
                  alterar={setSenha}
                  senhaCampo
                  mostrarSenha={mostrarSenha}
                  setMostrarSenha={setMostrarSenha}
                />

                <Botao
                  titulo={carregando ? 'Aguarde...' : 'Entrar'}
                  onPress={entrar}
                  disabled={carregando}
                  estilo={styles.botaoCentral}
                />
              </View>
            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.faixaInferior} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF'
  },

  faixaSuperior: {
    height: 60,
    backgroundColor: '#FFF0BD'
  },

  faixaInferior: {
    height: 60,
    backgroundColor: '#FFF0BD'
  },

  conteudo: {
    flexGrow: 1,
    paddingHorizontal: 35,
    justifyContent: 'center',
    paddingVertical: 25,
  },

  loginPrincipal: {
    alignItems: 'center',
    width: '100%'
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 60,
    backgroundColor: '#FFF0BD',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },

  tituloPrincipal: {
    fontFamily: 'serif',
    fontSize: 22,
    color: '#111111',
    marginBottom: 26,
  },

  areaPrincipal: {
    width: '100%',
    gap: 9
  },

  botao: {
    backgroundColor: '#FFF0BD',
    borderWidth: 1,
    borderColor: '#D1C49A',
    borderRadius: 5,
    minHeight: 42,
    paddingHorizontal: 10,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },

  botaoPrincipal: {
    width: '100%',
    alignItems: 'flex-start',
    paddingLeft: 10,
    borderWidth: 0,
    minHeight: 42,
  },

  textoBotao: {
    color: '#111111',
    fontSize: 15,
    fontFamily: 'serif'
  },

  textoEsquerda: {
    textAlign: 'left'
  },

  ou: {
    textAlign: 'center',
    fontSize: 15,
    color: '#111111'
  },

  cabecalho: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },

  voltar: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tituloCabecalho: {
    flex: 1,
    fontSize: 17,
    color: '#111111',
    textAlign: 'center',
    marginRight: 38,
  },

  telaFormulario: {
    width: '100%',
    alignItems: 'center'
  },

  subtitulo: {
    fontSize: 17,
    color: '#111111',
    marginTop: 4,
    marginBottom: 25
  },

  formulario: {
    width: '100%',
    gap: 17
  },

  grupoCampo: {
    width: '100%'
  },

  rotulo: {
    color: '#111111',
    fontSize: 19,
    marginBottom: 7
  },

  caixaCampo: {
    backgroundColor: '#FFF0BD',
    height: 42,
    borderRadius: 5,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },

  input: {
    flex: 1,
    fontSize: 15,
    color: '#111111',
    paddingVertical: 6
  },

  olho: {
    padding: 4
  },

  botaoCentral: {
    width: '65%',
    alignSelf: 'center',
    marginTop: 15,
    minHeight: 42,
    paddingVertical: 9,
  },
});
