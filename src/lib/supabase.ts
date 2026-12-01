import 'expo-sqlite/localStorage/install';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';
import type { Database } from './database.types';

let supabase: SupabaseClient<Database> | undefined;

export function obterSupabase() {
  if (supabase) {
    return supabase;
  }

  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const chave = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !chave) {
    throw new Error(
      'Preencha EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY no .env. Veja docs/setup.md.',
    );
  }

  const cliente = createClient<Database>(url, chave, {
    auth: {
      storage: localStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: Platform.OS === 'web',
      flowType: 'pkce',
    },
  });

  if (Platform.OS === 'android') {
    const ajustarAtualizacao = (estado: typeof AppState.currentState) => {
      if (estado === 'active') {
        void cliente.auth.startAutoRefresh();
      } else {
        void cliente.auth.stopAutoRefresh();
      }
    };

    ajustarAtualizacao(AppState.currentState);
    AppState.addEventListener('change', ajustarAtualizacao);
  }

  supabase = cliente;
  return cliente;
}
