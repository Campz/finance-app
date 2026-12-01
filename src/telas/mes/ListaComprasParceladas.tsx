import { router } from 'expo-router';

import { Botao } from '@/components/Botao';
import { Cartao } from '@/components/Cartao';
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
      acao={
        <Botao
          variante="texto"
          titulo="Adicionar"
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
            aoPressionar={() => abrirFormulario(id)}
            dicaAcessibilidade={`Editar ${nome}`}
          />
        ),
      )}
      <LinhaValor rotulo="Total" centavos={totalParcelasCentavos(parcelas)} />
    </Cartao>
  );
}
