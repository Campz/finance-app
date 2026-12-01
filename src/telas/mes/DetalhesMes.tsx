import { Botao } from '@/components/Botao';
import { Estado } from '@/components/Estado';
import type { Mes } from '@/orcamento';

import { ListaAssinaturas } from './ListaAssinaturas';
import { ListaComprasParceladas } from './ListaComprasParceladas';
import { ResumoMes } from './ResumoMes';
import { useItensCartaoMes } from './useItensCartaoMes';

type Props = {
  userId: string;
  mes: Mes;
  aoSalvar: (mes: Mes) => void;
};

export function DetalhesMes({ userId, mes, aoSalvar }: Props) {
  const mesId = mes.id;
  const { itens, erro, tentarNovamente } = useItensCartaoMes(userId, mesId);

  const erroDeCarga = erro && (
    <Estado
      tipo="erro"
      titulo="Não foi possível carregar"
      mensagem="Confira a conexão e tente de novo."
    >
      <Botao titulo="Tentar de novo" aoPressionar={tentarNovamente} />
    </Estado>
  );

  if (!itens) {
    return erro ? (
      erroDeCarga
    ) : (
      <Estado tipo="carregando" titulo="Carregando…" />
    );
  }

  return (
    <>
      <ResumoMes
        userId={userId}
        mes={mes}
        aoSalvar={aoSalvar}
        assinaturas={itens.assinaturas}
        parcelas={itens.parcelas}
      />
      {erroDeCarga}
      <ListaAssinaturas mesId={mesId} assinaturas={itens.assinaturas} />
      <ListaComprasParceladas mesId={mesId} parcelas={itens.parcelas} />
    </>
  );
}
