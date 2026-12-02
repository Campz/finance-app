import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { formatarBRL } from '@/lib/dinheiro';
import type { Acerto } from '@/orcamento';

export type AcertoComPessoa = Acerto & { nome: string };

export function DestaquesAcerto({
  acertos,
  bloqueado,
  aoReceber,
}: {
  acertos: readonly AcertoComPessoa[];
  bloqueado: boolean;
  aoReceber: (pessoaId: string) => void;
}) {
  return acertos
    .filter(({ recebido, valorCentavos }) => !recebido && valorCentavos > 0)
    .map(({ pessoaId, nome, valorCentavos }) => (
      <Aviso
        key={pessoaId}
        tom="destaque"
        titulo={`A receber de ${nome}: ${formatarBRL(valorCentavos)}`}
      >
        <Botao
          titulo="Marcar como recebido"
          variante="secundario"
          icone="check"
          accessibilityLabel={`Marcar Acerto com ${nome} como recebido`}
          desabilitado={bloqueado}
          aoPressionar={() => aoReceber(pessoaId)}
        />
      </Aviso>
    ));
}
