import { useLocalSearchParams } from 'expo-router';

import { useSessao } from '@/auth/sessao';
import { FormularioContaFixa } from '@/telas/mes/FormularioContaFixa';

export default function RotaContaFixa() {
  const userId = useSessao().sessao?.user.id;
  const { mesId, contaId } = useLocalSearchParams<{
    mesId: string;
    contaId?: string;
  }>();

  return userId && mesId ? (
    <FormularioContaFixa
      key={contaId ?? mesId}
      userId={userId}
      mesId={mesId}
      contaId={contaId}
    />
  ) : null;
}
