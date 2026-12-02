# Arquitetura

Decisões técnicas que todas as issues seguem. Vocabulário em `GLOSSARY.md`; decisões de produto em `docs/adr/`. Para mudar algo aqui, abra uma ADR ou altere este arquivo no mesmo PR, explicando o porquê.

Versões verificadas em 2026-12-01 (npm `latest`). Fixe exatamente as versões abaixo; atualizações de SDK são uma issue própria.

## 1. Stack, versões e estrutura

| Peça                                     | Versão                                                      |
| ---------------------------------------- | ----------------------------------------------------------- |
| Node                                     | 24 LTS (`.nvmrc` com `24`; `engines.node: ">=24.3"`)        |
| Expo SDK                                 | 58 (`expo ~58.1.0`)                                         |
| React Native / React                     | 0.88.1 / 19.3.0 (as do SDK; instale com `npx expo install`) |
| Roteamento                               | `expo-router ~58.0.33`                                      |
| TypeScript                               | `~6.0.3` (a do template do SDK 58; **não** usar TS 7)       |
| `@supabase/supabase-js`                  | `2.120.0`                                                   |
| Supabase CLI (`supabase`, devDependency) | `3.5.0`                                                     |
| Vitest                                   | `5.1.2`                                                     |

- Criação: `npx create-expo-app@5.0.0 . --template default@sdk-58`, depois `npm run reset-project` e apague o script de reset e os componentes de exemplo.
- Dependências nativas sempre com `npx expo install <pacote>`, para casar com o SDK.
- `app.json`: `name` "FinanceApp", `slug` `finance-app`, `scheme` `financeapp`, `android.package` `com.campz.financeapp`, `web.output` `"single"` (SPA estática para a Vercel; o template vem com `"server"`, troque). Manter `typedRoutes` ligado.
- Estrutura (código em `src/`, alias `@/*` → `src/*`, como no template):

```
src/
  app/                  rotas expo-router (só telas finas)
    _layout.tsx         provê sessão; Stack.Protected separa logado/deslogado
    login.tsx           tela de login
    auth/callback.tsx   destino do redirect OAuth (vai para / após o login)
    (app)/_layout.tsx   área logada
    (app)/index.tsx     Mês Atual ("Nenhum Mês ainda" na #2)
  orcamento/            módulo de domínio puro (seção 2)
  auth/                 sessão e login Google (seção 5)
  lib/supabase.ts       cliente Supabase único (seção 4)
  lib/                  outros utilitários de app (formatação BRL, etc.)
  components/           componentes visuais reutilizáveis
supabase/               config.jsonc e migrations (seção 6)
```

