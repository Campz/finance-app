import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { Cartao } from '@/components/Cartao';
import { Texto } from '@/components/Texto';
import { IconeCirculo, type NomeIcone } from '@/components/Icone';
import { espaco, raio, useCores, type Categoria } from '@/components/tema';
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
        icone="calendar-arrow-right"
        expandido
        desabilitado={bloqueado}
        aoPressionar={() => definirConfirmando(true)}
      />
    );
  }

  return (
    <Cartao
      titulo={`${titulo}?`}
      icone={{ nome: 'calendar-arrow-right', categoria: 'primaria' }}
    >
      <Texto tom="secundario">
        Copia Salário, percentuais, Contas Fixas e Assinaturas; avança as
        Parcelas; Compras Parceladas quitadas não entram.
      </Texto>
      <View style={estilos.grade}>
        <Contagem
          rotulo="Contas Fixas"
          quantidade={proximo.contasFixas.length}
          icone="receipt-text-outline"
          categoria="contaFixa"
        />
        <Contagem
          rotulo="Assinaturas"
          quantidade={proximo.assinaturas.length}
          icone="autorenew"
          categoria="assinatura"
        />
        <Contagem
          rotulo="Parcelas avançadas"
          quantidade={proximo.parcelas.length}
          icone="credit-card-clock-outline"
          categoria="compraParcelada"
        />
        <Contagem
          rotulo="Quitadas"
          quantidade={atual.parcelas.length - proximo.parcelas.length}
          icone="check-decagram-outline"
          categoria="primaria"
        />
      </View>
      <Texto variante="legenda" tom="secundario">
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
          variante="texto"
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

function Contagem({
  rotulo,
  quantidade,
  icone,
  categoria,
}: {
  rotulo: string;
  quantidade: number;
  icone: NomeIcone;
  categoria: Categoria;
}) {
  const cores = useCores();
  return (
    <View
      accessible
      accessibilityLabel={`${rotulo}: ${quantidade}`}
      style={[estilos.contagem, { backgroundColor: cores.superficieElevada }]}
    >
      <IconeCirculo nome={icone} categoria={categoria} tamanho={32} />
      <View style={estilos.textoContagem}>
        <Texto variante="valorGrande">{quantidade}</Texto>
        <Texto variante="legenda" tom="secundario">
          {rotulo}
        </Texto>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.xs },
  contagem: {
    flexGrow: 1,
    flexBasis: 140,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
    padding: espaco.sm,
    borderRadius: raio.bloco,
  },
  textoContagem: { flex: 1 },
  acoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: espaco.xs,
    marginTop: espaco.xs,
  },
});
