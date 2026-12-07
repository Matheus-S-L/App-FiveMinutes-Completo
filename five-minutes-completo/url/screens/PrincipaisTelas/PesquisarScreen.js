import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import styles from '../../../Styles/AllStyles';
import api from '../../../services/api';

const resultadosIniciais = [
  {
    id: 'init-1',
    tipo: 'texto',
    titulo: 'O que é Mídia Kit?',
    descricao:
      'O mídia kit é um documento essencial (frequentemente em PDF) que funciona como o cartão de visita ou portfólio de criadores de conteúdo e marcas.',
    imagem: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=600',
  },
  {
    id: 'init-2',
    tipo: 'imagem',
    titulo: 'Design e Planejamento',
    descricao:
      'Organizar ideias visualmente ajuda a estruturar projetos complexos e apresentações profissionais com clareza absoluta.',
    imagem:
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=600',
  },
  {
    id: 'init-3',
    tipo: 'imagem',
    titulo: 'Trabalho em Equipe',
    descricao:
      'A colaboração entre estudantes e desenvolvedores acelera o aprendizado e melhora a qualidade de entrega dos projetos.',
    imagem:
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600',
  },
  {
    id: 'init-4',
    tipo: 'texto',
    titulo: 'Processamento no Servidor (PHP)',
    descricao:
      'Processamento no Servidor: o PHP executa no servidor web (Apache, Nginx), garantindo segurança robusta e geração dinâmica de páginas.',
    imagem: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600',
  },
  {
    id: 'init-5',
    tipo: 'texto',
    titulo: 'Programação em Java',
    descricao:
      'Java é uma linguagem de programação orientada a objetos, multiplataforma e de alto nível, amplamente utilizada no mercado.',
    imagem:
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600',
  },
  {
    id: 'init-6',
    tipo: 'imagem',
    titulo: 'Estudos e Tecnologia',
    descricao:
      'Dedicar alguns minutos por dia para pesquisar novos conceitos transforma completamente a rotina de estudos.',
    imagem:
      'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600',
  },
  {
    id: 'init-7',
    tipo: 'texto',
    titulo: 'Dicas de Foco e Produtividade',
    descricao:
      'A técnica Pomodoro e a organização de tarefas diárias ajudam a manter a mente descansada e produtiva durante as maratonas de estudo.',
    imagem:
      'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600',
  },
  {
    id: 'init-8',
    tipo: 'imagem',
    titulo: 'Desenvolvimento Mobile',
    descricao:
      'Criar aplicativos modernos utilizando React Native e Expo permite entregar soluções incríveis para Android e iOS rapidamente.',
    imagem:
      'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600',
  },
  {
    id: 'init-9',
    tipo: 'texto',
    titulo: 'Gestão de Banco de Dados',
    descricao:
      'Entender como estruturar tabelas, chaves estrangeiras e consultas SQL otimizadas é fundamental para o sucesso de qualquer aplicação.',
    imagem: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=600',
  },
  {
    id: 'init-10',
    tipo: 'imagem',
    titulo: 'Inteligência Artificial na Educação',
    descricao:
      'O uso de ferramentas inteligentes e assistentes virtuais está revolucionando a forma como os estudantes tiram dúvidas e absorvem conhecimento.',
    imagem:
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600',
  },
];

