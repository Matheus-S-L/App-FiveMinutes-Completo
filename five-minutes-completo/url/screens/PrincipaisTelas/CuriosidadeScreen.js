import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  SafeAreaView,
} from 'react-native';

import styles from '../../../Styles/AllStyles';
import api from '../../../services/api';

const curiosidades = [
  {
    id: 1,
    titulo: 'Sequência de Fibonacci',
    imagem: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=600',
    descricao:
      'A sequência de Fibonacci é uma sequência numérica em que cada número é formado pela soma dos dois anteriores. Ela começa assim: 0, 1, 1, 2, 3, 5, 8, 13, 21 e assim por diante. Essa sequência ficou conhecida por meio do matemático Leonardo Fibonacci, no século XIII. Um dos aspectos mais interessantes é sua relação com padrões encontrados na natureza, como a disposição das sementes dos girassóis e determinadas espirais.',
  },
  {
    id: 2,
    titulo: 'Efeito Borboleta',
    imagem: 'https://images.unsplash.com/photo-1661814222162-d14d268469fa?w=600',
    descricao:
      'O efeito borboleta é um conceito relacionado à Teoria do Caos. Ele representa a ideia de que pequenas alterações nas condições iniciais de um sistema podem provocar consequências muito grandes ao longo do tempo. Isso demonstra como sistemas complexos podem ser extremamente sensíveis a pequenas mudanças.',
  },
  {
    id: 3,
    titulo: 'Paradoxo do avô',
    imagem: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=600',
    descricao:
      'O paradoxo do avô é um dos experimentos mentais mais conhecidos sobre viagens no tempo. Imagine que uma pessoa consiga voltar ao passado e impeça que seu próprio avô conheça sua avó. Nesse cenário, seus pais talvez nunca nascessem e, consequentemente, essa pessoa também não existiria. Essa contradição mostra algumas das dificuldades lógicas envolvidas na ideia de viajar pelo tempo.',
  },
  {
    id: 4,
    titulo: 'Surgimento do termo bug',
    imagem: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600',
    descricao:
      'Na programação, a palavra bug é utilizada para identificar falhas ou comportamentos inesperados em um sistema. Uma das histórias mais famosas aconteceu em 1947, quando uma equipe que trabalhava com o computador Harvard Mark II encontrou uma mariposa presa em um dos componentes da máquina. A história ajudou a popularizar a expressão computer bug.',
  },
  {
    id: 5,
    titulo: 'Linguagens de programação',
    imagem: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=600',
    descricao:
      'As linguagens de programação são utilizadas para transmitir instruções aos computadores. Cada linguagem possui suas próprias regras, estruturas e finalidades. JavaScript e PHP são bastante utilizadas no desenvolvimento web, enquanto C# e Java aparecem em aplicações empresariais, jogos e sistemas complexos.',
  },
  {
    id: 6,
    titulo: 'Código gigante',
    imagem: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600',
    descricao:
      'Existem sistemas de computador formados por milhões de linhas de código. Grandes plataformas, sistemas operacionais e softwares podem envolver milhares de arquivos e equipes inteiras de desenvolvedores. Quanto maior um projeto, mais importante se torna organizar o código e dividir responsabilidades.',
  },
  {
    id: 7,
    titulo: 'Músicas clássicas',
    imagem: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=600',
    descricao:
      'A música clássica possui uma história que atravessa vários séculos e influenciou profundamente a música que conhecemos atualmente. Compositores como Mozart, Beethoven e Bach criaram obras que continuam sendo executadas e estudadas em todo o mundo.',
  },
  {
    id: 8,
    titulo: 'Método Pomodoro',
    imagem: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=600',
    descricao:
      'O método Pomodoro é uma técnica de gerenciamento de tempo criada por Francesco Cirillo no final da década de 1980. Seu funcionamento tradicional consiste em dividir os estudos em períodos de concentração de 25 minutos, seguidos por pequenas pausas de 5 minutos.',
  },
];

