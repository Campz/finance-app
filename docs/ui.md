# Interface

Linguagem visual e de interação do app. Vale para todas as issues de tela. Vocabulário em `GLOSSARY.md`; estrutura e nomes em `docs/arquitetura.md`. Para mudar um token ou padrão, altere este arquivo e o código (`src/components/tema.ts`) no mesmo PR.

## 1. Princípios

1. **O número primeiro.** A tela do Mês responde "quanto tenho livre?" antes de qualquer coisa: Disponível no topo, grande. Alertas (teto estourado, Acerto pendente) vêm acima dele, porque pedem ação.
2. **Uma mão, Android.** Tudo que se toca tem no mínimo 48 dp. Ação principal de formulário fica no rodapé fixo (`Tela rodape`), ao alcance do polegar. Nada depende de hover nem de gesto escondido (sem swipe para remover).
3. **Termos do glossário, literalmente.** "Conta Fixa", "Teto do Cartão", "Disponível", nunca os sinônimos da coluna _Avoid_. Mês por extenso: "Dezembro de 2026".
4. **Editar é barato, remover é confirmado.** Valores editam no lugar e salvam sozinhos; remover sempre pede confirmação.
5. **Cor nunca é o único sinal.** Negativo tem sinal "-" e texto do alerta; Conta Fixa paga tem caixa marcada; erro tem mensagem.
6. **Sem biblioteca de UI.** React Native puro + `StyleSheet` + os componentes de `src/components/`. Única adição prevista: `@expo/vector-icons` quando a barra de abas entrar (seção 8), por ser o pacote de ícones padrão do Expo, sem código nativo extra. A fonte Inter (`@expo-google-fonts/inter` + `expo-font`) entrou na #20 para a web e o Android terem a mesma tipografia, com algarismos tabulares. `react-native-svg` entrou para a marca do login (F em `src/components/MarcaF.tsx`, fonte em `assets/images/marca-f.svg`). Qualquer outra lib de UI precisa de justificativa aqui.

## 2. Tokens

Em código: `src/components/tema.ts` (`useCores()`, `coresCategoria`, `espaco`, `raio`, `elevacao`, `tipografia`, `fontes`, `ALVO_TOQUE`, `ICONE_LISTA`, `LARGURA_MAXIMA`). O app tem **só tema escuro** (`app.json` → `userInterfaceStyle: "dark"`), com destaque verde-menta. Capturas de todas as telas: [`docs/design/telas/`](design/telas/README.md).

### Cores

| Token                     | Valor     | Uso                                                 |
| ------------------------- | --------- | --------------------------------------------------- |
| `fundo`                   | `#0E0E10` | fundo da tela (camada 0)                            |
| `superficie`              | `#17171A` | Cartão, barra de abas (camada 1)                    |
| `superficieElevada`       | `#1F1F23` | bloco dentro do Cartão, rodapé fixo (camada 2)      |
| `superficieAlternativa`   | `#2A2A2F` | linha pressionada, trilho da barra de progresso     |
| `campo`                   | `#121214` | fundo de campo de texto                             |
| `borda`                   | `#2A2A30` | contorno de Cartão, divisórias (decorativa)         |
| `bordaCampo`              | `#71717A` | contorno de campo (≥ 3:1 com as superfícies)        |
| `texto`                   | `#F4F4F5` | texto principal                                     |
| `textoSecundario`         | `#A1A1AA` | rótulos, detalhes, ajuda                            |
| `primaria`                | `#34D399` | botão principal, foco, Disponível, aba ativa        |
| `textoSobrePrimaria`      | `#03251A` | texto em botão principal                            |
| `primariaSuave`           | `#0F2A21` | fundo de botão secundário e do destaque "A receber" |
| `textoSobrePrimariaSuave` | `#34D399` | texto sobre `primariaSuave`                         |
| `perigo`                  | `#F87171` | valor negativo, erro, teto estourado, remover       |
| `textoSobrePerigo`        | `#2A0808` | texto em botão "Remover"                            |
| `perigoSuave`             | `#2E1416` | fundo de alerta de perigo                           |
| `atencao`                 | `#FBBF24` | aviso que não é erro                                |
| `atencaoSuave`            | `#2A2210` | fundo de aviso de atenção                           |

