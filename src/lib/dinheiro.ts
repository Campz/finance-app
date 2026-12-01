// Formatação e entrada de valores na interface. Sem regra de negócio:
// aqui só se converte entre centavos inteiros / percentuais e texto pt-BR.

/** Maior quantidade de dígitos aceita no campo de dinheiro (R$ 999.999.999,99). */
export const MAX_DIGITOS_DINHEIRO = 11;

const NBSP = ' ';

const moeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const decimal = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const percentual = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

function exigirCentavos(centavos: number) {
  if (!Number.isSafeInteger(centavos)) {
    throw new RangeError(`Valor em centavos inválido: ${centavos}`);
  }
}

/** Separa "R$" e o número com espaço não separável, em qualquer plataforma. */
function normalizarEspacos(texto: string) {
  return texto.replace(/\s/g, NBSP);
}

/** 123456 → "R$ 1.234,56"; -1234 → "-R$ 12,34". O espaço é não separável. */
export function formatarBRL(centavos: number): string {
  exigirCentavos(centavos);
  // Evita "-R$ 0,00" quando chega -0.
  const reais = centavos === 0 ? 0 : centavos / 100;
  return normalizarEspacos(moeda.format(reais));
}

/** 123456 → "1.234,56" (sem símbolo nem sinal); usado dentro do campo de dinheiro. */
export function formatarCentavosParaEntrada(centavos: number): string {
  exigirCentavos(centavos);
  return decimal.format(Math.abs(centavos) / 100);
}

/**
 * Lê o que o usuário digitou no campo de dinheiro como centavos.
 * Só os dígitos contam, da esquerda para a direita, preenchendo pelos centavos:
 * "3492,00" → 349200, "1.234,5" → 12345, "" → 0. Dígitos além de
 * MAX_DIGITOS_DINHEIRO são descartados (o valor anterior se mantém).
 */
export function textoParaCentavos(texto: string): number {
  const digitos = texto.replace(/\D/g, '').replace(/^0+/, '');
  if (!digitos) return 0;
  return Number(digitos.slice(0, MAX_DIGITOS_DINHEIRO));
}

/** 35 → "35%", 5.5 → "5,5%", 12.75 → "12,75%". */
export function formatarPercentual(valor: number): string {
  return `${percentual.format(valor)}%`;
}

/** 5.5 → "5,5"; usado como texto inicial do campo de percentual. */
export function percentualParaTextoEntrada(valor: number): string {
  return percentual.format(valor).replace(/\./g, '');
}

/**
 * Limpa a digitação no campo de percentual: mantém dígitos e uma vírgula
 * (ponto vira vírgula), no máximo 3 dígitos inteiros e 2 decimais.
 * "12.345" → "12,34"; "abc5" → "5"; "1000" → "100".
 */
export function sanitizarEntradaPercentual(texto: string): string {
  const limpo = texto.replace(/\./g, ',').replace(/[^\d,]/g, '');
  const [inteiro = '', ...resto] = limpo.split(',');
  const inteiroLimitado = inteiro.slice(0, 3);
  if (resto.length === 0) return inteiroLimitado;
  return `${inteiroLimitado},${resto.join('').slice(0, 2)}`;
}

/**
 * "35" → 35, "5,5" → 5.5, "12,75%" → 12.75. Retorna null quando vazio,
 * malformado ou fora de 0–100.
 */
export function textoParaPercentual(texto: string): number | null {
  const normalizado = texto.trim().replace(/%$/, '').trim().replace(',', '.');
  if (!/^\d{1,3}(\.\d{1,2})?$|^\d{0,3}\.\d{1,2}$/.test(normalizado)) {
    return null;
  }
  const valor = Number(normalizado);
  if (!Number.isFinite(valor) || valor < 0 || valor > 100) return null;
  return valor;
}
