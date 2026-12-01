import { obterSupabase } from '@/lib/supabase';

export async function entrarComGoogle() {
  const { error } = await obterSupabase().auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin + '/auth/callback' },
  });

  if (error) throw error;
}
