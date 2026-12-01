import { router, useLocalSearchParams } from 'expo-router';

import { useSessao } from '@/auth/sessao';
import { TelaAssinatura } from '@/telas/mes/TelaAssinatura';

function fecharFormulario() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function RotaAssinatura() {
  const userId = useSessao().sessao?.user.id;
  const { mesId, id } = useLocalSearchParams<{ mesId?: string; id?: string }>();

  if (!userId) return null;

  return (
    <TelaAssinatura
      key={`${userId}:${mesId}:${id}`}
      userId={userId}
      mesId={mesId}
      id={id}
      aoFechar={fecharFormulario}
    />
  );
}
