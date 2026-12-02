import { router } from 'expo-router';

import { Botao } from '@/components/Botao';
import { Cartao, Divisoria } from '@/components/Cartao';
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
      icone={{ nome: 'autorenew', categoria: 'assinatura' }}
      acao={
        <Botao
          variante="texto"
          titulo="Adicionar"
          icone="plus"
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
          icone={{ nome: 'autorenew', categoria: 'assinatura' }}
          aoPressionar={() => abrirFormulario(id)}
          dicaAcessibilidade={`Editar ${nome}`}
        />
      ))}
      <Divisoria />
      <LinhaValor
        rotulo="Total"
        centavos={totalAssinaturas(assinaturas)}
        total
      />
    </Cartao>
  );
}
