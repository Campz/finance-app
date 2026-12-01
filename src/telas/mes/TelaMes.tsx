import type { ReactNode } from 'react';

import { Aviso } from '@/components/Aviso';
import { Tela } from '@/components/Tela';
import { formatarMes } from '@/lib/datas';
import type { Mes } from '@/orcamento';

import { DetalhesMes } from './DetalhesMes';

type Props = {
  userId: string;
  mes: Mes;
  aoSalvar: (mes: Mes) => void;
  anterior?: boolean;
  rodape?: ReactNode;
};

export function TelaMes({ userId, mes, aoSalvar, anterior, rodape }: Props) {
  return (
    <Tela
      titulo={formatarMes(mes.ano, mes.mes)}
      sobretitulo={anterior ? 'Mês anterior' : 'Mês Atual'}
      rodape={rodape}
    >
      {anterior && (
        <Aviso tom="atencao" titulo="Alterações aqui não mudam outros Meses." />
      )}
      <DetalhesMes key={mes.id} userId={userId} mes={mes} aoSalvar={aoSalvar} />
    </Tela>
  );
}
