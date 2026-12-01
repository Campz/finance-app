# Interface

Linguagem visual e de interação do app. Vale para todas as issues de tela. Vocabulário em `GLOSSARY.md`; estrutura e nomes em `docs/arquitetura.md`. Para mudar um token ou padrão, altere este arquivo e o código (`src/components/tema.ts`) no mesmo PR.

## 1. Princípios

1. **O número primeiro.** A tela do Mês responde "quanto tenho livre?" antes de qualquer coisa: Disponível no topo, grande. Alertas (teto estourado, Acerto pendente) vêm acima dele, porque pedem ação.
2. **Uma mão, Android.** Tudo que se toca tem no mínimo 48 dp. Ação principal de formulário fica no rodapé fixo (`Tela rodape`), ao alcance do polegar. Nada depende de hover nem de gesto escondido (sem swipe para remover).
3. **Termos do glossário, literalmente.** "Conta Fixa", "Teto do Cartão", "Disponível", nunca os sinônimos da coluna _Avoid_. Mês por extenso: "Dezembro de 2026".
4. **Editar é barato, remover é confirmado.** Valores editam no lugar e salvam sozinhos; remover sempre pede confirmação.
5. **Cor nunca é o único sinal.** Negativo tem sinal "-" e texto do alerta; Conta Fixa paga tem caixa marcada; erro tem mensagem.
6. **Sem biblioteca de UI.** React Native puro + `StyleSheet` + os componentes de `src/components/`. Única adição prevista: `@expo/vector-icons` quando a barra de abas entrar (seção 8), por ser o pacote de ícones padrão do Expo, sem código nativo extra. Qualquer outra lib de UI precisa de justificativa aqui.

## 2. Tokens

Em código: `src/components/tema.ts` (`useCores()`, `espaco`, `raio`, `tipografia`, `ALVO_TOQUE`, `LARGURA_MAXIMA`). O app segue o tema do sistema (`app.json` → `userInterfaceStyle: "automatic"`).

### Cores

| Token                     | Claro     | Escuro    | Uso                                           |
| ------------------------- | --------- | --------- | --------------------------------------------- |
| `fundo`                   | `#F3F6F4` | `#0E1512` | fundo da tela                                 |
| `superficie`              | `#FFFFFF` | `#17211C` | Cartão, campo                                 |
| `superficieAlternativa`   | `#E9EFEC` | `#1F2B25` | linha pressionada                             |
| `borda`                   | `#D5DED9` | `#2E3D35` | contorno de Cartão, divisórias (decorativa)   |
| `bordaCampo`              | `#7D8E86` | `#5F7068` | contorno de campo (≥ 3:1 com a superfície)    |
| `texto`                   | `#11231C` | `#E6EFEA` | texto principal                               |
| `textoSecundario`         | `#52625B` | `#A3B3AB` | rótulos, detalhes, ajuda                      |
| `primaria`                | `#17634B` | `#5CC59A` | botão principal, foco, Disponível positivo    |
| `textoSobrePrimaria`      | `#FFFFFF` | `#06281B` | texto em botão principal                      |
| `primariaSuave`           | `#DDEFE7` | `#173A2C` | fundo do destaque "A receber de …"            |
| `textoSobrePrimariaSuave` | `#0F5A43` | `#5CC59A` | título do destaque                            |
| `perigo`                  | `#B3261E` | `#FF8A80` | valor negativo, erro, teto estourado, remover |
| `textoSobrePerigo`        | `#FFFFFF` | `#3D0B07` | texto em botão "Remover"                      |
| `perigoSuave`             | `#FBE4E2` | `#3D1B19` | fundo de alerta de perigo                     |
| `atencao`                 | `#7A4F00` | `#F2C14E` | aviso que não é erro                          |
| `atencaoSuave`            | `#FFF0CC` | `#3A2E10` | fundo de aviso de atenção                     |

Contraste (WCAG) conferido: todo texto ≥ 4,5:1 sobre o fundo em que aparece (texto 15:1; secundário 5,9:1; primária 7,2:1; perigo 6,5:1 claro / 7,2:1 escuro; textos de alerta ≥ 5,3:1). `bordaCampo` ≥ 3:1 (componente de interface). `borda` é decorativa e não carrega informação.

### Espaço, raio, tamanho

- Espaço (dp): `xxs 4`, `xs 8`, `sm 12`, `md 16`, `lg 24`, `xl 32`. Margem lateral da tela 16; entre Cartões 16; dentro do Cartão 16 de padding e 12 entre linhas.
- Raio: campo/alerta 10, Cartão 16, botão `pilula` (totalmente arredondado).
- Alvo de toque: 48 dp (`ALVO_TOQUE`); campo de texto 56 de altura.
- Largura máxima do conteúdo: 560 (web e tablet centralizam a coluna).

