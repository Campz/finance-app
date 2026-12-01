import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';

import { Botao } from '@/components/Botao';
import { Estado } from '@/components/Estado';
import { listarAssinaturas } from '@/dados/assinaturas';
import type { Assinatura, Mes } from '@/orcamento';

import { ListaAssinaturas } from './ListaAssinaturas';
import { ResumoMes } from './ResumoMes';

type Props = {
  userId: string;
  mes: Mes;
  aoSalvar: (mes: Mes) => void;
};

export function DetalhesMes({ userId, mes, aoSalvar }: Props) {
  const [assinaturas, definirAssinaturas] = useState<Assinatura[]>();
  const [erro, definirErro] = useState(false);
  const [tentativa, definirTentativa] = useState(0);
  const focado = useIsFocused();
  const mesId = mes.id;

  useEffect(() => {
    if (!focado) return;
    let ativa = true;
    void listarAssinaturas(userId, mesId).then(
      (lista) => {
        if (!ativa) return;
        definirAssinaturas(lista);
        definirErro(false);
      },
      (falha) => {
        if (!ativa) return;
        console.error('Falha ao carregar Assinaturas', falha);
        definirErro(true);
      },
    );
    return () => {
      ativa = false;
    };
  }, [focado, mesId, tentativa, userId]);

  const erroDeCarga = erro && (
    <Estado
      tipo="erro"
      titulo="Não foi possível carregar"
      mensagem="Confira a conexão e tente de novo."
    >
      <Botao
        titulo="Tentar de novo"
        aoPressionar={() => {
          definirErro(false);
          definirTentativa((atual) => atual + 1);
        }}
      />
    </Estado>
  );

  if (!assinaturas) {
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
        assinaturas={assinaturas}
      />
      {erroDeCarga}
      <ListaAssinaturas mesId={mesId} assinaturas={assinaturas} />
    </>
  );
}
