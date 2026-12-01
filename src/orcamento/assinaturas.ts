export type DadosAssinatura = {
  nome: string;
  valorCentavos: number;
};

export type Assinatura = DadosAssinatura & {
  id: string;
  ordem: number;
};

export const VALOR_MAXIMO_ASSINATURA_CENTAVOS = 2_147_483_647;

export function totalAssinaturas(
  assinaturas: readonly Pick<DadosAssinatura, 'valorCentavos'>[],
): number {
  return assinaturas.reduce(
    (total, assinatura) => total + assinatura.valorCentavos,
    0,
  );
}
