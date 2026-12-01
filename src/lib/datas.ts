const NOMES_DOS_MESES = [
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
] as const;

function exigirMes(mes: number) {
  if (!Number.isInteger(mes) || mes < 1 || mes > 12) {
    throw new RangeError(`Mês inválido: ${mes}`);
  }
}

/** (2026, 12) → "Dezembro de 2026". Mês de 1 a 12. */
export function formatarMes(ano: number, mes: number): string {
  exigirMes(mes);
  return `${NOMES_DOS_MESES[mes - 1]} de ${ano}`;
}

/** (2026, 12) → "dez/2026", para listas compactas (Histórico). */
export function formatarMesCurto(ano: number, mes: number): string {
  exigirMes(mes);
  return `${NOMES_DOS_MESES[mes - 1].slice(0, 3).toLowerCase()}/${ano}`;
}
