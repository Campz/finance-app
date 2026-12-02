# Telas: tema escuro (#20)

Capturas de todas as telas no visual aprovado (fases 1 e 2). Foram feitas na web, a 390 px de largura, no navegador do Orca, com um Supabase simulado em memória. Os dados vêm da planilha: Salário R$ 3.492,00, Contas Fixas divididas 50% com Gabriel, cinco Assinaturas, cinco Compras Parceladas e três Meses (out, nov e dez de 2026). Os estados especiais (vazio, carregando, erro e teto estourado) usam variações desses dados. Os padrões estão em [`docs/ui.md`](../../ui.md).

## Direção

- **Tema escuro único, em cinzas neutros.** O fundo é quase preto (`#0E0E10`) e as superfícies sobem em camadas (Cartão `#17171A` → bloco interno `#1F1F23` → linha pressionada `#2A2A2F`), cada uma um pouco mais clara. Esses cinzas não têm matiz, para o menta e as cores dos ícones se destacarem. A separação vem da cor, não de sombra.
- **Login é a única tela verde.** Fundo em gradiente esmeralda (`#10B981` → `#059669` → `#047857` → `#065F46`, 160°) com faixas diagonais de luz sutis. No centro fica a marca: um **F geométrico branco com uma fenda diagonal** separando a barra de cima, no espírito do ícone da referência, sem caixa em volta. Abaixo vêm o nome **FinanceApp** (agora também `expo.name` no `app.json`; slug, scheme e package não mudam) e uma frase: "Planeje seu mês: contas, cartão, investimento e quanto sobra livre." Embaixo fica o botão branco em pílula "Entrar com Google", com o "G" em quatro cores desenhado só com bordas. O F é SVG (`react-native-svg`, nova dependência nativa: o development build do Android precisa ser gerado de novo). O desenho-fonte está em `assets/images/marca-f.svg`, para reuso como ícone do app, e o componente é `src/components/MarcaF.tsx`. O gradiente usa `experimental_backgroundImage` no Android e `background-image` na web.
- **Destaque verde-menta `#34D399`**, usado sem ajuste porque passa com folga no contraste (9,3:1 sobre o Cartão). Ele marca só os destaques: o Disponível, as ações, a aba ativa e os valores positivos.
- **O número primeiro.** O Disponível aparece em 40 px, em menta, no topo do Resumo, como o saldo da referência. Abaixo dele fica uma grade 2×2 de blocos com Salário, Contas Fixas, Teto do Cartão e Dízimo.
- **Gasto no Cartão vs Teto do Cartão** ganhou um Cartão próprio, com barra de progresso. A barra fica menta até o Teto e vermelha quando ele estoura. Logo abaixo vem o Investimento.
- **Ícone colorido em círculo por tipo de item**: Conta Fixa em azul, Assinatura em roxo, Compra Parcelada em laranja, Cartão em ciano, Dízimo em rosa e Salário/Disponível em menta. O ícone aparece em cada linha e no cabeçalho do Cartão da lista.
- **Check de "paga" à direita da Conta Fixa.** É um círculo de 26 px, vazio (borda `bordaCampo`) quando a conta não está paga e menta com visto quando está. O alvo de toque é de 48 dp, com papel `checkbox` e rótulo "Paga: Aluguel". Ele é irmão do botão de editar a linha, não fica aninhado nele. O ícone do tipo continua à esquerda.
- **Conta Dividida em uma linha.** O detalhe ficou "Sua parte R$ 600,00 · Gabriel R$ 600,00" e usa a largura toda, por baixo do check; o total fica à direita do nome. O leitor de tela continua ouvindo a frase completa ("Dividida com Gabriel, sua parte…, parte de Gabriel…").
- **Histórico padronizado.** Cada Mês mostra o nome por extenso (o Mês Atual ganha a etiqueta "Atual" ao lado) e, abaixo, "Disponível R$ …" na mesma linha, igual em todos.
- **Fonte Inter** (`@expo-google-fonts/inter`, pesos 400/500/600/700). Ela deixa a web e o Android iguais e tem algarismos tabulares bons para valores em coluna. Os títulos são mais pesados e têm espaçamento negativo; os sobretítulos ficam em caixa alta.
- **Ícones `@expo/vector-icons` (MaterialCommunityIcons)**, que já estava previsto no `docs/ui.md`.
- **Barra de abas inferior** com fundo liso e uma linha fina no topo. Cada aba tem um ícone cheio sobre o rótulo, sempre visíveis; a ativa fica em menta e as inativas em cinza, sem pílula atrás do ícone (#23). Um traço menta com os cantos superiores arredondados, encostado no topo da barra, marca a aba ativa e desliza ao trocar de aba (#27). Não há botão de ação central: seria uma função nova (escolher o tipo de item a adicionar), fora do escopo.
- **Rodapé fixo** (Salvar, Entrar) numa superfície com cantos superiores arredondados.
- **Raios**: campo 12, bloco 14, Cartão 20, botão em pílula. Espaçamento na mesma escala de 4 dp.

## Paleta e contraste (WCAG 2.1)

| Token                                        | Cor                                               | Contraste conferido                                               |
| -------------------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------- |
| `fundo`                                      | `#0E0E10`                                         | —                                                                 |
| `superficie` (Cartão, barra de abas)         | `#17171A`                                         | —                                                                 |
| `superficieElevada` (bloco, rodapé)          | `#1F1F23`                                         | —                                                                 |
| `superficieAlternativa` (pressionado)        | `#2A2A2F`                                         | —                                                                 |
| `campo` (fundo do campo)                     | `#121214`                                         | —                                                                 |
| `borda` (decorativa)                         | `#2A2A30`                                         | não carrega informação                                            |
| `bordaCampo` (campo, check vazio)            | `#71717A`                                         | 3,4–4,0:1 com as superfícies vizinhas (≥ 3:1, componente)         |
| `texto`                                      | `#F4F4F5`                                         | 13,0:1 (pressionado) a 17,5:1 (fundo)                             |
| `textoSecundario`                            | `#A1A1AA`                                         | 5,6:1 (pressionado) a 7,5:1 (fundo)                               |
| `primaria`                                   | `#34D399`                                         | 7,4:1 (pressionado) a 10,0:1 (fundo); 8,0:1 sobre `primariaSuave` |
| `textoSobrePrimaria`                         | `#03251A`                                         | 8,5:1 sobre a primária                                            |
| `primariaSuave`                              | `#0F2A21`                                         | fundo do destaque "A receber de"                                  |
| `perigo`                                     | `#F87171`                                         | 5,2:1 (pressionado) a 7,0:1; 6,2:1 sobre `perigoSuave`            |
| `textoSobrePerigo` / `perigoSuave`           | `#2A0808` / `#2E1416`                             | 6,7:1 sobre o perigo                                              |
| `atencao` / `atencaoSuave`                   | `#FBBF24` / `#2A2210`                             | 8,6:1 a 11,6:1                                                    |
| Ícones: azul / roxo / laranja / ciano / rosa | `#60A5FA` `#A78BFA` `#FB923C` `#22D3EE` `#F472B6` | 5,9:1 a 8,3:1 sobre o círculo; 6,0:1 a 9,9:1 sobre o Cartão       |
| Login: branco sobre o gradiente              | `#FFFFFF`                                         | ≥ 4,5:1 medido nos pixels atrás do nome e da frase                |
| Login: texto do botão                        | `#064E3B` sobre `#FFFFFF`                         | 9,7:1                                                             |

Todo texto passa de 4,5:1 (AA) sobre o fundo em que aparece. Os ícones e a `bordaCampo` passam de 3:1 (componente de interface). A cor nunca é o único sinal: o negativo tem "-", a Conta Fixa paga mostra um visto no check e o teto estourado tem texto de alerta.

## Capturas

| Arquivo                                       | Tela                                                                  |
| --------------------------------------------- | --------------------------------------------------------------------- |
| `01-login.png`                                | Login: gradiente verde, marca F, FinanceApp, Entrar com Google        |
| `02-mes-atual-resumo.png`                     | Mês Atual: Acerto a receber, Disponível em destaque, blocos do Resumo |
| `03-mes-atual-cartao-e-contas-fixas.png`      | Cartão (Gasto vs Teto, barra) e Contas Fixas com check de paga        |
| `04-mes-atual-assinaturas.png`                | Fim das Contas Fixas (Total, Acerto) e Assinaturas                    |
| `05-mes-atual-parceladas-e-abrir-mes.png`     | Compras Parceladas e o botão Abrir Janeiro de 2027                    |
| `06-confirmacao-abrir-mes.png`                | Confirmação em linha de Abrir Mês, com as contagens                   |
| `07-resumo-em-edicao.png`                     | Resumo editando Salário e percentuais                                 |
| `08-historico.png`                            | Histórico com três Meses                                              |
| `09-mes-anterior.png`                         | Mês anterior aberto pelo Histórico: Voltar e aviso de atenção         |
| `10-pessoas.png`                              | Pessoas e Conta                                                       |
| `11-formulario-conta-fixa-dividida.png`       | Editar Aluguel: dividida com Gabriel, percentual e partes             |
| `12-formulario-conta-fixa-seletor-pessoa.png` | Seletor de Pessoa aberto                                              |
| `13-formulario-compra-parcelada.png`          | Editar Carregador: parcela atual de total, com barra                  |
| `14-formulario-assinatura.png`                | Editar Netflix                                                        |
| `15-confirmacao-remover.png`                  | Confirmação de remoção no rodapé                                      |
| `16-formulario-pessoa.png`                    | Editar Gabriel                                                        |
| `17-formulario-nova-conta-fixa.png`           | Nova Conta Fixa (Salvar desabilitado)                                 |
| `18-alerta-teto-estourado.png`                | Alerta "Cartão acima do teto" (dados com uma Parcela a mais)          |
| `19-cartao-acima-do-teto.png`                 | Cartão com barra vermelha e Investimento negativo                     |
| `20-estado-vazio-nenhum-mes.png`              | Estado vazio: Nenhum Mês ainda                                        |
| `21-historico-vazio.png`                      | Histórico vazio                                                       |
| `22-criar-primeiro-mes.png`                   | Criar primeiro Mês com o seletor de mês                               |
| `23-estado-carregando.png`                    | Estado carregando                                                     |
| `24-estado-erro.png`                          | Estado de erro com Tentar de novo                                     |
| `25-campo-focado.png`                         | Editar Aluguel com o Valor total focado: só a borda menta (#23)       |

Na #23 as capturas com a barra de abas (02 a 08, 10 e 18 a 24) foram refeitas com a barra nova, nos mesmos dados e posições; fora a barra, os pixels são iguais aos da #20. A barra aparece com cada aba ativa em `02` (Mês), `08` (Histórico) e `10` (Pessoas). A `22` agora mostra o Salário focado (`autoFocus`) com a borda menta única.

Na #27 as mesmas capturas com a barra (02 a 08, 10 e 18 a 24) foram refeitas com o traço menta acima da aba ativa, nos mesmos dados e enquadramentos. Nelas também aparece a alça de arrasto que a #24 pôs à direita de cada item das listas do Mês, por isso 03 a 06 e 19 diferem além da barra; nas demais, fora a barra, os pixels são iguais aos da #23 (a 23 muda só o quadro do indicador de carregamento).

A alça fazia o detalhe da Conta Dividida quebrar em duas linhas. Como ela só ocupa o topo da linha, o detalhe agora avança por baixo dela e usa a largura toda do item: "Sua parte R$ 600,00 · Gabriel R$ 600,00" volta a caber numa linha (03 e 04 refeitas). Com valores ou nome maiores, os dois valores continuam inteiros e o nome da Pessoa termina em reticências.
