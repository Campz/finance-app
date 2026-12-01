import { useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { Texto } from '@/components/Texto';
import { useCores } from '@/components/tema';
import { atualizarSalarioEPercentuais } from '@/dados/mes';
import {
  calcularResumo,
  type EntradaResumo,
  type Mes,
  type SalarioEPercentuais,
} from '@/orcamento';

import { CamposOrcamento, useRascunhoOrcamento } from './CamposOrcamento';
import { CartaoResumo } from './CartaoResumo';
import { LinhasResumo } from './LinhasResumo';

type Props = {
  userId: string;
  mes: Mes;
  contasFixas?: EntradaResumo['contasFixas'];
  aoSalvar: (mes: Mes) => void;
  assinaturas?: EntradaResumo['assinaturas'];
  parcelas?: EntradaResumo['parcelas'];
  destaquesAcerto?: ReactNode;
  aoMudarEdicao?: (editando: boolean) => void;
};

const CAMPOS = [
  'salarioCentavos',
  'percentualDizimo',
  'percentualInvestimento',
] as const;

function EdicaoResumo({
  userId,
  mes,
  contasFixas,
  aoSalvar,
  aoConcluir,
  assinaturas,
  parcelas,
  destaquesAcerto,
}: Props & { aoConcluir: () => void }) {
  const rascunho = useRascunhoOrcamento({
    salarioCentavos: mes.salarioCentavos,
    percentualDizimo: mes.percentualDizimo,
    percentualInvestimento: mes.percentualInvestimento,
  });
  const [estado, definirEstado] = useState<'salvando' | 'salvo' | 'erro'>(
    'salvo',
  );
  const [concluindo, definirConcluindo] = useState(false);
  const salvo = useRef<Partial<SalarioEPercentuais>>(rascunho.valores);
  const fila = useRef(Promise.resolve(true));
  const cores = useCores();
  const valores = { ...rascunho.valores, contasFixas, assinaturas, parcelas };
  const resumo = calcularResumo(valores);
  const temAlteracoes = CAMPOS.some(
    (campo) => rascunho.valores[campo] !== mes[campo],
  );

  function salvar() {
    if (!rascunho.valido) return Promise.resolve(false);
    const valores = rascunho.valores;

    // Cada gravação parte da última confirmada, inclusive quando blur e
    // Concluir disparam em sequência. Só enviamos os campos alterados.
    const gravacao = fila.current.then(async () => {
      const alteracoes: Partial<SalarioEPercentuais> = {};
      for (const campo of CAMPOS) {
        if (valores[campo] !== salvo.current[campo]) {
          alteracoes[campo] = valores[campo];
        }
      }

      if (Object.keys(alteracoes).length === 0) return true;

      definirEstado('salvando');
      try {
        const atualizado = await atualizarSalarioEPercentuais(
          userId,
          mes.id,
          alteracoes,
        );
        salvo.current = { ...salvo.current, ...alteracoes };
        aoSalvar(atualizado);
        return true;
      } catch (erro) {
        console.error('Falha ao salvar Salário e percentuais', erro);
        // Sem resposta de sucesso, o servidor já pode ter aplicado a gravação.
        const confirmados = { ...salvo.current };
        for (const campo of CAMPOS) {
          if (campo in alteracoes) delete confirmados[campo];
        }
        salvo.current = confirmados;
        return false;
      }
    });
    fila.current = gravacao;
    void gravacao.then((sucesso) => {
      if (fila.current === gravacao) definirEstado(sucesso ? 'salvo' : 'erro');
    });

    return gravacao;
  }

  async function concluir() {
    definirConcluindo(true);
    if (await salvar()) aoConcluir();
    else definirConcluindo(false);
  }

  return (
    <CartaoResumo
      resumo={resumo}
      destaques={destaquesAcerto}
      acao={
        <Botao
          variante="texto"
          titulo="Concluir"
          aoPressionar={concluir}
          desabilitado={!rascunho.valido}
          carregando={concluindo}
        />
      }
    >
      <CamposOrcamento
        rascunho={rascunho}
        bloqueado={concluindo}
        aoSairDoCampo={() => {
          if (!concluindo) void salvar();
        }}
      />
      {estado === 'erro' ? (
        <Aviso tom="perigo" titulo="Não foi possível salvar">
          <Botao
            variante="texto"
            titulo="Tentar de novo"
            desabilitado={!rascunho.valido || concluindo}
            aoPressionar={salvar}
          />
        </Aviso>
      ) : (
        (estado === 'salvando' || (!temAlteracoes && rascunho.valido)) && (
          <Texto
            variante="legenda"
            tom="secundario"
            accessibilityLiveRegion="polite"
          >
            {estado === 'salvando' ? 'Salvando…' : 'Salvo'}
          </Texto>
        )
      )}
      <View
        style={{
          borderBottomColor: cores.borda,
          borderBottomWidth: StyleSheet.hairlineWidth,
        }}
      />
      <LinhasResumo valores={valores} resumo={resumo} />
    </CartaoResumo>
  );
}

export function ResumoMes(props: Props) {
  const [editando, definirEditando] = useState(false);

  function mudarEdicao(ativa: boolean) {
    definirEditando(ativa);
    props.aoMudarEdicao?.(ativa);
  }

  if (editando) {
    return <EdicaoResumo {...props} aoConcluir={() => mudarEdicao(false)} />;
  }

  const valores = {
    ...props.mes,
    contasFixas: props.contasFixas,
    assinaturas: props.assinaturas,
    parcelas: props.parcelas,
  };
  const resumo = calcularResumo(valores);

  return (
    <CartaoResumo
      resumo={resumo}
      destaques={props.destaquesAcerto}
      acao={
        <Botao
          variante="texto"
          titulo="Editar"
          aoPressionar={() => mudarEdicao(true)}
        />
      }
    >
      <LinhasResumo valores={valores} resumo={resumo} mostrarSalario />
    </CartaoResumo>
  );
}
