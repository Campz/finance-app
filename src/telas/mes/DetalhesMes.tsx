import { useState } from 'react';

import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { Estado } from '@/components/Estado';
import { calcularResumo, type Mes } from '@/orcamento';

import { AbrirMes } from './AbrirMes';
import { ContasFixas } from './ContasFixas';
import { DestaquesAcerto } from './DestaquesAcerto';
import { ListaAssinaturas } from './ListaAssinaturas';
import { ListaComprasParceladas } from './ListaComprasParceladas';
import { ResumoMes } from './ResumoMes';
import { useAcertosMes } from './useAcertosMes';
import { useContasFixas } from './useContasFixas';
import { useItensCartaoMes } from './useItensCartaoMes';

type Props = {
  userId: string;
  mes: Mes;
  aoSalvar: (mes: Mes) => void;
  aoMudarMesAtual?: (mes: Mes | null) => void;
  aoArrastar: (arrastando: boolean) => void;
};

export function DetalhesMes({
  userId,
  mes,
  aoSalvar,
  aoMudarMesAtual,
  aoArrastar,
}: Props) {
  const [editandoResumo, definirEditandoResumo] = useState(false);
  const mesId = mes.id;
  const {
    itens,
    erro,
    carregando,
    tentarNovamente,
    ordemAssinaturas,
    ordemParcelas,
  } = useItensCartaoMes(userId, mesId);
  const listaContas = useContasFixas(userId, mesId);
  const contasFixas = listaContas.contas;
  const acertosMes = useAcertosMes(userId, mesId);
  const nomesPessoas = new Map(
    acertosMes.dados?.pessoas.map(({ id, nome }) => [id, nome]),
  );
  const { contasFixasCentavos, acertos } = calcularResumo({
    ...mes,
    contasFixas,
    acertos: acertosMes.dados?.situacoes,
  });
  const acertosComPessoa =
    acertos?.flatMap((acerto) => {
      const nome = nomesPessoas.get(acerto.pessoaId);
      return nome ? [{ ...acerto, nome }] : [];
    }) ?? [];

  const destaques = (
    <>
      {acertosMes.erroCarga && (
        <Aviso
          tom="perigo"
          titulo="Não foi possível carregar os Acertos"
          mensagem="Confira a conexão e tente de novo."
        >
          <Botao
            titulo="Tentar de novo"
            variante="secundario"
            aoPressionar={acertosMes.recarregar}
          />
        </Aviso>
      )}
      {acertosMes.erroRecebimento && (
        <Aviso
          tom="perigo"
          titulo="Não foi possível marcar o Acerto como recebido"
          mensagem="Confira a conexão e tente de novo."
        />
      )}
      <DestaquesAcerto
        acertos={acertosComPessoa}
        bloqueado={
          acertosMes.bloqueado ||
          listaContas.carregando ||
          listaContas.erroCarga
        }
        aoReceber={acertosMes.receber}
      />
    </>
  );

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
          destaquesAcerto={destaques}
          aoMudarEdicao={definirEditandoResumo}
        />
      )}
      {(!contasFixas || !itens) && destaques}
      <ContasFixas
        mesId={mesId}
        lista={listaContas}
        totalCentavos={contasFixasCentavos}
        nomesPessoas={nomesPessoas}
        acertos={acertosComPessoa}
        aoArrastar={aoArrastar}
      />
      {erroDeCarga}
      {!itens && !erro && <Estado tipo="carregando" titulo="Carregando…" />}
      {itens && (
        <>
          <ListaAssinaturas
            mesId={mesId}
            assinaturas={itens.assinaturas}
            reordenacao={ordemAssinaturas}
            aoArrastar={aoArrastar}
            bloqueada={carregando || erro}
          />
          <ListaComprasParceladas
            mesId={mesId}
            parcelas={itens.parcelas}
            reordenacao={ordemParcelas}
            aoArrastar={aoArrastar}
            bloqueada={carregando || erro}
          />
        </>
      )}
      {aoMudarMesAtual && contasFixas && itens && (
        <AbrirMes
          userId={userId}
          atual={{ ...mes, contasFixas, ...itens }}
          bloqueado={
            editandoResumo ||
            erro ||
            carregando ||
            listaContas.carregando ||
            listaContas.erroCarga ||
            listaContas.reordenacao.pendente ||
            ordemAssinaturas.pendente ||
            ordemParcelas.pendente
          }
          aoMudarMesAtual={aoMudarMesAtual}
        />
      )}
    </>
  );
}
