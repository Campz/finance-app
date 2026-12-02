import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Icone, type NomeIcone } from '@/components/Icone';
import { ALVO_TOQUE, fontes, raio, useCores } from '@/components/tema';

function IconeAba({ nome, focada }: { nome: NomeIcone; focada: boolean }) {
  const cores = useCores();
  return (
    <View
      style={[
        estilos.pilula,
        focada && { backgroundColor: cores.primariaSuave },
      ]}
    >
      <Icone
        nome={nome}
        tamanho={22}
        cor={focada ? cores.primaria : cores.textoSecundario}
      />
    </View>
  );
}

const abas = [
  { name: 'index', title: 'Mês', icone: 'calendar-month' },
  { name: 'historico', title: 'Histórico', icone: 'history' },
  { name: 'pessoas', title: 'Pessoas', icone: 'account-multiple' },
] as const;

export default function Abas() {
  const cores = useCores();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: cores.texto,
        tabBarInactiveTintColor: cores.textoSecundario,
        tabBarLabelStyle: estilos.rotulo,
        tabBarStyle: {
          backgroundColor: cores.superficie,
          borderTopColor: cores.borda,
          height: 72,
          paddingTop: 8,
          paddingBottom: 10,
        },
        tabBarItemStyle: { minHeight: ALVO_TOQUE },
        sceneStyle: { backgroundColor: cores.fundo },
      }}
    >
      {abas.map(({ name, title, icone }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarAccessibilityLabel: title,
            tabBarIcon: ({ focused }) => (
              <IconeAba nome={icone} focada={focused} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const estilos = StyleSheet.create({
  pilula: {
    width: 56,
    height: 30,
    borderRadius: raio.pilula,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rotulo: { fontFamily: fontes.seminegrito, fontSize: 12, marginTop: 4 },
});
