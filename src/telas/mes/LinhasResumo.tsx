import { LinhaValor } from '@/components/LinhaValor';
import { formatarPercentual } from '@/lib/dinheiro';
import { calcularResumo, type EntradaResumo, type Resumo } from '@/orcamento';

export function LinhasResumo({
  valores,
  resumo = calcularResumo(valores),
  mostrarSalario = false,
}: {
  valores: EntradaResumo;
  resumo?: Resumo;
  mostrarSalario?: boolean;
}) {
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
      {valores.contasFixas && (
        <LinhaValor
          rotulo="Contas Fixas"
          detalhe="sua parte"
          centavos={resumo.contasFixasCentavos}
        />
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
