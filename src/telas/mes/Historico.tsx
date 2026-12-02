import { useIsFocused, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { Estado } from '@/components/Estado';
import { Icone } from '@/components/Icone';
import { Tela } from '@/components/Tela';
import { Texto } from '@/components/Texto';
import { ValorBRL } from '@/components/ValorBRL';
import { espaco, raio, useCores } from '@/components/tema';
import { listarMeses } from '@/dados/mes';
import { formatarMes, formatarMesCurto } from '@/lib/datas';
import { formatarBRL } from '@/lib/dinheiro';
import { calcularResumo } from '@/orcamento';

export function Historico({ userId }: { userId: string }) {
  const router = useRouter();
  const [meses, definirMeses] =
    useState<Awaited<ReturnType<typeof listarMeses>>>();
  const [erro, definirErro] = useState(false);
  const [tentativa, definirTentativa] = useState(0);

  const focada = useIsFocused();

  useEffect(() => {
    if (!focada) return;
    let ativa = true;
    void listarMeses(userId).then(
      (resultado) => {
        if (!ativa) return;
        definirMeses(resultado);
        definirErro(false);
      },
      (falha) => {
        if (!ativa) return;
        console.error('Falha ao carregar o Histórico', falha);
        definirErro(true);
      },
    );
    return () => {
      ativa = false;
    };
  }, [focada, userId, tentativa]);

  const tentarDeNovo = (
    <Botao
      titulo="Tentar de novo"
      aoPressionar={() => {
        definirErro(false);
        definirTentativa((atual) => atual + 1);
      }}
    />
  );

  if (!meses?.length) {
    return (
      <Tela titulo="Histórico" centralizada>
        {erro ? (
          <Estado
            tipo="erro"
            titulo="Não foi possível carregar"
            mensagem="Confira a conexão e tente de novo."
          >
            {tentarDeNovo}
          </Estado>
        ) : meses ? (
          <Estado
            tipo="vazio"
            titulo="Nenhum Mês ainda"
            mensagem="Crie seu primeiro Mês para começar o Histórico."
          >
            <Botao
              titulo="Criar primeiro Mês"
              aoPressionar={() =>
                router.navigate({ pathname: '/', params: { criar: 'sim' } })
              }
            />
          </Estado>
        ) : (
          <Estado tipo="carregando" titulo="Carregando…" />
        )}
      </Tela>
    );
  }

  return (
    <Tela titulo="Histórico">
      {erro && (
        <Aviso
          tom="perigo"
          titulo="Não foi possível carregar"
          mensagem="Confira a conexão e tente de novo."
        >
          {tentarDeNovo}
        </Aviso>
      )}
      {meses.map((mes, indice) => (
        <CartaoMes
          key={mes.id}
          mes={mes}
          atual={indice === 0}
          aoPressionar={() =>
            router.push({ pathname: '/mes/[id]', params: { id: mes.id } })
          }
        />
      ))}
    </Tela>
  );
}

type MesListado = Awaited<ReturnType<typeof listarMeses>>[number];

const NOMES_CURTOS = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
] as const;

function CartaoMes({
  mes,
  atual,
  aoPressionar,
}: {
  mes: MesListado;
  atual: boolean;
  aoPressionar: () => void;
}) {
  const cores = useCores();
  const resumo = calcularResumo(mes);
  const numeros = [
    { rotulo: 'Salário', centavos: mes.salarioCentavos },
    { rotulo: 'Contas Fixas', centavos: resumo.contasFixasCentavos },
    { rotulo: 'Gasto no Cartão', centavos: resumo.gastoCartaoCentavos },
    { rotulo: 'Investimento', centavos: resumo.investimentoCentavos },
  ];
  const disponivel = resumo.disponivelCentavos;
  const rotuloAcessivel = [
    formatarMesCurto(mes.ano, mes.mes),
    `Disponível ${disponivel < 0 ? 'menos ' : ''}${formatarBRL(Math.abs(disponivel))}`,
    ...numeros.map(
      ({ rotulo, centavos }) => `${rotulo} ${formatarBRL(centavos)}`,
    ),
  ].join(', ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotuloAcessivel}
      accessibilityHint={`Abrir ${formatarMes(mes.ano, mes.mes)}`}
      onPress={aoPressionar}
      style={({ pressed }) => [
        estilos.cartao,
        {
          backgroundColor: pressed ? cores.superficieElevada : cores.superficie,
          borderColor: atual ? cores.primaria + '66' : cores.borda,
        },
      ]}
    >
      <View style={estilos.topo}>
        <View
          style={[
            estilos.selo,
            {
              backgroundColor: atual
                ? cores.primariaSuave
                : cores.superficieElevada,
            },
          ]}
        >
          <Texto
            variante="corpoForte"
            tom={atual ? 'primaria' : 'padrao'}
            style={estilos.seloMes}
          >
            {NOMES_CURTOS[mes.mes - 1]}
          </Texto>
          <Texto variante="legenda" tom="secundario">
            {mes.ano}
          </Texto>
        </View>
        <View style={estilos.titulo}>
          <View style={estilos.linhaTitulo}>
            <Texto variante="corpoForte">{formatarMes(mes.ano, mes.mes)}</Texto>
            {atual && (
              <View
                style={[
                  estilos.etiqueta,
                  { backgroundColor: cores.primariaSuave },
                ]}
              >
                <Texto variante="legenda" tom="primaria">
                  Atual
                </Texto>
              </View>
            )}
          </View>
          <View style={estilos.disponivel}>
            <Texto variante="legenda" tom="secundario">
              Disponível
            </Texto>
            <ValorBRL
              centavos={disponivel}
              variante="valorGrande"
              tom="primaria"
            />
          </View>
        </View>
        <Icone nome="chevron-right" cor={cores.textoSecundario} />
      </View>
      <View style={[estilos.numeros, { borderTopColor: cores.borda }]}>
        {numeros.map(({ rotulo, centavos }) => (
          <View key={rotulo} style={estilos.numero}>
            <Texto variante="legenda" tom="secundario">
              {rotulo}
            </Texto>
            <ValorBRL centavos={centavos} variante="rotulo" />
          </View>
        ))}
      </View>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  cartao: {
    borderRadius: raio.cartao,
    borderWidth: 1,
    padding: espaco.md,
    gap: espaco.sm,
  },
  topo: { flexDirection: 'row', alignItems: 'center', gap: espaco.sm },
  selo: {
    width: 52,
    height: 52,
    borderRadius: raio.bloco,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seloMes: { lineHeight: 20 },
  titulo: { flex: 1, minWidth: 0 },
  linhaTitulo: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: espaco.xs,
  },
  disponivel: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    columnGap: espaco.xs,
  },
  etiqueta: {
    borderRadius: raio.pilula,
    paddingHorizontal: espaco.xs,
    paddingVertical: 2,
  },
  numeros: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: espaco.xs,
    borderTopWidth: 1,
    paddingTop: espaco.sm,
  },
  numero: { flexBasis: '50%', flexGrow: 1 },
});
