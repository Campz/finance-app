import { calcularResumo, type Mes } from '@/orcamento';

import { ContasFixas } from './ContasFixas';
import { ResumoMes } from './ResumoMes';
import { useContasFixas } from './useContasFixas';

export function OrcamentoDoMes({
  userId,
  mes,
  aoSalvar,
}: {
  userId: string;
  mes: Mes;
  aoSalvar: (mes: Mes) => void;
}) {
  const lista = useContasFixas(userId, mes.id);

  return (
    <>
      {lista.contas && (
        <ResumoMes
          userId={userId}
          mes={mes}
          aoSalvar={aoSalvar}
          contasFixas={lista.contas}
        />
      )}
      <ContasFixas
        mesId={mes.id}
        lista={lista}
        totalCentavos={
          calcularResumo({ ...mes, contasFixas: lista.contas })
            .contasFixasCentavos
        }
      />
    </>
  );
}
