import { router, useLocalSearchParams } from 'expo-router';

import { useSessao } from '@/auth/sessao';
import { TelaCompraParcelada } from '@/telas/mes/TelaCompraParcelada';

function fecharFormulario() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function RotaCompraParcelada() {
  const userId = useSessao().sessao?.user.id;
  const { mesId, id } = useLocalSearchParams<{ mesId?: string; id?: string }>();

  if (!userId) return null;

  return (
    <TelaCompraParcelada
      key={`${userId}:${mesId}:${id}`}
      userId={userId}
      mesId={mesId}
      id={id}
      aoFechar={fecharFormulario}
    />
  );
}
