import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';

import { Botao } from '@/components/Botao';
import { Estado } from '@/components/Estado';
import { listarAssinaturas } from '@/dados/assinaturas';
import { calcularResumo, type Assinatura, type Mes } from '@/orcamento';

import { ContasFixas } from './ContasFixas';
import { ListaAssinaturas } from './ListaAssinaturas';
import { ResumoMes } from './ResumoMes';
import { useContasFixas } from './useContasFixas';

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
  const listaContas = useContasFixas(userId, mesId);
  const contasFixas = listaContas.contas;
  const { contasFixasCentavos } = calcularResumo({ ...mes, contasFixas });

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

  return (
    <>
      {contasFixas && assinaturas && (
        <ResumoMes
          userId={userId}
          mes={mes}
          aoSalvar={aoSalvar}
          contasFixas={contasFixas}
          assinaturas={assinaturas}
        />
      )}
      <ContasFixas
        mesId={mesId}
        lista={listaContas}
        totalCentavos={contasFixasCentavos}
      />
      {erroDeCarga}
      {!assinaturas && !erro && (
        <Estado tipo="carregando" titulo="Carregando…" />
      )}
      {assinaturas && (
        <ListaAssinaturas mesId={mesId} assinaturas={assinaturas} />
      )}
    </>
  );
}