Cores por tipo de item (`coresCategoria`, ícone em círculo): Conta Fixa azul `#60A5FA`, Assinatura roxo `#A78BFA`, Compra Parcelada laranja `#FB923C`, Cartão ciano `#22D3EE`, Dízimo rosa `#F472B6`, Salário/Disponível menta. O avatar de Pessoa escolhe uma delas pelo nome (`categoriaDoNome`).

Fundo e superfícies são cinzas neutros (sem matiz); o verde-menta aparece só como destaque (valor principal, botão primário, aba ativa, positivos).

**Login** é a única tela com fundo verde: gradiente `gradienteLogin` (`#10B981` → `#059669` → `#047857` → `#065F46`, 160°), com faixas diagonais de luz e texto branco. O botão é branco, em pílula, com texto `#064E3B`.

Contraste (WCAG) conferido: todo texto ≥ 4,5:1 sobre o fundo em que aparece (texto ≥ 13,0:1; secundário ≥ 5,6:1; primária ≥ 7,4:1; perigo ≥ 5,2:1; atenção ≥ 8,6:1; branco do login ≥ 4,5:1 medido sobre o gradiente). Ícones e `bordaCampo` ≥ 3:1. Tabela completa em `docs/design/telas/README.md`.

### Espaço, raio, tamanho, elevação

- Espaço (dp): `xxs 4`, `xs 8`, `sm 12`, `md 16`, `lg 24`, `xl 32`. Margem lateral da tela 16; entre Cartões 16; dentro do Cartão 16 de padding e 12 entre itens.
- Raio: campo 12, bloco 14, Cartão 20, botão `pilula` (totalmente arredondado).
- Alvo de toque: 48 dp (`ALVO_TOQUE`); campo de texto 56 de altura; ícone de lista 40 (`ICONE_LISTA`).
- Elevação: no escuro, a camada vem da cor da superfície (`fundo` → `superficie` → `superficieElevada`), não da sombra. Só o rodapé fixo tem sombra (`elevacao.flutuante`).
- Largura máxima do conteúdo: 560 (web e tablet centralizam a coluna).

### Tipografia

Inter (`@expo-google-fonts/inter`, carregada em `src/app/_layout.tsx`). No React Native, cada peso é uma família (`fontes.regular`, `media`, `seminegrito`, `negrito`), então o peso vem da variante e não de `fontWeight`. Números usam `fontVariant: ['tabular-nums']`.

| Variante      | Tamanho/linha | Peso | Uso                                    |
| ------------- | ------------- | ---- | -------------------------------------- |
| `destaque`    | 40/48         | 700  | valor do Disponível                    |
| `titulo`      | 26/32         | 700  | título da tela ("Dezembro de 2026")    |
| `secao`       | 17/24         | 600  | título de Cartão                       |
| `corpo`       | 16/24         | 400  | rótulo de linha                        |
| `corpoForte`  | 16/24         | 600  | botão, nome de item                    |
| `valor`       | 16/24         | 600  | valor em reais numa linha              |
| `valorGrande` | 18/24         | 600  | valor de bloco do Resumo               |
| `campo`       | 20/28         | 600  | texto dentro de campo                  |
| `rotulo`      | 14/20         | 500  | rótulo de campo                        |
| `sobretitulo` | 12/16         | 600  | "MÊS ATUAL", "DISPONÍVEL" (caixa alta) |
| `legenda`     | 13/18         | 400  | detalhe, ajuda, erro de campo          |

O texto escala com a configuração do usuário até 1,6× (`maxFontSizeMultiplier`). Os layouts devem quebrar linha, nunca cortar.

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

