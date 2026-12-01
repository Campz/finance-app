import { useLocalSearchParams } from 'expo-router';

import { useSessao } from '@/auth/sessao';
import { MesDoHistorico } from '@/telas/mes/MesDoHistorico';

export default function RotaMesDoHistorico() {
  const userId = useSessao().sessao?.user.id;
  const { id } = useLocalSearchParams<{ id: string }>();
  return userId && id ? (
    <MesDoHistorico key={`${userId}:${id}`} userId={userId} id={id} />
  ) : null;
}
