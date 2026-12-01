import { useLocalSearchParams } from 'expo-router';

import { useSessao } from '@/auth/sessao';
import { MesAtual } from '@/telas/mes/MesAtual';

export default function RotaMesAtual() {
  const userId = useSessao().sessao?.user.id;
  const { criar } = useLocalSearchParams<{ criar?: string }>();
  return userId ? (
    <MesAtual key={userId} userId={userId} iniciarCriacao={criar === 'sim'} />
  ) : null;
}
