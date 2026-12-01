import { Platform, useColorScheme, type TextStyle } from 'react-native';

// Tokens visuais. Valores e motivos em docs/ui.md; mude os dois juntos.

const claro = {
  fundo: '#F3F6F4',
  superficie: '#FFFFFF',
  superficieAlternativa: '#E9EFEC',
  borda: '#D5DED9',
  bordaCampo: '#7D8E86',
  texto: '#11231C',
  textoSecundario: '#52625B',
  primaria: '#17634B',
  textoSobrePrimaria: '#FFFFFF',
  primariaSuave: '#DDEFE7',
  textoSobrePrimariaSuave: '#0F5A43',
  perigo: '#B3261E',
  textoSobrePerigo: '#FFFFFF',
  perigoSuave: '#FBE4E2',
  atencao: '#7A4F00',
  atencaoSuave: '#FFF0CC',
  foco: '#1C6EF2',
};

export type Cores = typeof claro;

const escuro: Cores = {
  fundo: '#0E1512',
  superficie: '#17211C',
  superficieAlternativa: '#1F2B25',
  borda: '#2E3D35',
  bordaCampo: '#5F7068',
  texto: '#E6EFEA',
  textoSecundario: '#A3B3AB',
  primaria: '#5CC59A',
  textoSobrePrimaria: '#06281B',
  primariaSuave: '#173A2C',
  textoSobrePrimariaSuave: '#5CC59A',
  perigo: '#FF8A80',
  textoSobrePerigo: '#3D0B07',
  perigoSuave: '#3D1B19',
  atencao: '#F2C14E',
  atencaoSuave: '#3A2E10',
  foco: '#7FB0FF',
};

export const cores = { claro, escuro };

/** Escala de espaçamento em dp (múltiplos de 4). */
export const espaco = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const raio = {
  campo: 10,
  cartao: 16,
  pilula: 999,
} as const;

/** Alvo de toque mínimo (Material: 48dp). */
export const ALVO_TOQUE = 48;

/** Largura máxima do conteúdo na web/tablet. */
export const LARGURA_MAXIMA = 560;

const numeros: TextStyle = { fontVariant: ['tabular-nums'] };

export const tipografia = {
  /** Valor principal do resumo (Disponível). */
  destaque: { fontSize: 32, lineHeight: 40, fontWeight: '700', ...numeros },
  titulo: { fontSize: 24, lineHeight: 32, fontWeight: '700' },
  secao: { fontSize: 18, lineHeight: 24, fontWeight: '600' },
  corpo: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  corpoForte: { fontSize: 16, lineHeight: 24, fontWeight: '600' },
  rotulo: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  legenda: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  valor: { fontSize: 16, lineHeight: 24, fontWeight: '600', ...numeros },
  campo: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
    ...numeros,
    // Sem isto o Android adiciona espaço extra acima do texto em TextInput.
    ...(Platform.OS === 'android' ? { includeFontPadding: false } : {}),
  },
} satisfies Record<string, TextStyle>;

export type VarianteTexto = keyof typeof tipografia;

export function useCores(): Cores {
  return useColorScheme() === 'dark' ? escuro : claro;
}
