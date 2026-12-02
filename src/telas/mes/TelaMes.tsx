import { useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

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
  aoMudarMesAtual?: (mes: Mes | null) => void;
  /** Mês aberto pelo Histórico: botão de voltar acima do título. */
  aoVoltar?: () => void;
};

export function TelaMes({
  userId,
  mes,
  aoSalvar,
  anterior,
  aoMudarMesAtual,
  aoVoltar,
}: Props) {
  const [arrastando, definirArrastando] = useState(false);
  return (
    <GestureHandlerRootView>
      <Tela
        rolagemBloqueada={arrastando}
        titulo={formatarMes(mes.ano, mes.mes)}
        sobretitulo={anterior ? 'Mês anterior' : 'Mês Atual'}
        voltar={aoVoltar && { titulo: 'Histórico', aoPressionar: aoVoltar }}
      >
        {anterior && (
          <Aviso
            tom="atencao"
            titulo="Alterações aqui não mudam outros Meses."
          />
        )}
        <DetalhesMes
          key={mes.id}
          userId={userId}
          mes={mes}
          aoSalvar={aoSalvar}
          aoMudarMesAtual={aoMudarMesAtual}
          aoArrastar={definirArrastando}
        />
      </Tela>
    </GestureHandlerRootView>
  );
}
