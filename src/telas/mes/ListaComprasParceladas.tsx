import { router } from 'expo-router';

import { Botao } from '@/components/Botao';
import { Cartao, Divisoria } from '@/components/Cartao';
import { LinhaValor } from '@/components/LinhaValor';
import { Texto } from '@/components/Texto';
import { totalParcelasCentavos, type CompraParcelada } from '@/orcamento';

import { ListaReordenavel, type ControleLista } from './ListaReordenavel';

export function ListaComprasParceladas({
  mesId,
  parcelas,
  ...controle
}: {
  mesId: string;
  parcelas: readonly CompraParcelada[];
} & ControleLista) {
  function abrirFormulario(id?: string) {
    router.push({
      pathname: '/compra-parcelada',
      params: { mesId, id },
    });
  }

  return (
    <Cartao
      titulo="Compras Parceladas"
      icone={{
        nome: 'credit-card-clock-outline',
        categoria: 'compraParcelada',
      }}
      acao={
        <Botao
          variante="texto"
          titulo="Adicionar"
          icone="plus"
          aoPressionar={() => abrirFormulario()}
        />
      }
    >
      {parcelas.length === 0 && (
        <Texto variante="legenda" tom="secundario">
          Nenhuma Compra Parcelada neste Mês.
        </Texto>
      )}
      <ListaReordenavel
        itens={parcelas}
        {...controle}
        renderizar={({
          id,
          nome,
          valorParcelaCentavos,
          parcelaAtual,
          totalParcelas,
        }) => (
          <LinhaValor
            rotulo={nome}
            detalhe={
              parcelaAtual === totalParcelas
                ? `Última parcela, ${parcelaAtual}/${totalParcelas}`
                : `Parcela ${parcelaAtual}/${totalParcelas}`
            }
            centavos={valorParcelaCentavos}
            icone={{
              nome: 'credit-card-clock-outline',
              categoria: 'compraParcelada',
            }}
            aoPressionar={() => abrirFormulario(id)}
            dicaAcessibilidade={`Editar ${nome}`}
          />
        )}
      />
      <Divisoria />
      <LinhaValor
        rotulo="Total"
        centavos={totalParcelasCentavos(parcelas)}
        total
      />
    </Cartao>
  );
}
