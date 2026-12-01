import { LinhaValor } from '@/components/LinhaValor';
import { formatarPercentual } from '@/lib/dinheiro';
import { calcularResumo, type SalarioEPercentuais } from '@/orcamento';

export function LinhasResumo({
  valores,
  mostrarSalario = false,
}: {
  valores: SalarioEPercentuais;
  mostrarSalario?: boolean;
}) {
  const resumo = calcularResumo(valores);

  return (
    <>
      <LinhaValor
        rotulo="Disponível"
        centavos={resumo.disponivelCentavos}
        enfase
        empilhada={mostrarSalario}
        tom="primaria"
      />
      {mostrarSalario && (
        <LinhaValor rotulo="Salário" centavos={valores.salarioCentavos} />
      )}
      <LinhaValor
        rotulo="Teto do Cartão"
        centavos={resumo.tetoCartaoCentavos}
        detalhe={`${formatarPercentual(valores.percentualInvestimento)} do Salário`}
      />
      <LinhaValor
        rotulo="Dízimo"
        centavos={resumo.dizimoCentavos}
        detalhe={`${formatarPercentual(valores.percentualDizimo)} do Salário`}
      />
    </>
  );
}
