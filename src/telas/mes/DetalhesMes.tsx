import { Botao } from '@/components/Botao';
import { Estado } from '@/components/Estado';
import { calcularResumo, type Mes } from '@/orcamento';

import { ContasFixas } from './ContasFixas';
import { ListaAssinaturas } from './ListaAssinaturas';
import { ListaComprasParceladas } from './ListaComprasParceladas';
import { ResumoMes } from './ResumoMes';
import { useContasFixas } from './useContasFixas';
import { useItensCartaoMes } from './useItensCartaoMes';

type Props = {
  userId: string;
  mes: Mes;
  aoSalvar: (mes: Mes) => void;
};

export function DetalhesMes({ userId, mes, aoSalvar }: Props) {
  const mesId = mes.id;
  const { itens, erro, tentarNovamente } = useItensCartaoMes(userId, mesId);
  const listaContas = useContasFixas(userId, mesId);
  const contasFixas = listaContas.contas;
  const { contasFixasCentavos } = calcularResumo({ ...mes, contasFixas });

  const erroDeCarga = erro && (
    <Estado
      tipo="erro"
      titulo="Não foi possível carregar"
      mensagem="Confira a conexão e tente de novo."
    >
      <Botao titulo="Tentar de novo" aoPressionar={tentarNovamente} />
    </Estado>
  );

  return (
    <>
      {contasFixas && itens && (
        <ResumoMes
          userId={userId}
          mes={mes}
          aoSalvar={aoSalvar}
          contasFixas={contasFixas}
          assinaturas={itens.assinaturas}
          parcelas={itens.parcelas}
        />
      )}
      <ContasFixas
        mesId={mesId}
        lista={listaContas}
        totalCentavos={contasFixasCentavos}
      />
      {erroDeCarga}
      {!itens && !erro && <Estado tipo="carregando" titulo="Carregando…" />}
      {itens && (
        <>
          <ListaAssinaturas mesId={mesId} assinaturas={itens.assinaturas} />
          <ListaComprasParceladas mesId={mesId} parcelas={itens.parcelas} />
        </>
      )}
    </>
  );
}
