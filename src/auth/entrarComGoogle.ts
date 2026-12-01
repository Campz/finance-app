import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { obterSupabase } from '@/lib/supabase';

WebBrowser.maybeCompleteAuthSession();

export async function entrarComGoogle() {
  const { auth } = obterSupabase();
  const redirectTo = 'financeapp://auth/callback';
  const { data, error } = await auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true },
  });

  if (error) throw error;

  const resultado = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (resultado.type !== 'success') return;

  const code = Linking.parse(resultado.url).queryParams?.code;
  if (typeof code !== 'string' || !code) {
    throw new Error('O login retornou sem o código de autorização.');
  }

  const troca = await auth.exchangeCodeForSession(code);
  if (troca.error) throw troca.error;
}