- **Cabeçalho**: ícone em círculo do tipo (32 px) + título da lista + `Botao variante="texto" icone="plus" titulo="Adicionar"` (`acao` do Cartão).
- **Linha**: `LinhaValor` tocável (`aoPressionar`, `icone`), com `dicaAcessibilidade="Editar <nome>"`. O ícone do tipo (40 px) fica à esquerda; nome (`corpoForte`) e detalhe (`legenda`, secundário) no meio; valor à direita. Linha pressionada ganha `superficieAlternativa` com raio 14.
  - **Conta Fixa** (`receipt-text-outline`, azul): componente próprio (`LinhaConta`). O valor total fica à direita do nome. O detalhe curto ocupa a largura toda numa linha, inclusive o espaço abaixo da alça de arrasto (que só ocupa o topo da linha): "Sua parte R$ 600,00 · Gabriel R$ 600,00", ou "Pausada". Se não couber, os dois valores ficam inteiros e o nome da Pessoa termina em reticências; com a fonte ampliada (escala > 1,15), o detalhe vira texto corrido e quebra linha. O leitor de tela ouve a versão longa ("Dividida com Gabriel, sua parte …, parte de Gabriel …"). À direita, o check circular "paga": 26 px, alvo de 48 dp, vazio com borda `bordaCampo` ou menta com visto; `accessibilityRole="checkbox"`, `accessibilityState={{ checked }}`, rótulo "Paga: Aluguel". É irmão do botão de editar, não aninhado. Paga não risca nem apaga o texto.
  - **Assinatura** (`autorenew`, roxo): valor do Mês.
  - **Compra Parcelada** (`credit-card-clock-outline`, laranja): valor da Parcela; detalhe "Parcela 2/6" (na última: "Última parcela, 6/6").
- **Rodapé do Cartão**: `Divisoria` + `LinhaValor total` "Total" (rótulo secundário); em Contas Fixas, "Total (sua parte)" e, abaixo, "Acerto com Gabriel" com "A receber" (valor menta) ou "Recebido".
- **Vazio**: legenda secundária dentro do Cartão ("Nenhuma Assinatura neste Mês."); o "Adicionar" continua no cabeçalho.
- **Ordem**: a do campo `ordem`. Arraste pela alça à direita para reordenar a lista deste Mês. Use as ações "Mover para cima" e "Mover para baixo" com o leitor de tela ou as setas do teclado com a alça focada na web. Se o salvamento falhar, a lista volta à ordem anterior e mostra um aviso.

### Formulários de item

- Rota em modal (`presentation: 'modal'`). `Tela` com `icone` do tipo (círculo de 48 px) ao lado do título "Nova Assinatura" / "Editar Netflix".
- Campos dentro de um `Cartao`, empilhados; o primeiro tem `autoFocus`. O campo tem fundo `campo`, borda `bordaCampo` de 1 px e, em foco, borda menta de 2 px. Essa borda é o único indicador de foco: na web o `<input>` do `TextInput` perde o anel de foco do navegador (`outlineStyle: 'none'`, só na web, em `MolduraCampo`), que aparecia como um segundo contorno branco dentro da borda. O `onFocus` dispara também pela tecla Tab, então o foco segue visível no teclado. `outlineWidth: 0` não basta: o anel do navegador é `outline-style: auto`, que ignora a largura. Vale para todos os campos de texto (dinheiro, percentual, nome). O SeletorPessoa e o seletor de mês são botões, não campos: no teclado mostram o anel do navegador na própria caixa, uma única borda.
- **Conta Fixa**: Nome, Valor (ou "Valor total" quando dividida), `SeletorPessoa` e, com Pessoa, "Seu percentual" + bloco "Sua parte / Parte de Gabriel" (`superficieElevada`).
- **SeletorPessoa**: um campo que abre a lista em linha (`radiogroup`). Cada opção tem avatar (inicial colorida) ou o ícone "Sem divisão", e um visto menta na escolhida.
- **Compra Parcelada**: Nome, Valor da Parcela, "Parcela atual" **de** "Total de Parcelas" lado a lado, e barra de progresso com "Faltam N depois desta" / "Última parcela".
- **Rodapé fixo** (`RodapeSalvar`): `Salvar` largo e `Cancelar` (texto) centralizado abaixo.
- **Remover**: só no formulário de edição, `BotaoRemover` (texto vermelho com lixeira) ao fim do conteúdo, longe do Salvar. Tocar troca o rodapé pela `ConfirmacaoRemocao`: pergunta "Remover Netflix deste Mês?" e dois botões lado a lado, `Cancelar` (secundário) e `Remover` (perigo). Não usar `Alert.alert`: no react-native-web ele não faz nada.

