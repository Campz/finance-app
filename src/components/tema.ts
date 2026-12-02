import { Platform, type TextStyle, type ViewStyle } from 'react-native';

// Tokens visuais. Valores e motivos em docs/ui.md; mude os dois juntos.
// Tema único escuro: fundo quase preto, superfícies em camadas e destaque
// verde-menta. Contraste WCAG conferido em docs/design/proposta/README.md.

const escuro = {
  /** Fundo da tela (camada 0). */
  fundo: '#0A0E0D',
  /** Cartão (camada 1). */
  superficie: '#141A18',
  /** Bloco dentro do Cartão, rodapé fixo, barra de abas (camada 2). */
  superficieElevada: '#1C2421',
  /** Linha pressionada, trilho da barra de progresso (camada 3). */
  superficieAlternativa: '#26302C',
  /** Fundo de campo de texto (afundado em relação ao Cartão). */
  campo: '#101513',
  borda: '#232C29',
  bordaCampo: '#66736E',
  texto: '#F2F6F4',
  textoSecundario: '#9BA8A3',
  primaria: '#34D399',
  textoSobrePrimaria: '#03251A',
  primariaSuave: '#0F2A21',
  textoSobrePrimariaSuave: '#34D399',
  perigo: '#F87171',
  textoSobrePerigo: '#2A0808',
  perigoSuave: '#2E1416',
  atencao: '#FBBF24',
  atencaoSuave: '#2A2210',
  foco: '#34D399',
};

export type Cores = typeof escuro;

export const cores = { escuro };

/**
 * Cor de cada tipo de item, usada no ícone em círculo das listas.
 * `cor` sobre `fundo` passa de 5,9:1 (ícone é informativo, ≥ 3:1 basta).
 */
export const coresCategoria = {
  primaria: { cor: escuro.primaria, fundo: escuro.primariaSuave },
  contaFixa: { cor: '#60A5FA', fundo: '#16233A' },
  assinatura: { cor: '#A78BFA', fundo: '#221D3A' },
  compraParcelada: { cor: '#FB923C', fundo: '#33200F' },
  cartao: { cor: '#22D3EE', fundo: '#0E2A30' },
  dizimo: { cor: '#F472B6', fundo: '#341A2A' },
  perigo: { cor: escuro.perigo, fundo: escuro.perigoSuave },
} as const;

export type Categoria = keyof typeof coresCategoria;

const categoriasAvatar = [
  'cartao',
  'assinatura',
  'compraParcelada',
  'contaFixa',
  'dizimo',
] as const satisfies readonly Categoria[];

/** Cor estável para o avatar de uma Pessoa, a partir do nome. */
export function categoriaDoNome(nome: string): Categoria {
  let soma = 0;
  for (const letra of nome) soma += letra.codePointAt(0) ?? 0;
  return categoriasAvatar[soma % categoriasAvatar.length];
}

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
  campo: 12,
  bloco: 14,
  cartao: 20,
  pilula: 999,
} as const;

/** Sombra dos Cartões: no escuro ela só separa, quem dá a camada é a cor. */
export const elevacao = {
  cartao: Platform.select<ViewStyle>({
    web: { boxShadow: '0 1px 0 rgba(255,255,255,0.03) inset' },
    default: {},
  }),
  flutuante: Platform.select<ViewStyle>({
    web: { boxShadow: '0 -8px 24px rgba(0,0,0,0.45)' },
    default: { elevation: 8 },
  }),
};

/** Alvo de toque mínimo (Material: 48dp). */
export const ALVO_TOQUE = 48;

/** Diâmetro do ícone em círculo das listas. */
export const ICONE_LISTA = 40;

/** Largura máxima do conteúdo na web/tablet. */
export const LARGURA_MAXIMA = 560;

/**
 * Inter, carregada em src/app/_layout.tsx. No React Native cada peso é uma
 * família própria, por isso o peso vem daqui e não de `fontWeight`.
 */
export const fontes = {
  regular: 'Inter_400Regular',
  media: 'Inter_500Medium',
  seminegrito: 'Inter_600SemiBold',
  negrito: 'Inter_700Bold',
} as const;

const numeros: TextStyle = { fontVariant: ['tabular-nums'] };

export const tipografia = {
  /** Valor principal do Mês (Disponível). */
  destaque: {
    fontFamily: fontes.negrito,
    fontSize: 40,
    lineHeight: 48,
    letterSpacing: -1,
    ...numeros,
  },
  titulo: {
    fontFamily: fontes.negrito,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.5,
  },
  secao: { fontFamily: fontes.seminegrito, fontSize: 17, lineHeight: 24 },
  corpo: { fontFamily: fontes.regular, fontSize: 16, lineHeight: 24 },
  corpoForte: { fontFamily: fontes.seminegrito, fontSize: 16, lineHeight: 24 },
  rotulo: { fontFamily: fontes.media, fontSize: 14, lineHeight: 20 },
  legenda: { fontFamily: fontes.regular, fontSize: 13, lineHeight: 18 },
  /** Sobretítulo em caixa alta ("MÊS ATUAL", "DISPONÍVEL"). */
  sobretitulo: {
    fontFamily: fontes.seminegrito,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  valor: {
    fontFamily: fontes.seminegrito,
    fontSize: 16,
    lineHeight: 24,
    ...numeros,
  },
  /** Valor de bloco do resumo (Salário, Contas Fixas…). */
  valorGrande: {
    fontFamily: fontes.seminegrito,
    fontSize: 18,
    lineHeight: 24,
    ...numeros,
  },
  campo: {
    fontFamily: fontes.seminegrito,
    fontSize: 20,
    lineHeight: 28,
    ...numeros,
    // Sem isto o Android adiciona espaço extra acima do texto em TextInput.
    ...(Platform.OS === 'android' ? { includeFontPadding: false } : {}),
  },
} satisfies Record<string, TextStyle>;

export type VarianteTexto = keyof typeof tipografia;

/** Tema único: o app é só escuro. Mantido como hook para os componentes. */
export function useCores(): Cores {
  return escuro;
}