const curiosidadesPersonalizadas = [
  {
    id: 9,
    titulo: 'Como funciona o JavaScript?',
    imagem: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=600',
    descricao:
      'JavaScript é uma linguagem de programação muito utilizada no desenvolvimento web. Ela permite adicionar interatividade às páginas, manipular elementos HTML, realizar requisições a APIs e desenvolver aplicações completas.',
  },
  {
    id: 10,
    titulo: 'O que é banco de dados?',
    imagem: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=600',
    descricao:
      'Um banco de dados é um sistema utilizado para armazenar e organizar informações. Ele permite consultar, inserir, atualizar e excluir dados. É fundamental para aplicações que precisam guardar informações de usuários, produtos e outras informações.',
  },
  {
    id: 11,
    titulo: 'A matemática na tecnologia',
    imagem: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600',
    descricao:
      'A matemática está presente em diversas áreas da tecnologia. Ela é utilizada em algoritmos, inteligência artificial, desenvolvimento de jogos, segurança digital e processamento de informações.',
  },
  {
    id: 12,
    titulo: 'Como funciona a internet?',
    imagem: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600',
    descricao:
      'A internet conecta milhões de dispositivos ao redor do mundo. Por meio de protocolos de comunicação, servidores e redes, é possível trocar informações, acessar sites e utilizar serviços digitais.',
  },
];

const publicacoesLocaisPadrao = [
  {
    id: 13,
    titulo: 'Estudando React Native!',
    autor: 'Usuário demonstrativo',
    imagem: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=600',
    descricao:
      'Hoje estou estudando React Native e aprendendo a desenvolver aplicativos utilizando componentes, estados e navegação. É interessante perceber como podemos construir interfaces para dispositivos móveis utilizando JavaScript.',
  },
  {
    id: 14,
    titulo: 'Aprendendo matemática',
    autor: 'Usuário demonstrativo',
    imagem: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600',
    descricao:
      'Estou revisando matemática e praticando exercícios para melhorar meu raciocínio lógico. Cada exercício resolvido ajuda a compreender melhor os conteúdos.',
  },
];