### Tipografia

Fonte do sistema (Roboto no Android). Números com `fontVariant: ['tabular-nums']` para alinharem em coluna.

| Variante     | Tamanho/linha | Peso | Uso                                 |
| ------------ | ------------- | ---- | ----------------------------------- |
| `destaque`   | 32/40         | 700  | valor do Disponível                 |
| `titulo`     | 24/32         | 700  | título da tela ("Dezembro de 2026") |
| `secao`      | 18/24         | 600  | título de Cartão                    |
| `corpo`      | 16/24         | 400  | rótulo de linha                     |
| `corpoForte` | 16/24         | 600  | botão, linha enfatizada             |
| `valor`      | 16/24         | 600  | valor em reais numa linha           |
| `campo`      | 20/28         | 600  | texto dentro de campo               |
| `rotulo`     | 14/20         | 500  | rótulo de campo, sobretítulo        |
| `legenda`    | 13/18         | 400  | detalhe, ajuda, erro de campo       |

Fonte do sistema escala com a configuração do usuário até 1,6× (`maxFontSizeMultiplier`); layouts devem quebrar linha, nunca cortar.

## 3. Dinheiro e percentual

Código puro em `src/lib/dinheiro.ts` (com testes). Nunca formate dinheiro à mão nem com `toFixed`.

**Exibir**

- `formatarBRL(centavos)` → `R$ 1.234,56` (espaço não separável entre `R$` e o número, para nunca quebrar). Recebe sempre inteiro de centavos; outro valor lança erro.
- Componente `ValorBRL` / `LinhaValor`: valor **alinhado à direita**, peso 600, algarismos tabulares.
- **Negativo**: `-R$ 112,30` na cor `perigo`, automaticamente. Disponível e Investimento podem ficar negativos. Investimento negativo vem acompanhado do alerta de teto estourado (seção 6). O leitor de tela lê "menos R$ 112,30".
- **Zero**: `R$ 0,00` normal. Conta Fixa com valor 0 (pausada) mostra detalhe "Pausada".
- Percentual: `formatarPercentual(5.5)` → `5,5%`. Aparece como detalhe da linha: "35% do Salário".
- Mês: `formatarMes(2026, 12)` → "Dezembro de 2026"; `formatarMesCurto` → "dez/2026" (`src/lib/datas.ts`).

**Digitar dinheiro** (`CampoDinheiro`)

- Teclado numérico (`keyboardType="number-pad"`, `inputMode="numeric"`): só dígitos, sem vírgula nem sinal.
- Máscara em centavos, estilo calculadora: cada dígito entra pela direita (`3` → 0,03; `34` → 0,34; … `349200` → 3.492,00) e apagar remove o último dígito. O cursor fica preso no fim.
- `R$` é um prefixo fixo fora do texto editável. Campo vazio = `0,00`.
- Emite sempre `number` inteiro ≥ 0 (`aoMudar(centavos)`). Máximo 11 dígitos (R$ 999.999.999,99); dígitos além disso são ignorados.
- Colar "R$ 1.234,56" funciona (só os dígitos contam).

**Digitar percentual** (`CampoPercentual`)

- Teclado decimal (`decimal-pad`); aceita vírgula ou ponto (o teclado do Android varia), até 3 dígitos inteiros e 2 decimais; sufixo `%` fixo.
- Emite `number` (35 para 35%) só quando válido (0–100). Inválido mostra "Informe um percentual entre 0 e 100." ao sair do campo e não emite.
- Mostre o padrão como ajuda: "Padrão: 5%", "Padrão: 35%".

## 4. Salvar, carregar, erro

