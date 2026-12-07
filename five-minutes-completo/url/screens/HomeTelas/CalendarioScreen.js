import React, { useState, useEffect } from 'react';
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
import styles from '../../../Styles/AllStyles';
import api from '../../../services/api';

const MESES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const DIAS = ['Seg.', 'Ter.', 'Qua.', 'Qui.', 'Sex.', 'Sáb.', 'Dom.'];

const gerarChaveData = (data) => {
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(data.getDate()).padStart(2, '0')}`;
};

export default function CalendarioScreen({ navigation }) {
  const hoje = new Date();
  const chaveHoje = gerarChaveData(hoje);

  const [mes, setMes] = useState(hoje.getMonth());
  const [ano, setAno] = useState(hoje.getFullYear());
  const [dataSelecionada, setDataSelecionada] = useState(chaveHoje);

  const [dados, setDados] = useState({});
  const [frase, setFrase] = useState('');
  const [horas, setHoras] = useState('');
  const [estudo, setEstudo] = useState('');

  const [tela, setTela] = useState('calendario');
  const [carregado, setCarregado] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const userIdAuth = '8fba0f9f-9b69-4b1c-894c-2e42271e4fda'; // ID de teste fixo

  useEffect(() => {
    const carregarDadosSupabase = async () => {
      try {
        const response = await api.get(
          `/tb_calendario_estudos?auth_user_id=eq.${userIdAuth}`
        );
        const registrosBanco = response.data;

        if (registrosBanco) {
          const mapaDados = {};
          registrosBanco.forEach((item) => {
            mapaDados[item.data_estudo] = {
              frase: item.frase || '',
              minutos: item.minutos || 0,
              horas: item.minutos ? String(item.minutos / 60) : '',
              estudo: item.estudo || '',
            };
          });
          setDados(mapaDados);
        }
      } catch (erro) {
        console.log('Erro ao carregar calendário:', erro);
        Alert.alert('Atenção', 'Não foi possível carregar os dados salvos.');
      } finally {
        setCarregado(true);
      }
    };

    carregarDadosSupabase();
  }, []);

  const formatarData = (data) => {
    const [a, m, d] = data.split('-');
    return `${d}/${m}/${a}`;
  };

  const formatarTempo = (valor) => {
    const minutos = Math.max(0, Math.round(Number(valor) || 0));
    const horasInteiras = Math.floor(minutos / 60);
    const minutosRestantes = minutos % 60;
    if (horasInteiras === 0) return `${minutos} min`;
    if (minutosRestantes === 0) return `${horasInteiras}h`;
    return `${horasInteiras}h ${minutosRestantes}min`;
  };

  const abrirDia = (data) => {
    setDataSelecionada(data);
    setConfirmandoExclusao(false);
    const registro = dados[data] || {};
    setFrase(registro.frase || '');
    const minutosSalvos =
      registro.minutos !== undefined && registro.minutos !== ''
        ? Number(registro.minutos)
        : Math.round((Number(registro.horas) || 0) * 60);
    setHoras(minutosSalvos > 0 ? String(minutosSalvos) : '');
    setEstudo(registro.estudo || '');
    setTela('editar');
  };

  const salvarDia = async () => {
    const minutos = Number(horas);
    if (horas.trim() === '' && frase.trim() === '' && estudo.trim() === '') {
      Alert.alert('Atenção', 'Preencha pelo menos uma informação para salvar.');
      return;
    }

    setSalvando(true);
    const minutosFinais = horas.trim() === '' ? 0 : minutos;

    try {
      // Upsert via PostgREST (PostgreSQL onConflict)
      await api.post(
        '/tb_calendario_estudos',
        {
          auth_user_id: userIdAuth,
          data_estudo: dataSelecionada,
          frase: frase.trim(),
          minutos: minutosFinais,
          estudo: estudo.trim(),
        },
        {
          headers: { Prefer: 'resolution=merge-duplicates' },
        }
      );

      setDados({
        ...dados,
        [dataSelecionada]: {
          frase: frase.trim(),
          minutos: minutosFinais,
          horas: horas.trim() === '' ? '' : String(minutosFinais / 60),
          estudo: estudo.trim(),
        },
      });
      setTela('atualizado');
    } catch (erro) {
      console.log('Erro ao salvar planejamento:', erro);
      Alert.alert('Erro', 'Não foi possível salvar seu planejamento.');
    } finally {
      setSalvando(false);
    }
  };

  const excluirDia = async () => {
    try {
      await api.delete(
        `/tb_calendario_estudos?auth_user_id=eq.${userIdAuth}&data_estudo=eq.${dataSelecionada}`
      );
      const novosDados = { ...dados };
      delete novosDados[dataSelecionada];
      setDados(novosDados);
      setFrase('');
      setHoras('');
      setEstudo('');
      setConfirmandoExclusao(false);
      setTela('calendario');
    } catch (erro) {
      console.log('Erro ao excluir dados:', erro);
      Alert.alert('Erro', 'Não foi possível excluir as informações.');
    }
  };

  const mudarMes = (direcao) => {
    let novoMes = mes + direcao;
    let novoAno = ano;
    if (novoMes > 11) {
      novoMes = 0;
      novoAno++;
    }
    if (novoMes < 0) {
      novoMes = 11;
      novoAno--;
    }
    setMes(novoMes);
    setAno(novoAno);
  };

  const voltarParaHoje = () => {
    setMes(hoje.getMonth());
    setAno(hoje.getFullYear());
    setTela('calendario');
  };

  const estaNoMesAtual = mes === hoje.getMonth() && ano === hoje.getFullYear();

  const gerarDias = () => {
    const primeiroDia = new Date(ano, mes, 1).getDay();
    const deslocamento = (primeiroDia + 6) % 7;
    const quantidade = new Date(ano, mes + 1, 0).getDate();
    const dias = [];
    for (let i = 0; i < deslocamento; i++) dias.push(null);
    for (let dia = 1; dia <= quantidade; dia++) dias.push(dia);
    return dias;
  };

  const criarChave = (dia) =>
    `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(
      2,
      '0'
    )}`;
  const diasDoMes = gerarDias();
  const inicioSemana = new Date(
    hoje.getFullYear(),
    hoje.getMonth(),
    hoje.getDate()
  );
  inicioSemana.setDate(
    inicioSemana.getDate() - ((inicioSemana.getDay() + 6) % 7)
  );

  const obterMinutosRegistro = (registro) => {
    if (!registro) return 0;
    return Math.max(0, Math.round(Number(registro.minutos) || 0));
  };

  const progresso = DIAS.map((_, index) => {
    const data = new Date(inicioSemana);
    data.setDate(inicioSemana.getDate() + index);
    return obterMinutosRegistro(dados[gerarChaveData(data)]);
  });

  const totalSemana = progresso.reduce((total, valor) => total + valor, 0);
  const maiorProgresso = Math.max(...progresso, 0);
  const escalaGrafico = Math.max(20, Math.ceil(maiorProgresso / 20) * 20);
  const diaSalvo = dados[dataSelecionada];

  if (!carregado) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={stylesCalendario.carregando}>
          Carregando calendário...
        </Text>
      </SafeAreaView>
    );
  }

  if (tela === 'editar') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header} />
        <View style={styles.rowHorizontal}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={40} color="#000000" />
          </TouchableOpacity>
          <Text style={styles.title}>Dia selecionado</Text>
        </View>

        <ScrollView
          style={stylesCalendario.scrollEdicao}
          contentContainerStyle={stylesCalendario.conteudoEdicao}>
          <View style={stylesCalendario.cartaoCalendario}>
            <Text style={stylesCalendario.dataHoje}>
              {formatarData(dataSelecionada)}
            </Text>
            <Text style={stylesCalendario.nomeMes}>
              {MESES[Number(dataSelecionada.split('-')[1]) - 1]}
            </Text>
          </View>

          <View style={stylesCalendario.formulario}>
            <Text style={stylesCalendario.labelFormulario}>Frase curta:</Text>
            <TextInput
              style={stylesCalendario.inputFormulario}
              value={frase}
              onChangeText={setFrase}
              maxLength={50}
            />

            <Text style={stylesCalendario.labelFormulario}>
              Quanto tempo irá estudar? (minutos)
            </Text>
            <TextInput
              style={stylesCalendario.inputFormulario}
              value={horas}
              onChangeText={setHoras}
              keyboardType="number-pad"
              maxLength={4}
            />

            <Text style={stylesCalendario.labelFormulario}>O que estudar?</Text>
            <TextInput
              style={[
                stylesCalendario.inputFormulario,
                stylesCalendario.inputMultiline,
              ]}
              value={estudo}
              onChangeText={setEstudo}
              multiline
            />

            <TouchableOpacity
              style={stylesCalendario.botaoSalvar}
              onPress={salvarDia}
              disabled={salvando}>
              <Text style={stylesCalendario.textoBotaoSalvar}>
                {salvando ? 'Salvando...' : 'Salvar os dados aqui.'}
              </Text>
            </TouchableOpacity>

            {diaSalvo && !confirmandoExclusao && (
              <TouchableOpacity
                style={stylesCalendario.botaoExcluir}
                onPress={() => setConfirmandoExclusao(true)}>
                <Text style={stylesCalendario.textoExcluir}>
                  Excluir informações deste dia
                </Text>
              </TouchableOpacity>
            )}

            {confirmandoExclusao && (
              <View style={{ marginTop: 15, alignItems: 'center' }}>
                <TouchableOpacity
                  style={[
                    stylesCalendario.botaoSalvar,
                    { backgroundColor: '#F5C6C2' },
                  ]}
                  onPress={excluirDia}>
                  <Text style={stylesCalendario.textoBotaoSalvar}>
                    Confirmar exclusão
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </ScrollView>
        <View style={styles.footer} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#FFF0BD" barStyle="dark-content" />
      <View style={styles.header} />
      <ScrollView style={stylesCalendario.scrollPrincipal}>
        <View style={stylesCalendario.cabecalhoPrincipal}>
          <Ionicons
            name="arrow-back"
            size={40}
            color="#000000"
            onPress={() => navigation.goBack()}
          />
          <Text style={styles.title}>Meu calendário</Text>
        </View>

        <View style={stylesCalendario.cartaoCalendario}>
          <Text style={stylesCalendario.dataHoje}>
            Hoje {formatarData(chaveHoje)}
          </Text>
          <View style={stylesCalendario.linhaMes}>
            <Text style={stylesCalendario.nomeMes}>{MESES[mes]}</Text>
            <View style={stylesCalendario.navegacaoMes}>
              <TouchableOpacity onPress={() => mudarMes(-1)}>
                <Ionicons name="chevron-back" size={25} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => mudarMes(1)}>
                <Ionicons name="chevron-forward" size={25} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={stylesCalendario.gradeCalendario}>
            {DIAS.map((dia, index) => (
              <Text key={index} style={stylesCalendario.diaSemana}>
                {dia}
              </Text>
            ))}
            {diasDoMes.map((dia, index) => {
              if (!dia)
                return (
                  <View key={index} style={stylesCalendario.celulaVazia} />
                );
              const chave = criarChave(dia);
              const temDados = !!dados[chave];
              const ehHoje = chave === chaveHoje;
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    stylesCalendario.celulaDia,
                    ehHoje && stylesCalendario.diaHoje,
                    temDados && stylesCalendario.diaComDados,
                  ]}
                  onPress={() => abrirDia(chave)}>
                  <Text
                    style={[
                      stylesCalendario.numeroDia,
                      ehHoje && stylesCalendario.numeroDiaHoje,
                    ]}>
                    {dia}
                  </Text>
                  {temDados && <View style={stylesCalendario.marcadorDia} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>
      <View style={styles.footer} />
    </SafeAreaView>
  );
}

const stylesCalendario = StyleSheet.create({
  carregando: { textAlign: 'center', marginTop: 40, fontSize: 18 },
  scrollPrincipal: { flex: 1 },
  cabecalhoPrincipal: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginTop: 15,
    marginBottom: 22,
  },
  cartaoCalendario: {
    alignSelf: 'center',
    width: '84%',
    backgroundColor: '#FFF0BD',
    borderWidth: 2,
    borderColor: '#FFC000',
    borderRadius: 7,
    padding: 15,
    marginTop: 5,
  },
  dataHoje: {
    fontSize: 17,
    color: '#111111',
    textDecorationLine: 'underline',
    marginBottom: 14,
  },
  linhaMes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  nomeMes: { fontSize: 18, color: '#111111', fontFamily: 'serif' },
  navegacaoMes: { flexDirection: 'row', gap: 15, alignItems: 'center' },
  gradeCalendario: { flexDirection: 'row', flexWrap: 'wrap' },
  diaSemana: {
    width: '14.2857%',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  celulaVazia: { width: '14.2857%', height: 34 },
  celulaDia: {
    width: '14.2857%',
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diaHoje: { backgroundColor: '#FFD85E', borderRadius: 17 },
  diaComDados: { borderBottomWidth: 2, borderColor: '#E9A900' },
  numeroDia: { fontSize: 14, color: '#111111' },
  numeroDiaHoje: { fontWeight: 'bold' },
  marcadorDia: {
    position: 'absolute',
    bottom: 2,
    width: 4,
    height: 4,
    borderRadius: 4,
    backgroundColor: '#C58B00',
  },
  scrollEdicao: { flex: 1 },
  conteudoEdicao: { paddingBottom: 25 },
  formulario: { marginTop: 22, paddingHorizontal: 22 },
  labelFormulario: {
    fontSize: 17,
    fontFamily: 'serif',
    marginBottom: 8,
    marginTop: 15,
  },
  inputFormulario: {
    minHeight: 45,
    backgroundColor: '#FFE58A',
    borderRadius: 6,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  inputMultiline: { height: 100, paddingTop: 12 },
  botaoSalvar: {
    alignSelf: 'center',
    width: '85%',
    backgroundColor: '#FFF0BD',
    borderWidth: 1,
    borderColor: '#FFC000',
    padding: 13,
    borderRadius: 6,
    marginTop: 25,
  },
  textoBotaoSalvar: {
    textAlign: 'center',
    color: '#555555',
    fontFamily: 'serif',
    fontSize: 16,
  },
  botaoExcluir: { alignSelf: 'center', padding: 12, marginTop: 8 },
  textoExcluir: { color: '#A33A30', fontSize: 14 },
});