export default function CuriosidadeScreen() {
  const [abaSelecionada, setAbaSelecionada] = useState('gerais');
  const [curiosidadeSelecionada, setCuriosidadeSelecionada] = useState(null);
  const [publicacoesBanco, setPublicacoesBanco] = useState(publicacoesLocaisPadrao);

  useEffect(() => {
    let ativo = true;
    const buscarPublicacoesApi = async () => {
      try {
        const response = await api.get('/tb_publicacoes?select=*,tb_usuarios(nm_usuario)');
        if (ativo && response.data && response.data.length > 0) {
          const formatadas = response.data.map((item) => ({
            id: item.cd_publicacao,
            titulo: item.nm_titulo,
            autor: item.tb_usuarios?.nm_usuario || 'Estudante',
            imagem: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=600',
            descricao: item.ds_conteudo_texto || '',
          }));
          setPublicacoesBanco(formatadas);
        }
      } catch (erro) {
        console.log('Usando publicações locais estáticas.');
      }
    };

    buscarPublicacoesApi();
    return () => {
      ativo = false;
    };
  }, []);

  const abrirCuriosidade = (item) => {
    setCuriosidadeSelecionada(item);
  };

  const voltar = () => {
    setCuriosidadeSelecionada(null);
  };

  const CardCuriosidade = ({ item }) => (
    <TouchableOpacity
      style={stylesCuriosidade.card}
      activeOpacity={0.8}
      onPress={() => abrirCuriosidade(item)}>
      <Image
        source={{ uri: item.imagem }}
        style={stylesCuriosidade.cardImagem}
        resizeMode="cover"
      />
      <Text style={stylesCuriosidade.cardTitulo}>{item.titulo}</Text>
    </TouchableOpacity>
  );

  const CardPublicacao = ({ item }) => (
    <TouchableOpacity
      style={stylesCuriosidade.cardPublicacao}
      activeOpacity={0.8}
      onPress={() => abrirCuriosidade(item)}>
      <Image
        source={{ uri: item.imagem }}
        style={stylesCuriosidade.imagemPublicacao}
        resizeMode="cover"
      />
      <Text style={stylesCuriosidade.autorPublicacao}>{item.autor}</Text>
      <Text style={stylesCuriosidade.cardTitulo}>{item.titulo}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={stylesCuriosidade.container}>
      <StatusBar backgroundColor="#FFF0BD" barStyle="dark-content" />

      <View style={styles.header} />

      {curiosidadeSelecionada === null ? (
        <ScrollView
          style={stylesCuriosidade.conteudo}
          contentContainerStyle={{ paddingBottom: 130 }}
          showsVerticalScrollIndicator={false}>
          <View style={stylesCuriosidade.cabecalho}>
            <View style={stylesCuriosidade.marcaContainer}>
              <Text style={stylesCuriosidade.marca}>5minutes.</Text>
              <Text style={stylesCuriosidade.subtitulo}>De curiosidades :)</Text>
            </View>
          </View>

          <View style={stylesCuriosidade.fraseContainer}>
            <Text style={stylesCuriosidade.frase}>
              Aprender algo novo nunca foi tão fácil!
            </Text>
          </View>

          <View style={stylesCuriosidade.abas}>
            <TouchableOpacity
              style={[
                stylesCuriosidade.botaoAba,
                abaSelecionada === 'gerais' && stylesCuriosidade.abaAtiva,
              ]}
              onPress={() => setAbaSelecionada('gerais')}>
              <Text
                style={[
                  stylesCuriosidade.textoAba,
                  abaSelecionada === 'gerais' && stylesCuriosidade.textoAbaAtiva,
                ]}>
                Gerais
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                stylesCuriosidade.botaoAba,
                abaSelecionada === 'personalizadas' && stylesCuriosidade.abaAtiva,
              ]}
              onPress={() => setAbaSelecionada('personalizadas')}>
              <Text
                style={[
                  stylesCuriosidade.textoAba,
                  abaSelecionada === 'personalizadas' && stylesCuriosidade.textoAbaAtiva,
                ]}>
                Para você
              </Text>
            </TouchableOpacity>
          </View>

          {abaSelecionada === 'gerais' ? (
            <>
              <Text style={stylesCuriosidade.tituloSecao}>Curiosidades gerais</Text>
              <Text style={stylesCuriosidade.textoExplicativo}>
                Descubra fatos interessantes sobre diversos assuntos.
              </Text>

              <View style={stylesCuriosidade.colunas}>
                <View style={stylesCuriosidade.coluna}>
                  {curiosidades
                    .filter((_, index) => index % 2 === 0)
                    .map((item) => (
                      <CardCuriosidade key={item.id} item={item} />
                    ))}
                </View>

                <View style={stylesCuriosidade.coluna}>
                  {curiosidades
                    .filter((_, index) => index % 2 !== 0)
                    .map((item) => (
                      <CardCuriosidade key={item.id} item={item} />
                    ))}
                </View>
              </View>
            </>
          ) : (
            <>
              <Text style={stylesCuriosidade.tituloSecao}>Para você</Text>
              <Text style={stylesCuriosidade.textoExplicativo}>
                Conteúdos e conhecimentos úteis para o seu dia a dia.
              </Text>

              <View style={stylesCuriosidade.colunas}>
                <View style={stylesCuriosidade.coluna}>
                  {curiosidadesPersonalizadas
                    .filter((_, index) => index % 2 === 0)
                    .map((item) => (
                      <CardCuriosidade key={item.id} item={item} />
                    ))}
                </View>

                <View style={stylesCuriosidade.coluna}>
                  {curiosidadesPersonalizadas
                    .filter((_, index) => index % 2 !== 0)
                    .map((item) => (
                      <CardCuriosidade key={item.id} item={item} />
                    ))}
                </View>
              </View>

              <Text style={stylesCuriosidade.tituloSecao}>Publicações dos estudantes</Text>

              {publicacoesBanco.map((item) => (
                <CardPublicacao key={item.id} item={item} />
              ))}
            </>
          )}
        </ScrollView>
      ) : (
        <ScrollView
          style={stylesCuriosidade.conteudo}
          contentContainerStyle={{ paddingBottom: 130 }}
          showsVerticalScrollIndicator={false}>
          <View style={stylesCuriosidade.cabecalhoDetalhe}>
            <TouchableOpacity onPress={voltar} style={stylesCuriosidade.voltar}>
              <Text style={{ fontSize: 16, fontWeight: 'bold' }}>← Voltar</Text>
            </TouchableOpacity>

            <Text style={stylesCuriosidade.marcaDetalhe}>5minutes.</Text>
          </View>

          <Image
            source={{ uri: curiosidadeSelecionada.imagem }}
            style={stylesCuriosidade.imagemPrincipal}
            resizeMode="cover"
          />

          <View style={stylesCuriosidade.artigo}>
            <Text style={stylesCuriosidade.tituloArtigo}>
              {curiosidadeSelecionada.titulo}
            </Text>

            <Text style={stylesCuriosidade.descricaoArtigo}>
              {curiosidadeSelecionada.descricao}
            </Text>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const stylesCuriosidade = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  conteudo: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingTop: 17,
    height: 75,
  },
  marcaContainer: {
    alignItems: 'center',
  },
  marca: {
    fontSize: 27,
    color: '#F5B800',
    fontFamily: 'serif',
    letterSpacing: 0.3,
  },
  subtitulo: {
    fontSize: 13,
    color: '#888888',
    marginTop: -3,
  },
  fraseContainer: {
    borderWidth: 2,
    borderColor: '#111111',
    marginHorizontal: 18,
    marginTop: 1,
    marginBottom: 15,
    padding: 8,
    backgroundColor: '#FFFFFF',
  },
  frase: {
    fontSize: 17,
    color: '#000000',
    fontFamily: 'serif',
    lineHeight: 18,
  },
  abas: {
    flexDirection: 'row',
    marginHorizontal: 13,
    marginBottom: 15,
    borderBottomWidth: 1,
    borderColor: '#E5E5E5',
  },
  botaoAba: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  abaAtiva: {
    borderBottomColor: '#F5B800',
  },
  textoAba: {
    fontSize: 15,
    color: '#777777',
  },
  textoAbaAtiva: {
    color: '#000000',
    fontWeight: 'bold',
  },
  tituloSecao: {
    fontSize: 17,
    color: '#111111',
    fontWeight: '600',
    marginHorizontal: 15,
    marginBottom: 12,
  },
  textoExplicativo: {
    fontSize: 13,
    color: '#777777',
    marginHorizontal: 15,
    marginBottom: 12,
  },
  colunas: {
    flexDirection: 'row',
    paddingHorizontal: 13,
    gap: 12,
    alignItems: 'flex-start',
  },
  coluna: {
    flex: 1,
  },
  card: {
    width: '100%',
    marginBottom: 14,
    alignItems: 'center',
  },
  cardImagem: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#EEEEEE',
  },
  cardTitulo: {
    fontSize: 17,
    color: '#000000',
    fontFamily: 'serif',
    textAlign: 'center',
    marginTop: 5,
  },
  cardPublicacao: {
    marginHorizontal: 13,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    padding: 8,
    backgroundColor: '#FFFFFF',
  },
  imagemPublicacao: {
    width: '100%',
    height: 150,
    backgroundColor: '#EEEEEE',
  },
  autorPublicacao: {
    fontSize: 12,
    color: '#888888',
    marginTop: 7,
  },
  cabecalhoDetalhe: {
    height: 62,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  voltar: {
    paddingHorizontal: 10,
  },
  marcaDetalhe: {
    flex: 1,
    textAlign: 'center',
    fontSize: 21,
    color: '#F5B800',
    fontFamily: 'serif',
    marginRight: 40,
  },
  imagemPrincipal: {
    width: '100%',
    height: 220,
    backgroundColor: '#EEEEEE',
  },
  artigo: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  tituloArtigo: {
    fontSize: 21,
    color: '#111111',
    fontWeight: '600',
    marginBottom: 12,
    marginTop: 5,
  },
  descricaoArtigo: {
    fontSize: 19,
    color: '#111111',
    fontFamily: 'serif',
    lineHeight: 23,
    textAlign: 'left',
  },
});