- **Edição no lugar** (Salário e percentuais): o resumo recalcula a cada tecla (estado local → `calcularResumo`); persiste ao sair do campo (`onBlur`/`onSubmitEditing`) e ao tocar "Concluir". Sob os campos, legenda "Salvando…" → "Salvo"; em falha, `Aviso tom="perigo"` "Não foi possível salvar" com botão "Tentar de novo", mantendo o valor digitado.
- **Formulário de item** (adicionar/editar Conta Fixa, Assinatura, Compra Parcelada, Pessoa): botão "Salvar" no rodapé com `carregando`; fecha ao salvar; em erro, fica aberto com o `Aviso`.
- **Marcar paga / Acerto recebido**: otimista (muda na hora); se falhar, desfaz e mostra `Aviso` de erro.
- **Carregando**: primeira carga da tela → `Estado tipo="carregando"` centralizado. Recarga com dados já na tela → mantém os dados, sem spinner de tela cheia.
- **Erro de carga** (sem conexão, ADR 0002): `Estado tipo="erro" titulo="Não foi possível carregar"` + mensagem "Confira a conexão e tente de novo." + `Botao` "Tentar de novo". Nada de mensagem técnica do Supabase na tela (vai para o console).
- **Vazio de tela**: `Estado tipo="vazio"` com título, uma frase e a ação ("Criar primeiro Mês").
- **Vazio de lista**: dentro do Cartão da lista, legenda `textoSecundario` "Nenhuma Assinatura neste Mês." O "Adicionar" do cabeçalho continua lá.
- Sem toasts na v1 (sem lib): feedback fica junto do que mudou.

## 5. Listas editáveis

Contas Fixas, Assinaturas e Compras Parceladas seguem o mesmo padrão, cada uma num `Cartao`:

- Cabeçalho: título da lista + `Botao variante="texto" titulo="Adicionar"` (`acao` do Cartão).
- Linha = `LinhaValor` tocável (`aoPressionar`), com `dicaAcessibilidade="Editar <nome>"`: nome à esquerda, detalhe abaixo, valor à direita.
  - Conta Fixa: valor total; detalhe "Dividida com Gabriel · sua parte R$ 600,00" ou "Pausada". À esquerda, caixa "paga" (48 dp, `accessibilityRole="checkbox"`, `accessibilityState={{ checked }}`, rótulo "Paga: Aluguel"). Paga não risca nem apaga o texto.
  - Assinatura: valor do Mês.
  - Compra Parcelada: valor da Parcela; detalhe "Parcela 2 de 6" (na última: "Última parcela, 6 de 6").
- Rodapé do Cartão: `LinhaValor` "Total" (não tocável, sem `enfase`); em Contas Fixas, "Total (sua parte)".
- Ordem: a do campo `ordem` (ordem de cadastro). Sem reordenar por arraste na v1.
- **Adicionar/editar**: abre uma rota de formulário em modal (`Stack.Screen options={{ presentation: 'modal' }}`), título "Nova Assinatura" / "Editar Netflix", campos empilhados, primeiro campo com `autoFocus`, `Salvar` no rodapé.
- **Remover**: só no formulário de edição, `Botao variante="texto"` "Remover" ao fim do conteúdo (longe do Salvar). Tocar troca o rodapé por confirmação em linha: "Remover Netflix deste Mês?" com `Cancelar` (secundário) e `Remover` (perigo). Não usar `Alert.alert`: no react-native-web ele não faz nada.

## 6. Alerta e destaque

Componente `Aviso`, entre o título e o Resumo, nesta ordem:

1. **Teto do Cartão estourado** — `tom="perigo"`, título "Cartão acima do teto", mensagem "O Gasto no Cartão passou o Teto do Cartão em R$ 112,30." Anunciado pelo leitor de tela (`accessibilityRole="alert"`, live region). Some quando volta ao teto.
2. **Acerto pendente** — um por Pessoa com Acerto > 0 não recebido: `tom="destaque"`, título "A receber de Gabriel: R$ 765,35", com `Botao variante="secundario"` "Marcar como recebido". Recebido → o destaque some; o estado fica visível no rodapé do Cartão de Contas Fixas ("Acerto com Gabriel: R$ 765,35 · recebido").

`tom="atencao"` fica para avisos que não são erro (ex.: editando um Mês anterior).

## 7. Mês Atual e Mês anterior

- Título: sobretítulo "Mês Atual" + "Dezembro de 2026". Um Mês aberto pelo Histórico usa a mesma tela, sobretítulo "Mês anterior" e um `Aviso tom="atencao"` "Alterações aqui não mudam outros Meses."
- **Resumo** (um Cartão): Disponível em `enfase` primeiro; depois, na ordem da conta, Salário, Contas Fixas ("sua parte"), Teto do Cartão ("35% do Salário"), Dízimo ("5% do Salário"); uma divisória e o bloco do cartão: Gasto no Cartão ("30% do Teto"), Investimento.
- **Editar Salário e percentuais**: `Botao variante="texto"` "Editar" no cabeçalho do Resumo. Em edição, o topo do Cartão vira `CampoDinheiro` Salário + dois `CampoPercentual` lado a lado (Dízimo, Investimento), e as linhas logo abaixo continuam visíveis e atualizando enquanto o teclado está aberto. "Concluir" volta ao modo leitura.
- **Abrir Mês**: só no Mês Atual, ao fim da tela, depois das listas: `Botao variante="secundario"` "Abrir Janeiro de 2027". Confirmação em linha explicando o que acontece ("Copia Salário, percentuais, Contas Fixas e Assinaturas; avança as Parcelas; Compras Parceladas quitadas não entram."). Não fica no rodapé fixo: é uma ação mensal, não deve ser tocada por engano.

