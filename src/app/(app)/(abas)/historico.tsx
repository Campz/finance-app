import { useSessao } from '@/auth/sessao';
import { Historico } from '@/telas/mes/Historico';

export default function RotaHistorico() {
  const userId = useSessao().sessao?.user.id;
  return userId ? <Historico key={userId} userId={userId} /> : null;
}
