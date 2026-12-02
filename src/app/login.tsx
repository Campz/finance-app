import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { entrarComGoogle } from '@/auth/entrarComGoogle';
import { Aviso } from '@/components/Aviso';
import { Icone } from '@/components/Icone';
import { Texto } from '@/components/Texto';
import {
  ALVO_TOQUE,
  espaco,
  gradienteLogin,
  LARGURA_MAXIMA,
  raio,
} from '@/components/tema';

const { cores: coresGradiente, paradas, angulo, textoBotao } = gradienteLogin;

const gradiente = `linear-gradient(${angulo}deg, ${coresGradiente
  .map((cor, i) => `${cor} ${paradas[i] * 100}%`)
  .join(', ')})`;

// Sem lib nativa: o RN novo desenha o gradiente com
// `experimental_backgroundImage`; na web vira `background-image` do CSS.
const fundoGradiente = Platform.select({
  web: { backgroundImage: gradiente },
  default: { experimental_backgroundImage: gradiente },
}) as ViewStyle;

/** "G" do Google em quatro cores, só com bordas (sem SVG nem imagem). */
function LogoGoogle() {
  return (
    <View style={estilosG.caixa} accessible={false}>
      <View style={estilosG.anel} />
      <View style={estilosG.abertura} />
      <View style={estilosG.barra} />
    </View>
  );
}

export default function Login() {
  const { falha } = useLocalSearchParams<{ falha?: string }>();
  const [entrando, definirEntrando] = useState(false);
  const [erro, definirErro] = useState(falha === '1');

  async function entrar() {
    definirEntrando(true);
    definirErro(false);
    try {
      await entrarComGoogle();
    } catch {
      definirErro(true);
    } finally {
      definirEntrando(false);
    }
  }

  return (
    <View style={[estilos.raiz, { backgroundColor: coresGradiente[2] }]}>
      <View style={[StyleSheet.absoluteFill, fundoGradiente]} />
      <View style={estilos.faixas} pointerEvents="none">
        <View style={[estilos.faixa, estilos.faixa1]} />
        <View style={[estilos.faixa, estilos.faixa2]} />
        <View style={[estilos.faixa, estilos.faixa3]} />
      </View>
      <SafeAreaView style={estilos.raiz} edges={['top', 'bottom']}>
        <View style={estilos.coluna}>
          <View style={estilos.marca}>
            <View style={estilos.logo}>
              <Icone nome="wallet-outline" cor="#FFFFFF" tamanho={44} />
            </View>
            <Texto
              variante="titulo"
              accessibilityRole="header"
              style={estilos.nome}
            >
              Controle de Gastos
            </Texto>
            <Texto variante="corpoForte" style={estilos.frase}>
              Quanto sobra livre no seu Mês.
            </Texto>
          </View>
          <View style={estilos.acoes}>
            {erro && (
              <Aviso
                tom="perigo"
                titulo="Não foi possível entrar"
                mensagem="Tente novamente."
              />
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Entrar com Google"
              accessibilityState={{ busy: entrando, disabled: entrando }}
              disabled={entrando}
              onPress={entrar}
              style={({ pressed }) => [
                estilos.botao,
                pressed && { opacity: 0.85 },
              ]}
            >
              {entrando ? (
                <ActivityIndicator size="small" color={textoBotao} />
              ) : (
                <LogoGoogle />
              )}
              <Texto variante="corpoForte" style={{ color: textoBotao }}>
                {entrando ? 'Entrando…' : 'Entrar com Google'}
              </Texto>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1 },
  faixas: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
  },
  faixa: {
    position: 'absolute',
    width: 900,
    backgroundColor: 'rgba(255,255,255,0.05)',
    transform: [{ rotate: '-55deg' }],
  },
  faixa1: { height: 90, top: 40, left: -420 },
  faixa2: { height: 28, top: 260, left: -260 },
  faixa3: { height: 140, top: 640, left: -120 },
  coluna: {
    flex: 1,
    width: '100%',
    maxWidth: LARGURA_MAXIMA,
    alignSelf: 'center',
    paddingHorizontal: espaco.lg,
    paddingBottom: espaco.lg,
  },
  marca: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: espaco.sm,
  },
  logo: {
    width: 88,
    height: 88,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.85)',
    backgroundColor: 'rgba(6,78,59,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: espaco.xs,
  },
  nome: { color: '#FFFFFF', fontSize: 30, lineHeight: 36 },
  frase: { color: '#FFFFFF', textAlign: 'center' },
  acoes: { gap: espaco.md },
  botao: {
    minHeight: ALVO_TOQUE + 8,
    borderRadius: raio.pilula,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espaco.sm,
  },
});

const G = 20;
const estilosG = StyleSheet.create({
  caixa: { width: G, height: G },
  anel: {
    position: 'absolute',
    width: G,
    height: G,
    borderRadius: G / 2,
    borderWidth: 4,
    borderTopColor: '#EA4335',
    borderLeftColor: '#FBBC05',
    borderBottomColor: '#34A853',
    borderRightColor: '#4285F4',
  },
  abertura: {
    position: 'absolute',
    right: 0,
    top: 3,
    width: G / 2,
    height: G / 2 - 5,
    backgroundColor: '#FFFFFF',
  },
  barra: {
    position: 'absolute',
    right: 0,
    top: G / 2 - 2,
    width: G / 2,
    height: 4,
    backgroundColor: '#4285F4',
  },
});