export default function PesquisarScreen() {
  const [termoBusca, setTermoBusca] = useState('');
  const [resultados, setResultados] = useState(resultadosIniciais);
  const [carregando, setCarregando] = useState(false);
  const [itemSelecionado, setItemSelecionado] = useState(null);

  const realizarPesquisa = async () => {
    const query = termoBusca.trim();

    if (query === '') {
      setResultados(resultadosIniciais);
      return;
    }

    try {
      setCarregando(true);
      let listaCombinada = [];

      // 1. Busca nas publicações do seu banco Supabase via Axios
      try {
        const resBanco = await api.get(
          `/tb_publicacoes?or=(nm_titulo.ilike.*${encodeURIComponent(
            query
          )}*,ds_conteudo_texto.ilike.*${encodeURIComponent(query)}*)&limit=4`
        );

        if (resBanco.data && resBanco.data.length > 0) {
          const formatadosBanco = resBanco.data.map((pub, index) => ({
            id: `db-${pub.cd_publicacao}`,
            tipo: index % 2 === 0 ? 'texto' : 'imagem',
            titulo: pub.nm_titulo,
            descricao:
              pub.ds_conteudo_texto || 'Publicação da comunidade 5Minutes.',
            imagem:
              'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600',
            fonte: 'Comunidade 5Minutes',
          }));
          listaCombinada = [...listaCombinada, ...formatadosBanco];
        }
      } catch (e) {
        console.log('Aviso ao buscar no banco:', e.message);
      }

      // 2. Busca complementar educativa na Wikipedia
      const urlWiki = `https://pt.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        query
      )}&gsrlimit=6&prop=pageimages|extracts&exintro&explaintext&exchars=250&piprop=thumbnail&pithumbsize=500&format=json&origin=*`;

      const resposta = await fetch(urlWiki);
      const json = await resposta.json();

      if (json.query && json.query.pages) {
        const paginas = Object.values(json.query.pages);
        const formatadosWiki = paginas.map((pag, index) => ({
          id: `wiki-${pag.pageid}`,
          tipo: pag.thumbnail && index % 2 !== 0 ? 'imagem' : 'texto',
          titulo: pag.title,
          descricao:
            pag.extract || 'Conteúdo educativo encontrado na pesquisa.',
          imagem: pag.thumbnail
            ? pag.thumbnail.source
            : 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600',
          fonte: 'Pesquisa Livre',
        }));

        listaCombinada = [...listaCombinada, ...formatadosWiki];
      }

      if (listaCombinada.length > 0) {
        setResultados(listaCombinada);
      } else {
        setResultados([
          {
            id: 'vazio',
            tipo: 'texto',
            titulo: 'Nenhum resultado encontrado',
            descricao: `Não encontramos conteúdos para "${query}". Tente outra palavra-chave.`,
            imagem:
              'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600',
          },
        ]);
      }
    } catch (erro) {
      console.log('Erro ao pesquisar:', erro);
    } finally {
      setCarregando(false);
    }
  };

  const CardResultado = ({ item }) => (
    <TouchableOpacity
      style={stylesPesquisa.card}
      activeOpacity={0.85}
      onPress={() => setItemSelecionado(item)}>
      {item.tipo === 'imagem' ? (
        <View style={stylesPesquisa.cardContainerImagem}>
          <Image
            source={{ uri: item.imagem }}
            style={stylesPesquisa.cardImagem}
            resizeMode="cover"
          />
          <View style={stylesPesquisa.overlayTitulo}>
            <Text style={stylesPesquisa.cardTituloOverlay} numberOfLines={2}>
              {item.titulo}
            </Text>
          </View>
        </View>
      ) : (
        <View style={stylesPesquisa.cardTextoContainer}>
          <Text style={stylesPesquisa.cardTituloPreview} numberOfLines={2}>
            {item.titulo}
          </Text>
          <Text style={stylesPesquisa.cardTexto} numberOfLines={4}>
            {item.descricao}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}> </View>

      {itemSelecionado === null ? (
        <View style={stylesPesquisa.conteudoPrincipal}>
          {/* BARRA DE PESQUISA */}
          <View style={stylesPesquisa.areaBusca}>
            <View style={stylesPesquisa.barraBusca}>
              <Ionicons
                name="search"
                size={22}
                color="#665522"
                style={stylesPesquisa.iconeLupaInput}
              />
              <TextInput
                style={stylesPesquisa.inputBusca}
                value={termoBusca}
                onChangeText={setTermoBusca}
                placeholder="Pesquise aqui..."
                placeholderTextColor="#665522"
                returnKeyType="search"
                onSubmitEditing={realizarPesquisa}
              />
              {termoBusca.length > 0 && (
                <TouchableOpacity
                  onPress={() => {
                    setTermoBusca('');
                    setResultados(resultadosIniciais);
                  }}>
                  <Ionicons name="close-circle" size={20} color="#665522" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {carregando ? (
            <View style={stylesPesquisa.loadingContainer}>
              <ActivityIndicator size="large" color="#F5B800" />
              <Text style={stylesPesquisa.textoLoading}>
                Buscando conteúdos...
              </Text>
            </View>
          ) : (
            <ScrollView
              style={stylesPesquisa.scrollResultados}
              contentContainerStyle={stylesPesquisa.listaGrid}
              showsVerticalScrollIndicator={false}>
              <View style={stylesPesquisa.colunas}>
                <View style={stylesPesquisa.coluna}>
                  {resultados
                    .filter((_, index) => index % 2 === 0)
                    .map((item) => (
                      <CardResultado key={item.id} item={item} />
                    ))}
                </View>

                <View style={stylesPesquisa.coluna}>
                  {resultados
                    .filter((_, index) => index % 2 !== 0)
                    .map((item) => (
                      <CardResultado key={item.id} item={item} />
                    ))}
                </View>
              </View>
            </ScrollView>
          )}
        </View>
      ) : (
        /* TELA DE DETALHE */
        <ScrollView
          style={stylesPesquisa.conteudoPrincipal}
          contentContainerStyle={{ paddingBottom: 130 }}
          showsVerticalScrollIndicator={false}>
          <View style={stylesPesquisa.cabecalhoDetalhe}>
            <TouchableOpacity
              onPress={() => setItemSelecionado(null)}
              style={stylesPesquisa.botaoVoltar}>
              <Text style={stylesPesquisa.textoVoltar}>← Voltar</Text>
            </TouchableOpacity>
            <Text style={stylesPesquisa.marcaDetalhe}>5minutes.</Text>
          </View>

          <Image
            source={{ uri: itemSelecionado.imagem }}
            style={stylesPesquisa.imagemDetalhe}
            resizeMode="cover"
          />

          <View style={stylesPesquisa.artigoDetalhe}>
            {itemSelecionado.fonte && (
              <Text style={stylesPesquisa.fonteTag}>
                {itemSelecionado.fonte}
              </Text>
            )}
            <Text style={stylesPesquisa.tituloDetalhe}>
              {itemSelecionado.titulo}
            </Text>
            <Text style={stylesPesquisa.descricaoDetalhe}>
              {itemSelecionado.descricao}
            </Text>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const stylesPesquisa = StyleSheet.create({
  conteudoPrincipal: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  areaBusca: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 14,
  },
  barraBusca: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFD83F',
    borderRadius: 8,
    paddingHorizontal: 14,
    height: 52,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  iconeLupaInput: {
    marginRight: 10,
  },
  inputBusca: {
    flex: 1,
    fontSize: 18,
    color: '#111111',
    fontFamily: 'serif',
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoLoading: {
    marginTop: 12,
    fontSize: 17,
    fontFamily: 'serif',
    color: '#666666',
  },
  scrollResultados: {
    flex: 1,
  },
  listaGrid: {
    paddingHorizontal: 16,
    paddingBottom: 130,
  },
  colunas: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-start',
  },
  coluna: {
    flex: 1,
  },
  card: {
    width: '100%',
    marginBottom: 16,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#ECECEC',
  },
  cardContainerImagem: {
    width: '100%',
    height: 190,
    position: 'relative',
  },
  cardImagem: {
    width: '100%',
    height: '100%',
    backgroundColor: '#EAEAEA',
  },
  overlayTitulo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  cardTituloOverlay: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'serif',
  },
  cardTextoContainer: {
    padding: 16,
    backgroundColor: '#FAFAFA',
    minHeight: 160,
    justifyContent: 'flex-start',
  },
  cardTituloPreview: {
    fontSize: 16.5,
    fontWeight: 'bold',
    color: '#111111',
    marginBottom: 8,
    fontFamily: 'serif',
  },
  cardTexto: {
    fontSize: 14.5,
    color: '#333333',
    fontFamily: 'serif',
    lineHeight: 21,
  },
  cabecalhoDetalhe: {
    height: 64,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: '#F0F0F0',
  },
  botaoVoltar: {
    paddingVertical: 8,
    paddingRight: 12,
  },
  textoVoltar: {
    fontSize: 17.5,
    color: '#111111',
    fontFamily: 'serif',
    fontWeight: 'bold',
  },
  marcaDetalhe: {
    flex: 1,
    textAlign: 'center',
    fontSize: 23,
    color: '#F5B800',
    fontFamily: 'serif',
    marginRight: 45,
    fontWeight: 'bold',
  },
  imagemDetalhe: {
    width: '100%',
    height: 250,
    backgroundColor: '#EEEEEE',
  },
  artigoDetalhe: {
    padding: 22,
  },
  fonteTag: {
    fontSize: 13,
    color: '#777777',
    marginBottom: 8,
    fontFamily: 'serif',
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '600',
  },
  tituloDetalhe: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#111111',
    marginBottom: 16,
    fontFamily: 'serif',
  },
  descricaoDetalhe: {
    fontSize: 19,
    color: '#222222',
    fontFamily: 'serif',
    lineHeight: 30,
  },
});