## 8. Navegação

- Barra de abas inferior (`Tabs` do expo-router) com três abas: **Mês** (Mês Atual), **Histórico**, **Pessoas**. Rótulo sempre visível + ícone (`@expo/vector-icons`, MaterialCommunityIcons: `calendar-month`, `history`, `account-multiple`). Entra quando a segunda aba existir; até lá a área logada é só a tela do Mês.
- Histórico: lista de Meses (mais recente primeiro), cada linha "dez/2026" com Disponível à direita e detalhe com Salário, Contas Fixas, Gasto no Cartão e Investimento; tocar empilha a tela do Mês (com voltar).
- Pessoas: lista + "Adicionar"; ao fim, seção "Conta" com o e-mail e "Sair". Até a aba existir, "Sair" fica no rodapé da tela do Mês como `Botao variante="texto"`.
- Formulários de item abrem como modal sobre a aba; o botão voltar do Android fecha o modal sem salvar.
- Sugestão de rotas: `(app)/(abas)/_layout.tsx` (Tabs) com `index.tsx`, `historico.tsx`, `pessoas.tsx`; `(app)/mes/[id].tsx` para Mês anterior; `(app)/<item>/...` para formulários.

## 9. Acessibilidade

- Alvo de toque ≥ 48 dp em tudo que se toca (`Botao`, `LinhaValor` tocável, caixa "paga", abas).
- Contraste conforme a seção 2; foco visível na web (borda de 2 px `primaria` no campo; não remover contorno sem substituto).
- Leitor de tela:
  - Título da tela e de Cartão com `accessibilityRole="header"` (já em `Tela`, `Cartao`, `Estado`).
  - Cada `LinhaValor` é um único elemento: "Teto do Cartão, 35% do Salário, R$ 1.222,20". Tocável → papel botão + dica "Editar …".
  - Campos têm `accessibilityLabel` = rótulo; erro e ajuda vão em `accessibilityHint`. Prefixo `R$` e sufixo `%` são ocultos do leitor.
  - Botão em andamento informa `busy`; desabilitado informa `disabled`.
  - Alerta de perigo e erros usam `accessibilityRole="alert"` e live region `polite`.
- Texto escala até 1,6×; testar com fonte grande do Android.

## 10. Componentes

Em `src/components/` (cada um importado pelo arquivo: `@/components/Botao`):

| Componente        | Para quê                                                               |
| ----------------- | ---------------------------------------------------------------------- |
| `tema.ts`         | tokens e `useCores()`                                                  |
| `Tela`            | área segura, rolagem, coluna de 560, título/sobretítulo, `rodape` fixo |
| `Texto`           | todo texto; `variante` (tipografia) e `tom` (cor)                      |
| `Cartao`          | superfície com `titulo` e `acao` no cabeçalho                          |
| `ValorBRL`        | valor formatado; negativo em `perigo`                                  |
| `LinhaValor`      | rótulo + detalhe à esquerda, valor à direita; `enfase`, `aoPressionar` |
| `Botao`           | `primario`, `secundario`, `texto`, `perigo`; `carregando`, `expandido` |
| `Aviso`           | alerta/destaque com ações em `children`                                |
| `Estado`          | carregando, vazio, erro                                                |
| `CampoDinheiro`   | entrada em centavos → `aoMudar(centavos)`                              |
| `CampoPercentual` | entrada de percentual → `aoMudar(numero)`                              |
| `MolduraCampo`    | base dos campos (rótulo, prefixo/sufixo, ajuda/erro, foco)             |

Ainda não existem (criar quando a issue precisar, seguindo este documento): caixa "paga", confirmação em linha, seletor de mês do formulário "Criar primeiro Mês" (setas ‹ › de 48 dp, sem lib de calendário).

## 11. Wireframes

### Criar primeiro Mês (#4, substitui "Nenhum Mês ainda")

