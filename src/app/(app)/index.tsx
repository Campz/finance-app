import { useSessao } from '@/auth/sessao';
import { MesAtual } from '@/telas/mes/MesAtual';

export default function RotaMesAtual() {
  const userId = useSessao().sessao?.user.id;
  return userId ? <MesAtual key={userId} userId={userId} /> : null;
}
