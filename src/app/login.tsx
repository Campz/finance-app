import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { entrarComGoogle } from '@/auth/entrarComGoogle';
import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { Icone, IconeCirculo, type NomeIcone } from '@/components/Icone';
import { Tela } from '@/components/Tela';
import { Texto } from '@/components/Texto';
import { espaco, useCores, type Categoria } from '@/components/tema';

const destaques: { icone: NomeIcone; categoria: Categoria; texto: string }[] = [
  {
    icone: 'cash-multiple',
    categoria: 'primaria',
    texto: 'Veja o Disponível do Mês logo de cara',
  },
  {
    icone: 'credit-card-outline',
    categoria: 'cartao',
    texto: 'Acompanhe o Gasto no Cartão contra o Teto',
  },
  {
    icone: 'account-multiple',
    categoria: 'assinatura',
    texto: 'Divida Contas Fixas e receba os Acertos',
  },
];

export default function Login() {
  const cores = useCores();
  const { falha } = useLocalSearchParams<{ falha?: string }>();
  const [entrando, definirEntrando] = useState(false);
  const [erro, definirErro] = useState(falha === '1');

  async function entrar() {
    definirEntrando(true);
    definirErro(false);
    try {
      await entrarComGoogle();
    } catch {
      definirErro(true);
    } finally {
      definirEntrando(false);
    }
  }

  return (
    <Tela
      centralizada
      rodape={
        <Botao
          titulo={entrando ? 'Entrando…' : 'Entrar com Google'}
          icone="google"
          carregando={entrando}
          expandido
          aoPressionar={entrar}
        />
      }
    >
      <View style={estilos.marca}>
        <View style={[estilos.logo, { backgroundColor: cores.primaria }]}>
          <Icone
            nome="wallet-outline"
            cor={cores.textoSobrePrimaria}
            tamanho={36}
          />
        </View>
        <Texto variante="titulo" accessibilityRole="header">
          Controle de Gastos
        </Texto>
        <Texto tom="secundario" style={estilos.centro}>
          Planeje o Salário do mês: contas, cartão, investimento e o que sobra
          livre.
        </Texto>
      </View>
      <View style={estilos.lista}>
        {destaques.map(({ icone, categoria, texto }) => (
          <View key={texto} style={estilos.item}>
            <IconeCirculo nome={icone} categoria={categoria} />
            <Texto style={estilos.textoItem}>{texto}</Texto>
          </View>
        ))}
      </View>
      {erro && (
        <Aviso
          tom="perigo"
          titulo="Não foi possível entrar"
          mensagem="Tente novamente."
        />
      )}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  marca: { alignItems: 'center', gap: espaco.sm, marginBottom: espaco.lg },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: espaco.xs,
  },
  centro: { textAlign: 'center', maxWidth: 320 },
  lista: { gap: espaco.md, paddingHorizontal: espaco.xs },
  item: { flexDirection: 'row', alignItems: 'center', gap: espaco.md },
  textoItem: { flex: 1 },
});
