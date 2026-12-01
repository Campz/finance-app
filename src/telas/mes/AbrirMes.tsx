import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { Cartao } from '@/components/Cartao';
import { Texto } from '@/components/Texto';
import { espaco } from '@/components/tema';
import {
  abrirProximoMes,
  buscarMesAtual,
  MesAtualDesatualizado,
} from '@/dados/mes';
import { formatarMes } from '@/lib/datas';
import { abrirMes, type Mes, type MesComItens } from '@/orcamento';

type Props = {
  userId: string;
  atual: MesComItens;
  bloqueado: boolean;
  aoMudarMesAtual: (mes: Mes | null) => void;
};

export function AbrirMes({ userId, atual, bloqueado, aoMudarMesAtual }: Props) {
  const [confirmando, definirConfirmando] = useState(false);
  const [ocupado, definirOcupado] = useState(false);
  const [falhou, definirFalhou] = useState(false);
  const [desatualizado, definirDesatualizado] = useState(false);
  const emAndamento = useRef(false);

  const proximo = abrirMes(atual);
  const titulo = `Abrir ${formatarMes(proximo.ano, proximo.mes)}`;

  async function confirmar() {
    if (emAndamento.current || bloqueado) return;

    emAndamento.current = true;
    definirOcupado(true);
    definirFalhou(false);
    try {
      const mes = desatualizado
        ? await buscarMesAtual(userId)
        : await abrirProximoMes(atual.id);
      aoMudarMesAtual(mes);
    } catch (erro) {
      console.error('Falha ao abrir o Mês seguinte', erro);
      if (erro instanceof MesAtualDesatualizado) definirDesatualizado(true);
      else definirFalhou(true);
    } finally {
      emAndamento.current = false;
      definirOcupado(false);
    }
  }

  if (!confirmando) {
    return (
      <Botao
        variante="secundario"
        titulo={titulo}
        desabilitado={bloqueado}
        aoPressionar={() => definirConfirmando(true)}
      />
    );
  }

  return (
    <Cartao titulo={`${titulo}?`}>
      <Texto>
        Copia Salário, percentuais, Contas Fixas e Assinaturas; avança as
        Parcelas; Compras Parceladas quitadas não entram.
      </Texto>
      <Texto>
        Contas Fixas: {proximo.contasFixas.length} · Assinaturas:{' '}
        {proximo.assinaturas.length} · Parcelas avançadas:{' '}
        {proximo.parcelas.length} · Quitadas:{' '}
        {atual.parcelas.length - proximo.parcelas.length}
      </Texto>
      <Texto>
        No novo Mês, as Contas Fixas começam não pagas e os Acertos, não
        recebidos.
      </Texto>
      {falhou && (
        <Aviso
          tom="perigo"
          titulo={
            desatualizado
              ? 'Não foi possível atualizar o Mês Atual'
              : 'Não foi possível abrir o Mês'
          }
          mensagem="Confira a conexão e tente de novo."
        />
      )}
      {desatualizado && !falhou && (
        <Aviso
          tom="atencao"
          titulo="O Mês Atual mudou"
          mensagem="Atualize a tela para ver o Mês Atual."
        />
      )}
      <View style={estilos.acoes}>
        <Botao
          titulo="Cancelar"
          variante="secundario"
          desabilitado={ocupado}
          aoPressionar={() => {
            definirConfirmando(false);
            definirFalhou(false);
            definirDesatualizado(false);
          }}
        />
        <Botao
          titulo={
            desatualizado
              ? 'Atualizar Mês Atual'
              : falhou
                ? 'Tentar de novo'
                : 'Abrir Mês'
          }
          carregando={ocupado}
          desabilitado={bloqueado}
          aoPressionar={confirmar}
        />
      </View>
    </Cartao>
  );
}

const estilos = StyleSheet.create({
  acoes: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.xs },
});
