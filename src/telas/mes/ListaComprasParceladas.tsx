import { router } from 'expo-router';

import { Botao } from '@/components/Botao';
import { Cartao, Divisoria } from '@/components/Cartao';
import { LinhaValor } from '@/components/LinhaValor';
import { Texto } from '@/components/Texto';
import { totalParcelasCentavos, type CompraParcelada } from '@/orcamento';

export function ListaComprasParceladas({
  mesId,
  parcelas,
}: {
  mesId: string;
  parcelas: readonly CompraParcelada[];
}) {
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
      {parcelas.map(
        ({ id, nome, valorParcelaCentavos, parcelaAtual, totalParcelas }) => (
          <LinhaValor
            key={id}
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
        ),
      )}
      <Divisoria />
      <LinhaValor
        rotulo="Total"
        centavos={totalParcelasCentavos(parcelas)}
        total
      />
    </Cartao>
  );
}
