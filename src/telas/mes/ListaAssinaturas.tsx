import { router } from 'expo-router';

import { Botao } from '@/components/Botao';
import { Cartao } from '@/components/Cartao';
import { LinhaValor } from '@/components/LinhaValor';
import { Texto } from '@/components/Texto';
import { totalAssinaturas, type Assinatura } from '@/orcamento';

export function ListaAssinaturas({
  mesId,
  assinaturas,
}: {
  mesId: string;
  assinaturas: readonly Assinatura[];
}) {
  function abrirFormulario(id?: string) {
    router.push({
      pathname: '/assinatura',
      params: { mesId, id },
    });
  }

  return (
    <Cartao
      titulo="Assinaturas"
      acao={
        <Botao
          variante="texto"
          titulo="Adicionar"
          aoPressionar={() => abrirFormulario()}
        />
      }
    >
      {assinaturas.length === 0 && (
        <Texto variante="legenda" tom="secundario">
          Nenhuma Assinatura neste Mês.
        </Texto>
      )}
      {assinaturas.map(({ id, nome, valorCentavos }) => (
        <LinhaValor
          key={id}
          rotulo={nome}
          centavos={valorCentavos}
          aoPressionar={() => abrirFormulario(id)}
          dicaAcessibilidade={`Editar ${nome}`}
        />
      ))}
      <LinhaValor rotulo="Total" centavos={totalAssinaturas(assinaturas)} />
    </Cartao>
  );
}
