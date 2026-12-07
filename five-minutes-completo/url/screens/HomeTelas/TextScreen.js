import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Platform,
  Alert,
  ScrollView,
  Keyboard,
} from 'react-native';
import styles from '../../../Styles/AllStyles';
import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@anotacoes';
const YELLOW_LIGHT = '#FCEEB5';
const YELLOW_GOLD = '#F6D03E';
const LINE_HEIGHT = 24;

// AREA (Foto e texto lado a lado, separados do header)
const Area = ({ subtitulo }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginTop: 12 }}>
    <View style={stylesText.avatar} />
    {subtitulo ? (
      <Text style={stylesText.headerTextSub}>{subtitulo}</Text>
    ) : (
      <Text style={stylesText.headerTextBrand}>5minutes</Text>
    )}
  </View>
);

const Pill = ({ label, onPress }) => (
  <TouchableOpacity style={stylesText.pill} onPress={onPress}>
    <Text style={stylesText.pillText}>{label}</Text>
  </TouchableOpacity>
);

// FUNÇÃO DA LISTA DE ANOTAÇÕES 
function ListaAnotacoes({ notas, onAbrir, onNova, onApagarTodas, onApagar, navigation }) {
  return (
    <View style={stylesText.screenContent}>
      <View style={stylesText.titleRow}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={32} color="#000" />
        </TouchableOpacity>
        <Text style={stylesText.title}>Minhas Anotações</Text>
      </View>

      <ScrollView style={stylesText.listArea} showsVerticalScrollIndicator={false}>
        {notas.slice(0, 10).map((nota) => (
          <TouchableOpacity
            key={nota.id}
            style={stylesText.bar}
            onPress={() => onAbrir(nota.id)}
            onLongPress={() => onApagar(nota.id)}>
            <Text style={stylesText.barText} numberOfLines={1}>
              {nota.texto.split('\n')[0]}
            </Text>
          </TouchableOpacity>
        ))}

        {notas.length === 0 && (
          <Text style={stylesText.vazio}>Nenhuma anotação foi salva</Text>
        )}
      </ScrollView>

      <View style={stylesText.footerButtons}>
        <Pill label="Fazer Anotação" onPress={onNova} />
        <Pill label="Apagar Anotação" onPress={onApagarTodas} />
      </View>
    </View>
  );
}

// FUNÇÃO DA ANOTAÇÃO
function Anotacao({ texto, setTexto, onSalvar, navigation }) {
  return (
    <View style={stylesText.screenContent}>
      <View style={stylesText.backRow}>
        <TouchableOpacity onPress={() => { onSalvar(); navigation.goBack(); }}>
          <Feather name="arrow-left" size={32} color="#000" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={stylesText.linesScroll}
        contentContainerStyle={stylesText.linesArea}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {Array.from({ length: 15 }).map((_, i) => (
          <View key={i} style={stylesText.line} />
        ))}
        <TextInput
          style={stylesText.input}
          value={texto}
          onChangeText={setTexto}
          multiline
          autoFocus
          placeholder="Coloque sua Anotação"
          placeholderTextColor="#999"
          textAlignVertical="top"
        />
      </ScrollView>

      <View style={stylesText.footerButtons}>
        <Pill label="Salvar" onPress={onSalvar} />
      </View>
    </View>
  );
}

export default function TextScreen({ navigation }) {
  const [notas, setNotas] = useState([]);
  const [atualId, setAtualId] = useState(null);
  const [texto, setTexto] = useState('');
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const salvo = await AsyncStorage.getItem(STORAGE_KEY);
        if (salvo) setNotas(JSON.parse(salvo));
      } catch (e) {}
      setCarregado(true);
    })();
  }, []);

  useEffect(() => {
    if (carregado) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notas)).catch(() => {});
    }
  }, [notas, carregado]);

  const abrir = (id) => {
    const nota = notas.find((n) => n.id === id);
    setAtualId(id);
    setTexto(nota ? nota.texto : '');
  };

  const nova = () => {
    const id = Date.now().toString();
    setNotas((atual) => [{ id, texto: '' }, ...atual]);
    setAtualId(id);
    setTexto('');
  };

  const salvar = () => {
    Keyboard.dismiss(); // Fecha o teclado imediatamente e evita que o layout fique deslocado
    setNotas((atual) =>
      texto.trim() === ''
        ? atual.filter((n) => n.id !== atualId)
        : atual.map((n) => (n.id === atualId ? { ...n, texto } : n))
    );
    setAtualId(null);
  };

  const apagar = (id) => {
    Alert.alert('Apagar anotação', 'Você quer apagar ?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Apagar',
        style: 'destructive',
        onPress: () => setNotas((atual) => atual.filter((n) => n.id !== id)),
      },
    ]);
  };

  const apagarTodas = () => {
    if (notas.length === 0) return;
    Alert.alert('Excluir anotações', 'Deseja excluir todas as anotações?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => setNotas([]) },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}> </View>

      <View style={{ flex: 1 }}>
        <Area subtitulo={atualId !== null ? 'Selecionados: 0' : null} />

        {atualId === null ? (
          <ListaAnotacoes
            notas={notas}
            onAbrir={abrir}
            onNova={nova}
            onApagarTodas={apagarTodas}
            onApagar={apagar}
            navigation={navigation}
          />
        ) : (
          <Anotacao texto={texto} setTexto={setTexto} onSalvar={salvar} navigation={navigation} />
        )}
      </View>
       <View style={styles.footer}> </View>

    </SafeAreaView>
  );
}

const stylesText = StyleSheet.create({
  screenContent: {
    flex: 1,
    justifyContent: 'space-between',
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

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 16,
  },

  title: {
    fontSize: 20,
    marginLeft: 12,
    color: '#111',
  },

  listArea: {
    flex: 1,
    paddingHorizontal: 24,
  },

  bar: {
    height: 32,
    backgroundColor: YELLOW_GOLD,
    borderRadius: 6,
    marginBottom: 10,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },

  barText: {
    fontSize: 14,
    color: '#111',
  },

  vazio: {
    textAlign: 'center',
    color: '#888',
    marginTop: 30,
    fontSize: 14,
  },

  backRow: {
    paddingHorizontal: 18,
    marginTop: 12,
    marginBottom: 16,
  },

  linesScroll: {
    flexGrow: 0,
    height: LINE_HEIGHT * 15,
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
    marginBottom: 20,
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