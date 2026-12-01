import { Redirect } from 'expo-router';
import { Platform } from 'react-native';

import { useSessao } from '@/auth/sessao';

export default function Callback() {
  const { sessao } = useSessao();

  if (sessao) return <Redirect href="/" />;

  return (
    <Redirect href={Platform.OS === 'web' ? '/login?falha=1' : '/login'} />
  );
}