- Acesso a dados: telas não chamam `supabase.from(...)` direto; cada área tem um arquivo de repositório em `src/dados/` (a partir da #4) que converte linhas do banco nos tipos de `orcamento`.
- UI: linguagem visual, tokens e componentes em [`docs/ui.md`](ui.md). Texto em pt-BR escrito direto no código (sem lib de i18n). Valores em centavos; formatação `R$ 1.234,56` via `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })` num único helper em `src/lib/` (`formatarBRL` em `src/lib/dinheiro.ts`).

## 2. Módulo `orcamento` e nomes

- **Nomes de arquivos, pastas, identificadores de código, tabelas e colunas são ASCII, sem acento.** Acentos ficam só em texto visível ao usuário, comentários e docs. Motivo: normalização Unicode (NFC/NFD) difere entre sistemas de arquivos e ferramentas (git, Metro, shells, URLs), e SQL com acento exige aspas. Assim, o módulo é `src/orcamento/`, a função é `abrirMes` (não `abrirMês`), a tabela é `mes`. O termo do glossário continua "Mês" na interface e na conversa.
- Identificadores em português seguindo o glossário: `Mes`, `ContaFixa`, `Assinatura`, `CompraParcelada`, `Pessoa`, `Acerto`, `calcularResumo`, `abrirMes`. Valores monetários sempre com sufixo `Centavos` (`salarioCentavos`) e tipo `number` inteiro.
- API pública só por `src/orcamento/index.ts`; o resto da app importa `@/orcamento` e nunca arquivos internos.
- Isolamento (regra de lint, falha o `npm run lint`): arquivos em `src/orcamento/**` só podem importar outros arquivos de `src/orcamento/` e `vitest` (nos testes). Proibido: `react`, `react-native*`, `expo*`, `@supabase/*`, `@/` fora de `@/orcamento`, e APIs de plataforma. Implementar com `no-restricted-imports` (`patterns`) num bloco do `eslint.config.js` com `files: ['src/orcamento/**']`.
- Fora do domínio, `src/**` não importa `src/orcamento/*` interno (mesma regra, padrão `@/orcamento/*`).

## 3. Testes

- Runner: **Vitest 5.1.2**, ambiente `node`. Motivo: o domínio é TypeScript puro; o Vitest roda TS sem Babel nem preset do Expo e é rápido. `jest-expo` não é usado (não há teste de tela na v1).
- Testes ao lado do código: `src/orcamento/*.test.ts`, importando `describe/it/expect` de `vitest` explicitamente (sem globals).
- `vitest.config.ts` na raiz com `test.include: ['src/**/*.test.ts']` e `environment: 'node'`.
- Scripts: `"test": "vitest run"`, `"test:watch": "vitest"`.
- Na #2, um teste trivial (ex.: `index.test.ts` verificando que o módulo exporta a constante de versão ou uma função identidade). O teste-âncora da planilha entra com `calcularResumo`.

## 4. Cliente Supabase

- Um único cliente em `src/lib/supabase.ts`, criado no primeiro uso, para permitir exportar a SPA sem credenciais, com `createClient(url, chave, { auth: { storage: localStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: Platform.OS === 'web', flowType: 'pkce' } })`.
- Armazenamento da sessão: `import 'expo-sqlite/localStorage/install'` (`npx expo install expo-sqlite`, `~58.0.18`) no topo do arquivo. No Android isso dá um `localStorage` persistido em SQLite; na web é o `localStorage` do navegador. Mesmo código nas duas plataformas, sem AsyncStorage nem SecureStore.
- No Android, ligar `supabase.auth.startAutoRefresh()` / `stopAutoRefresh()` conforme o `AppState` (ativo/inativo), no mesmo arquivo.
- Tipos do banco: `src/lib/database.types.ts`, gerado por `npm run db:types`; o cliente é `createClient<Database>(...)`. Arquivo gerado é commitado. Na #2, o tipo inicial descreve o esquema público vazio até a primeira geração a partir do projeto vinculado.
- Variáveis de ambiente (inlinadas no bundle pelo Expo; acessar sempre como `process.env.EXPO_PUBLIC_X`, sem desestruturar):
  - `EXPO_PUBLIC_SUPABASE_URL` — `https://<ref>.supabase.co`
  - `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — a chave publishable (`sb_publishable_...`) ou, se o projeto só tiver as chaves legadas, a `anon`.
- `.env` fica no `.gitignore`; `.env.example` versionado com as duas chaves vazias e um comentário apontando para este documento. Nunca colocar `service_role`/secret key em `EXPO_PUBLIC_*` (vai para o bundle público). Se faltar alguma variável, `supabase.ts` lança erro com mensagem clara.
- Builds EAS e Vercel recebem as mesmas variáveis pelos painéis deles (issue #3).

## 5. Login Google

**Caminho escolhido: OAuth do Supabase no navegador**, não o login nativo do Google. O Supabase é o cliente OAuth do Google; o app só abre a URL do Supabase e recebe um `code` PKCE de volta.

- Web (`src/auth/entrarComGoogle.web.ts`): `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin + '/auth/callback' } })`. O navegador vai ao Google e volta; `detectSessionInUrl` troca o `code` pela sessão.
- Android (`src/auth/entrarComGoogle.ts`): `signInWithOAuth` com `redirectTo: 'financeapp://auth/callback'` (URL fixa, sem depender do host do Metro) e `skipBrowserRedirect: true`; abrir `data.url` com `WebBrowser.openAuthSessionAsync(url, redirectTo)` (`expo-web-browser ~58.1.0`, já no template); se `result.type === 'success'`, ler `code` da URL e chamar `supabase.auth.exchangeCodeForSession(code)`. Chamar `WebBrowser.maybeCompleteAuthSession()` no módulo. `expo-auth-session` não é necessário.
- Logout: `supabase.auth.signOut()`. O provedor de sessão em `src/auth/sessao.tsx` escuta `onAuthStateChange` e o `Stack.Protected` troca entre login e área logada.
- Por que não login nativo (`@react-native-google-signin/google-signin` + `signInWithIdToken`): exige client OAuth Android com SHA-1 de cada keystore (debug, EAS), configuração de nonce e lib nativa extra. O fluxo no navegador funciona igual em dev build, APK do EAS e web, com uma única configuração no Google.
- **Expo Go não é suportado.** O deep link `financeapp://` só existe num build com o `scheme` do app; no Expo Go o redirect seria `exp://<ip-da-rede>:8081/...`, que muda com a rede. Android em dev usa **development build** (`npx expo install expo-dev-client`; gerar na nuvem com `eas build --profile development --platform android`). Web roda com `npx expo start --web` normalmente.
- Redirect URLs a cadastrar:
  - **Supabase → Authentication → URL Configuration**: Site URL = URL de produção da Vercel (até a #3, `http://localhost:8081`). Redirect URLs: `financeapp://auth/callback`, `http://localhost:8081/**`, e na #3 `https://<app>.vercel.app/**`.
  - **Google Cloud → OAuth client tipo "Web application"**: Authorized redirect URI = `https://<ref>.supabase.co/auth/v1/callback` (único). Authorized JavaScript origins: `http://localhost:8081` e, na #3, a URL da Vercel.
  - Nenhum client Android nem SHA-1 é necessário neste caminho.

## 6. Banco e migrations

- Supabase CLI como devDependency (`supabase 3.5.0`), executado via `npx supabase`. `supabase init` cria `supabase/config.jsonc`; migrations em `supabase/migrations/<timestamp>_<descricao_snake>.sql`, criadas com `npm run db:new -- <nome>` e nunca editadas depois de aplicadas (corrigir com nova migration).
- Sem Supabase local/Docker na v1: um único projeto remoto, vinculado com `npx supabase link --project-ref <ref>` e atualizado com `npm run db:push`. Antes de dar push, revisar o SQL; mudanças destrutivas exigem confirmação do usuário.
- Convenções de esquema:
  - Tabelas e colunas em snake_case ASCII, singular (`mes`, `conta_fixa`, `assinatura`, `compra_parcelada`, `pessoa`, `acerto`).
  - `id uuid primary key default gen_random_uuid()`, `created_at timestamptz not null default now()`.
  - Dinheiro em `integer` (centavos) com nome terminando em `_centavos` e `check (x >= 0)` onde couber; percentuais em `numeric(5,2)`.
  - **Toda tabela tem `user_id uuid not null default auth.uid() references auth.users(id) on delete cascade`**, inclusive tabelas filhas (`conta_fixa`, etc.), para a RLS não depender de joins. Índice em `user_id`.
  - Na mesma migration que cria a tabela: `alter table ... enable row level security;` e quatro policies `to authenticated` (select, insert, update, delete) com `using ((select auth.uid()) = user_id)` e, em insert/update, `with check ((select auth.uid()) = user_id)`. Nenhuma tabela sem RLS; nada exposto ao papel `anon`.
  - Operações multi-tabela atômicas (Abrir Mês) como função Postgres `security invoker`, chamada por `supabase.rpc`.
- A #2 roda `supabase init` e commita `supabase/config.jsonc`, mas não cria tabelas de domínio.

### Ordem dos itens de um Mês

- A alça usa `usePanGesture` do [React Native Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler/docs/gestures/use-pan-gesture/), já instalado na versão `~3.3.0` indicada pelo [Expo SDK 58 para Android e web](https://docs.expo.dev/versions/v58.0.0/sdk/gesture-handler/). As listas usam as alturas medidas das linhas dentro do `ScrollView` do Mês. Apenas o gesto na alça pausa a rolagem até soltar ou cancelar. O check de paga e a área de edição ficam ao lado da alça. A alça oferece ações de acessibilidade no Android e setas para cima e para baixo quando focada na web. A implementação reaproveita a dependência nativa existente, sem exigir novo build Android.
- A RPC `reordenar_itens` aceita apenas as três tabelas de itens, exige a lista completa de IDs distintos do Mês e grava posições de 1 em diante numa transação. A função usa `security invoker` com RLS e verifica o proprietário do Mês. O bloqueio do Mês serializa reordenações e coordena inserções pela chave estrangeira. As linhas da lista também são bloqueadas durante a atualização. Os índices em `ordem` permitem empates e as consultas usam o ID como desempate. As três colunas usam identidade `generated by default`, mantendo a geração automática para novos itens. A sequência de cada tabela continua avançando durante os cadastros. `abrir_mes` copia a ordem persistida para as novas linhas.
- A tela mostra a nova ordem imediatamente e aceita uma gravação de ordem por lista de cada vez. Se a gravação falhar, a lista recupera a ordem anterior e mostra um aviso. Uma recarga ao voltar de um formulário aguarda a gravação em curso. O botão de Abrir Mês aguarda as gravações das três listas.

## 7. Qualidade e scripts

- ESLint: `npx expo lint` gera o `eslint.config.js` (flat config com `eslint-config-expo ~58.0.4`); acrescentar a regra de isolamento da seção 2 e `eslint-config-prettier`.
- Prettier `3.10.1`, `.prettierrc` com `{ "singleQuote": true }` (resto padrão).
- TypeScript `strict` (já no template).
- Scripts em `package.json`:

| Script                            | Comando                                                                                                                       |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `start` / `android` / `web`       | `expo start` / `expo start --dev-client` / `expo start --web`                                                                 |
| `test` / `test:watch`             | `vitest run` / `vitest`                                                                                                       |
| `typecheck`                       | `tsc --noEmit`                                                                                                                |
| `lint`                            | `expo lint`                                                                                                                   |
| `format` / `format:check`         | `prettier --write .` / `prettier --check .`                                                                                   |
| `check`                           | `npm run typecheck && npm run lint && npm run format:check && npm test`                                                       |
| `db:new` / `db:push` / `db:types` | `supabase migration new` / `supabase db push --remote` / `supabase gen types typescript --linked > src/lib/database.types.ts` |

- Todo PR passa em `npm run check`. CI fica para depois (fora da v1, salvo issue específica).

## 8. Passos manuais (só o usuário)

Siga a ordem em [Configuração local e Android](setup.md). O projeto Supabase fica em São Paulo (`sa-east-1`).

Na #3, adicione a URL da Vercel no Supabase (Site URL e Redirect URLs) e nas JavaScript origins do client Google. Cadastre as variáveis `EXPO_PUBLIC_*` na Vercel e no EAS.