## 6. Alerta e destaque

Componente `Aviso`: faixa com raio 14, fundo suave do tom, borda de 1 px do tom a 25% e ícone à esquerda. Fica entre o título e o Resumo, nesta ordem:

1. **Teto do Cartão estourado**: `tom="perigo"` (ícone `alert-circle`), título "Cartão acima do teto", mensagem "O Gasto no Cartão passou o Teto do Cartão em R$ 112,30." É anunciado pelo leitor de tela (`accessibilityRole="alert"`, live region) e some quando o Gasto volta ao teto. A barra do Cartão e o Gasto ficam vermelhos.
2. **Acerto pendente**: um por Pessoa com Acerto > 0 não recebido. `tom="destaque"` (ícone `hand-coin`), título "A receber de Gabriel: R$ 765,35" e `Botao variante="secundario" icone="check"` "Marcar como recebido". Depois de recebido, o destaque some; o estado continua visível no rodapé do Cartão de Contas Fixas.

`tom="atencao"` (ícone `information`) fica para avisos que não são erro (ex.: editando um Mês anterior).

## 7. Mês Atual e Mês anterior

- **Título**: sobretítulo em caixa alta e menta "MÊS ATUAL" + "Dezembro de 2026".
- **Resumo** (um Cartão, sem título): rótulo "DISPONÍVEL" com `Editar` (lápis) à direita; o valor em `destaque` (40 px, menta; negativo em vermelho com "-"); abaixo, a grade 2×2 de `Bloco` na ordem da conta: Salário (menta), Contas Fixas "sua parte" (azul), Teto do Cartão "35% do Salário" (ciano) e Dízimo "5% do Salário" (rosa). A grade vira uma coluna quando a fonte cresce.
- **Cartão** (Cartão próprio, ícone ciano): "Gasto no Cartão" com o valor, "de R$ 1.222,20" (Teto), `BarraProgresso` (menta; vermelha acima do teto) e "30% do Teto"; abaixo, a linha Investimento "o que sobra do Teto".
- **Editar Salário e percentuais**: o Cartão do Resumo vira "Salário e percentuais", com `Concluir`. Traz `CampoDinheiro` Salário, dois `CampoPercentual` lado a lado (Dízimo, Investimento), a legenda "Salvando…" / "Salvo" e, abaixo de uma divisória, o Disponível e os blocos atualizando a cada tecla.
- Depois do Resumo vêm as listas: Contas Fixas, Assinaturas e Compras Parceladas.
- **Abrir Mês**: só no Mês Atual, ao fim da tela, `Botao variante="secundario" expandido icone="calendar-arrow-right"` "Abrir Janeiro de 2027". A confirmação em linha é um Cartão "Abrir Janeiro de 2027?" com a explicação ("Copia Salário, percentuais, Contas Fixas e Assinaturas; avança as Parcelas; Compras Parceladas quitadas não entram."), uma grade de contagens (Contas Fixas, Assinaturas, Parcelas avançadas, Quitadas), a nota sobre pagas/Acertos e `Cancelar` + `Abrir Mês`. Não fica no rodapé fixo: é uma ação mensal e não deve ser tocada por engano.
- **Mês anterior** (aberto pelo Histórico): mesma tela, com `Tela voltar` ("‹ Histórico") acima do título, sobretítulo "MÊS ANTERIOR" e `Aviso tom="atencao"` "Alterações aqui não mudam outros Meses." Sem Abrir Mês.

