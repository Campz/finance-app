import { useLocalSearchParams } from 'expo-router';

import { useSessao } from '@/auth/sessao';
import { TelaPessoa } from '@/telas/pessoas/TelaPessoa';

export default function RotaPessoa() {
  const userId = useSessao().sessao?.user.id;
  const { pessoaId } = useLocalSearchParams<{ pessoaId?: string }>();

  return userId ? (
    <TelaPessoa key={pessoaId ?? userId} userId={userId} pessoaId={pessoaId} />
  ) : null;
}
