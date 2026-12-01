import { useSessao } from '@/auth/sessao';
import { TelaPessoas } from '@/telas/pessoas/TelaPessoas';

export default function RotaPessoas() {
  const usuario = useSessao().sessao?.user;
  return usuario ? (
    <TelaPessoas key={usuario.id} userId={usuario.id} email={usuario.email} />
  ) : null;
}