## 8. Navegação

- **Barra de abas inferior** (`Tabs` do expo-router), fundo liso `superficie` com uma linha fina `borda` no topo (`hairlineWidth`). Altura 72 mais a área segura inferior (com altura fixa o React Navigation não soma o inset sozinho, então o `_layout` usa `useSafeAreaInsets`). Três abas: **Mês** (`calendar-month`), **Histórico** (`history`) e **Pessoas** (`account-multiple`), cada uma com ícone cheio de 26 px sobre o rótulo, sempre visível (12 px, 600). Sem pílula atrás do ícone: a aba ativa tem ícone e rótulo em `primaria` (menta); as inativas, em `textoSecundario`. Acima da aba ativa, encostado no topo da barra (sobre a linha fina), fica um traço `primaria` de 56 × 4 com os cantos superiores arredondados, centralizado na aba. Ao trocar de aba ele desliza até a nova em 200 ms (`Animated.timing`, `Easing.out(cubic)`, driver nativo fora da web). O traço é decorativo e não recebe toque; o estado ativo continua no ícone, no rótulo e no `selected` da aba. Fica num `tabBar` que envolve o `BottomTabBar` de `expo-router/tabs`, sem trocar a barra padrão. Cada aba ocupa um terço da largura e cerca de 60 de altura (alvo ≥ 48). Sem botão de ação central.
- **Histórico**: um Cartão tocável por Mês, do mais recente para o mais antigo. Cada um traz um selo "dez / 2026", "Dezembro de 2026" (com a etiqueta "Atual" no Mês Atual), "Disponível R$ …" (menta) na mesma linha em todos os Meses, uma seta e, abaixo de uma divisória, Salário, Contas Fixas, Gasto no Cartão e Investimento em duas colunas. Tocar empilha a tela do Mês.
- **Pessoas**: um Cartão com as Pessoas (avatar com a inicial, nome e seta) e a linha "Adicionar Pessoa" (círculo menta com +); outro Cartão "Conta" com o avatar, o e-mail e `Sair`.
- **Formulários de item** abrem como modal sobre a aba. O botão voltar do Android fecha o modal sem salvar.
- **Login**: a única tela verde. Gradiente `gradienteLogin` com faixas diagonais de luz, a marca F (`MarcaF`), "FinanceApp", a frase "Planeje seu mês: contas, cartão, investimento e quanto sobra livre." e o botão branco em pílula "Entrar com Google", com o "G" em quatro cores.
- **Rotas**: `(app)/(abas)/_layout.tsx` (Tabs) com `index.tsx`, `historico.tsx` e `pessoas.tsx`; `(app)/mes/[id].tsx` para o Mês do Histórico (sem cabeçalho nativo); `(app)/<item>` para os formulários.

## 9. Acessibilidade

- Alvo de toque ≥ 48 dp em tudo que se toca (`Botao`, `LinhaValor` tocável, caixa "paga", abas).
- Contraste conforme a seção 2; foco visível na web (borda de 2 px `primaria` no campo, que substitui o anel do navegador, removido só no `<input>`; não remover contorno sem substituto).
- Leitor de tela:
  - Título da tela e de Cartão com `accessibilityRole="header"` (já em `Tela`, `Cartao`, `Estado`).
  - Cada `LinhaValor` é um único elemento: "Teto do Cartão, 35% do Salário, R$ 1.222,20". Tocável → papel botão + dica "Editar …".
  - Campos têm `accessibilityLabel` = rótulo; erro e ajuda vão em `accessibilityHint`. Prefixo `R$` e sufixo `%` são ocultos do leitor.
  - Botão em andamento informa `busy`; desabilitado informa `disabled`.
  - Alerta de perigo e erros usam `accessibilityRole="alert"` e live region `polite`.