```
+--------------------------------------+
| Bem-vindo                            |
| Criar primeiro Mês                   |
|                                      |
| +- Mês ----------------------------+ |
| |  [ < ]   Dezembro de 2026  [ > ] | |  padrão: mês atual do calendário
| +----------------------------------+ |
|                                      |
| +- Salário e percentuais ----------+ |
| | Salário                          | |
| | +------------------------------+ | |
| | | R$ 3.492,00                  | | |  autoFocus, teclado numérico
| | +------------------------------+ | |
| | Dízimo          Investimento     | |
| | +-----------+   +-------------+  | |
| | | 5       % |   | 35        % |  | |
| | +-----------+   +-------------+  | |
| | Padrão: 5%      Padrão: 35%      | |
| +----------------------------------+ |
|                                      |
| +- Prévia -------------------------+ |  atualiza a cada tecla
| | Disponível          R$ 2.095,20  | |
| | Teto do Cartão      R$ 1.222,20  | |
| |   35% do Salário                 | |
| | Dízimo                R$ 174,60  | |
| |   5% do Salário                  | |
| +----------------------------------+ |
+--------------------------------------+
| [          Criar Mês             ]   |  rodapé fixo; desabilitado com
|                Sair                  |  Salário R$ 0,00 ou % inválido
+--------------------------------------+
```

### Mês Atual na #4

```
+--------------------------------------+
| Mês Atual                            |
| Dezembro de 2026                     |
|                                      |
| +- Resumo ---------------- Editar -+ |
| | Disponível                       | |
| |                    R$ 2.095,20   | |  destaque 32, primária
| | Salário             R$ 3.492,00  | |
| | Teto do Cartão      R$ 1.222,20  | |
| |   35% do Salário                 | |
| | Dízimo                R$ 174,60  | |
| |   5% do Salário                  | |
| +----------------------------------+ |
+--------------------------------------+
|                Sair                  |  até existir a aba Pessoas
+--------------------------------------+

Tocar "Editar":

| +- Resumo -------------- Concluir -+ |
| | Salário                          | |
| | | R$ 3.492,00                  | | |
| | Dízimo          Investimento     | |
| | | 5       % |   | 35        % |  | |
| | Salvo                            | |  Salvando… / Salvo / erro
| | -------------------------------- | |
| | Disponível          R$ 2.095,20  | |  muda a cada tecla
| | Teto do Cartão      R$ 1.222,20  | |
| | Dízimo                R$ 174,60  | |
| +----------------------------------+ |
```

### Mês Atual na v1 completa

```
+--------------------------------------+
| Mês Atual                            |
| Dezembro de 2026                     |
|                                      |
| |! Cartão acima do teto            | |  só se estourado (perigo)
| |  O Gasto no Cartão passou o Teto | |
| |  do Cartão em R$ 112,30.         | |
|                                      |
| |  A receber de Gabriel: R$ 765,35 | |  destaque, enquanto pendente
| |  ( Marcar como recebido )        | |
|                                      |
| +- Resumo ---------------- Editar -+ |
| | Disponível          R$ 1.286,95  | |
| | Salário             R$ 3.492,00  | |
| | Contas Fixas          R$ 808,25  | |
| |   sua parte                      | |
| | Teto do Cartão      R$ 1.222,20  | |
| |   35% do Salário                 | |
| | Dízimo                R$ 174,60  | |
| |   5% do Salário                  | |
| | -------------------------------- | |
| | Gasto no Cartão       R$ 366,77  | |
| |   30% do Teto                    | |
| | Investimento          R$ 855,43  | |  negativo: -R$ ... em vermelho
| +----------------------------------+ |
|                                      |
| +- Contas Fixas --------- Adicionar + |
| | [x] Aluguel         R$ 1.200,00  | |
| |     Dividida com Gabriel ·       | |
| |     sua parte R$ 600,00          | |
| | [ ] Luz               R$ 177,10  | |
| | [ ] Academia            R$ 0,00  | |
| |     Pausada                      | |
| | Total (sua parte)     R$ 808,25  | |
| | Acerto com Gabriel: R$ 765,35    | |
| +----------------------------------+ |
|                                      |
| +- Assinaturas ---------- Adicionar + |
| | Netflix                R$ 25,90  | |
| | ChatGPT               R$ 107,54  | |
| | Total                 R$ 154,44  | |
| +----------------------------------+ |
|                                      |
| +- Compras Parceladas --- Adicionar + |
| | Carregador             R$ 41,50  | |
| |   Parcela 2 de 6                 | |
| | Wepink                 R$ 17,94  | |
| |   Última parcela, 6 de 6         | |
| | Total                 R$ 212,33  | |
| +----------------------------------+ |
|                                      |
| ( Abrir Janeiro de 2027 )            |  secundário, com confirmação
+--------------------------------------+
|   [Mês]      Histórico     Pessoas   |  abas
+--------------------------------------+
```
