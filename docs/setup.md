# Configuração local e Android

Use o Node 24 LTS (no mínimo `24.3`) e rode `npm install` na raiz do repositório.

## 1. Criar o projeto Supabase

No painel do Supabase, escolha **New project** e selecione **South America (São Paulo)**, `sa-east-1`. Guarde a senha do banco e anote o identificador do projeto (`<ref>`), a Project URL (`https://<ref>.supabase.co`) e a chave **Publishable** em **Settings → API Keys**. Se o projeto só oferecer chaves legadas, use a chave `anon`.

## 2. Criar o client OAuth Web no Google Cloud

1. Crie ou selecione um projeto. Em **Google Auth Platform**, configure a tela de consentimento em **Branding** e selecione **External** em **Audience**. Em modo **Testing**, adicione o e-mail que vai usar no login em **Test users**.
2. Em **Data Access**, use os escopos `openid`, `email` e `profile`.
3. Em **Clients → Create client**, escolha **Web application**. Substitua `<ref>` pelo identificador da etapa 1.

   | Campo                         | URL                                          |
   | ----------------------------- | -------------------------------------------- |
   | Authorized JavaScript origins | `http://localhost:8081`                      |
   | Authorized redirect URIs      | `https://<ref>.supabase.co/auth/v1/callback` |

4. Copie o **Client ID** e o **Client Secret**. O mesmo client Web atende aos dois fluxos. O Google retorna ao Supabase, que devolve o usuário ao app na web ou no Android.

[Guia de login com Google do Supabase](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)

## 3. Ativar o Google e cadastrar os redirecionamentos no Supabase

1. Abra **Authentication → Sign In / Providers → Google**, ative o provider, cole o **Client ID** e o **Client Secret** e salve.
2. Em **Authentication → URL Configuration**, defina **Site URL** como `http://localhost:8081`.
3. Em **Redirect URLs**, adicione `financeapp://auth/callback` e `http://localhost:8081/**`. O segundo endereço abrange `http://localhost:8081/auth/callback`.

[Guia de Redirect URLs do Supabase](https://supabase.com/docs/guides/auth/redirect-urls)

## 4. Preencher o ambiente e testar na web

1. Rode `cp .env.example .env`.
2. Em `EXPO_PUBLIC_SUPABASE_URL`, informe a Project URL. Em `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, informe a chave Publishable ou `anon`. O Client Secret do Google fica apenas na configuração do provider no Supabase.
3. Rode `npx expo start --web` e abra `http://localhost:8081`. Mantenha a porta 8081 livre antes de iniciar e use esse endereço no navegador.
4. Clique em **Entrar com Google** e use o e-mail autorizado na etapa 2. Confira **Nenhum Mês ainda**, clique em **Sair** e confirme que a tela de login volta.

Para habilitar a criação do primeiro Mês, revise os arquivos em
`supabase/migrations/` e aplique as migrations ao seu projeto antes de testar
o orçamento. Na raiz do repositório, substitua `<ref>` pelo identificador da
etapa 1 e rode:

```sh
npx supabase login
npx supabase link --project-ref <ref>
npm run db:push
```

## 5. Gerar e instalar o development build no Android

1. Crie uma conta em [expo.dev](https://expo.dev/) e instale a CLI com `npm install --global eas-cli`. Rode `eas login` para entrar na conta.
2. Na raiz do repositório, rode `eas build --profile development --platform android`. No primeiro build, aceite criar ou vincular o projeto EAS `finance-app` e gerar a chave de assinatura se a CLI solicitar. O pacote Android é `com.campz.financeapp`.
3. Abra no celular o link do build, baixe o APK e instale. Se o Android pedir autorização para instalar a partir do navegador, conceda-a para concluir a instalação.
4. Com o celular e o computador na mesma rede, rode `npx expo start --dev-client` e escaneie o QR code para abrir o projeto no app instalado. Se a rede local impedir o acesso, tente `npx expo start --dev-client --tunnel`. O Metro lê o `.env` local da etapa 4.
5. Teste **Entrar com Google** e **Sair** no aparelho. Depois de autorizar o Google no navegador, o link `financeapp://auth/callback` reabre o app.

[Guia de development build Android da Expo](https://docs.expo.dev/tutorial/eas/android-development-build/)