- Texto escala até 1,6×; testar com fonte grande do Android.

## 10. Componentes

Em `src/components/` (cada um importado pelo arquivo: `@/components/Botao`):

| Componente              | Para quê                                                                                       |
| ----------------------- | ---------------------------------------------------------------------------------------------- |
| `tema.ts`               | tokens, `useCores()`, `coresCategoria`, `categoriaDoNome`, `gradienteLogin`, `fontes`          |
| `Tela`                  | área segura, rolagem, coluna de 560, sobretítulo/título, `icone`, `voltar`, `rodape` fixo      |
| `Texto`                 | todo texto; `variante` (tipografia) e `tom` (cor)                                              |
| `Cartao`, `Divisoria`   | superfície com `titulo`, `icone` e `acao` no cabeçalho; divisória decorativa                   |
| `Icone`, `IconeCirculo` | ícone MaterialCommunityIcons (decorativo); ícone colorido em círculo por categoria             |
| `Avatar`                | inicial do nome num círculo colorido (Pessoas)                                                 |
| `MarcaF`                | marca do app (SVG); fonte em `assets/images/marca-f.svg`                                       |
| `ValorBRL`              | valor formatado; negativo em `perigo`                                                          |
| `LinhaValor`            | ícone + rótulo/detalhe à esquerda, valor à direita; `enfase`, `total`, `aoPressionar`          |
| `Bloco`, `GradeBlocos`  | número do Resumo com ícone, em grade 2×2                                                       |
| `BarraProgresso`        | barra decorativa (o número sempre aparece em texto ao lado)                                    |
| `Botao`                 | `primario`, `secundario`, `texto`, `textoPerigo`, `perigo`; `icone`, `carregando`, `expandido` |
| `RodapeFormulario`      | `RodapeSalvar`, `ConfirmacaoRemocao`, `BotaoRemover`                                           |
| `Aviso`                 | alerta/destaque com ícone e ações em `children`                                                |
| `Estado`                | carregando, vazio (com `icone`), erro                                                          |
| `CampoDinheiro`         | entrada em centavos → `aoMudar(centavos)`                                                      |
| `CampoPercentual`       | entrada de percentual → `aoMudar(numero)`                                                      |
| `MolduraCampo`          | base dos campos (rótulo, prefixo/sufixo, ajuda/erro, foco)                                     |

### Estados de tela

- **Carregando**: indicador menta centralizado + "Carregando…".
- **Vazio**: círculo menta de 64 px com ícone (padrão `calendar-plus`), título, uma frase e a ação ("Criar primeiro Mês").
- **Erro**: círculo vermelho de 64 px com `wifi-off`, título vermelho "Não foi possível carregar", "Confira a conexão e tente de novo." e `Tentar de novo`.

### Ícone do app

`assets/images/marca-f.svg` é a fonte. `scripts/gerar-icones.mjs` (sharp) desenha o F branco sobre o gradiente do login e gera `icon.png`, `android-icon-{background,foreground,monochrome}.png`, `favicon.png` e `splash-icon.png`. Para gerar de novo: `npm i --no-save sharp@0.34.3 && node scripts/gerar-icones.mjs` (ou `SHARP_PATH=<sharp instalado fora do projeto> node scripts/gerar-icones.mjs`). O fundo do adaptive icon e do splash é `#047857`.

## 11. Wireframes

Capturas reais de todas as telas, a 390 px: [`docs/design/telas/`](design/telas/README.md).

### Mês Atual

```
+--------------------------------------+
| MÊS ATUAL                            |  sobretítulo menta
| Dezembro de 2026                     |
|                                      |
| (!) Cartão acima do teto             |  só se estourado (perigo)
|     O Gasto no Cartão passou ...     |
| ($) A receber de Gabriel: R$ 765,35  |  destaque, enquanto pendente
|     ( ✓ Marcar como recebido )       |
|                                      |
| +----------------------------------+ |
| | DISPONÍVEL             ✎ Editar  | |
| | R$ 1.286,95                      | |  40 px, menta
| | +-------------+ +-------------+  | |
| | | ● Salário   | | ● Contas F. |  | |  blocos 2×2
| | | R$ 3.492,00 | | R$ 808,25   |  | |
| | +-------------+ +-------------+  | |
| | | ● Teto      | | ● Dízimo    |  | |
| | | R$ 1.222,20 | | R$ 174,60   |  | |
| | +-------------+ +-------------+  | |
| +----------------------------------+ |
| +- ● Cartão -----------------------+ |
| | Gasto no Cartão                  | |
| | R$ 366,77  de R$ 1.222,20        | |
| | [██████░░░░░░░░░░░░░░░░░░░░░░░]  | |  menta; vermelha se estourar
| | 30% do Teto                      | |
| | ● Investimento        R$ 855,43  | |
| +----------------------------------+ |
| +- ● Contas Fixas ------ + Adicionar+ |
| | ● Aluguel     R$ 1.200,00   (✓)  | |  check de paga à direita
| |   Sua parte R$ 600,00 · Gabriel R$ 600,00
| | ● Luz           R$ 177,10   ( )  | |
| | -------------------------------- | |
| | Total (sua parte)     R$ 808,25  | |
| | Acerto com Gabriel    R$ 765,35  | |
| +----------------------------------+ |
| +- ● Assinaturas ------- + Adicionar+ |
| | ● Netflix              R$ 25,90  | |
| | Total                 R$ 154,44  | |
| +----------------------------------+ |
| +- ● Compras Parceladas  + Adicionar+ |
| | ● Carregador           R$ 41,50  | |
| |   Parcela 2/6                    | |
| | Total                 R$ 212,33  | |
| +----------------------------------+ |
| ( 📅 Abrir Janeiro de 2027 )          |  secundário, largo
+--------------------------------------+
|   Mês        Histórico      Pessoas  |  ícone sobre rótulo; ativa em menta
+--------------------------------------+
```

### Criar primeiro Mês

```
+--------------------------------------+
| BEM-VINDO                            |
| Criar primeiro Mês                   |
| +- ● Mês --------------------------+ |
| |  (‹)   Dezembro de 2026    (›)   | |  setas circulares de 48 dp
| +----------------------------------+ |
| +- ● Salário e percentuais --------+ |
| | Salário   [R$ 3.492,00         ] | |  autoFocus
| | Dízimo [5    %]  Invest. [35  %] | |
| | Padrão: 5%       Padrão: 35%     | |
| +----------------------------------+ |
| +- ● Prévia -----------------------+ |  atualiza a cada tecla
| | DISPONÍVEL  R$ 2.095,20          | |
| | blocos Teto do Cartão e Dízimo   | |
| +----------------------------------+ |
+--------------------------------------+
| [            Criar Mês           ]   |  desabilitado com Salário 0
+--------------------------------------+
```

### Formulário de item (Conta Fixa dividida)

```
+--------------------------------------+
| (●) Editar Aluguel                   |  ícone do tipo, 48 px
| +----------------------------------+ |
| | Nome          [Aluguel         ] | |
| | Valor total   [R$ 1.200,00     ] | |
| | Dividir com uma Pessoa           | |
| | [ (G) Gabriel               ⌄  ] | |  abre a lista em linha
| | Seu percentual [50           %]  | |
| | | Sua parte   | Parte de Gabriel | |
| | | R$ 600,00   | R$ 600,00        | |
| +----------------------------------+ |
| 🗑 Remover                            |  texto vermelho
+--------------------------------------+
| [             Salvar             ]   |
|               Cancelar               |
+--------------------------------------+
```
