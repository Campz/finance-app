# Proposta de design: tema escuro (#20, fase 1)

Capturas para aprovação antes de aplicar o visual ao app inteiro. Foram feitas na web, em 390 px de largura, no navegador do Orca, com um Supabase simulado em memória carregado com os dados da planilha: Salário R$ 3.492,00, Contas Fixas divididas 50% com Gabriel, cinco Assinaturas, cinco Compras Parceladas e três Meses (out, nov e dez de 2026).

## Direção

- **Tema escuro único.** O fundo é quase preto (`#0A0E0D`) e as superfícies sobem em camadas (Cartão → bloco interno → linha pressionada), cada uma um pouco mais clara. A separação vem da cor, não de sombra.
- **Destaque verde-menta `#34D399`**, usado sem ajuste porque passa com folga no contraste (9,2:1 sobre o Cartão). Ele marca o Disponível, as ações e a aba ativa.
- **O número primeiro.** O Disponível aparece em 40 px, em menta, no topo do Resumo, como o saldo da referência. Abaixo dele fica uma grade 2×2 de blocos com Salário, Contas Fixas, Teto do Cartão e Dízimo.
- **Gasto no Cartão vs Teto do Cartão** ganhou um Cartão próprio, com barra de progresso. A barra fica menta até o Teto e vermelha quando ele estoura. Logo abaixo vem o Investimento.
- **Ícone colorido em círculo por tipo de item**: Conta Fixa em azul, Assinatura em roxo, Compra Parcelada em laranja, Cartão em ciano, Dízimo em rosa e Salário/Disponível em menta. O ícone aparece em cada linha e no cabeçalho do Cartão da lista.
- **Caixa "paga" dentro do ícone.** O ícone da Conta Fixa é a própria caixa de marcar. Não paga, mostra um anel vazio no canto; paga, vira um círculo menta com um visto. O alvo continua com 48 dp, o papel `checkbox` e o rótulo "Paga: Aluguel".
- **Fonte Inter** (`@expo-google-fonts/inter`, pesos 400/500/600/700). Ela deixa a web e o Android iguais e tem algarismos tabulares bons para valores em coluna. Os títulos são mais pesados e têm espaçamento negativo; os sobretítulos ficam em caixa alta.
- **Ícones `@expo/vector-icons` (MaterialCommunityIcons)**, que já estava previsto no `docs/ui.md`.
- **Barra de abas inferior** com ícone e rótulo sempre visíveis, e uma pílula menta atrás do ícone da aba ativa. Não há botão de ação central: seria uma função nova (escolher o tipo de item a adicionar), fora do escopo.
- **Rodapé fixo** (Salvar, Entrar) numa superfície com cantos superiores arredondados.
- **Raios**: campo 12, bloco 14, Cartão 20, botão em pílula. Espaçamento na mesma escala de 4 dp.

## Paleta e contraste (WCAG 2.1)

| Token                                        | Cor                                               | Contraste conferido                                           |
| -------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------- |
| `fundo`                                      | `#0A0E0D`                                         | —                                                             |
| `superficie` (Cartão)                        | `#141A18`                                         | —                                                             |
| `superficieElevada` (bloco, rodapé)          | `#1C2421`                                         | —                                                             |
| `superficieAlternativa` (pressionado)        | `#26302C`                                         | —                                                             |
| `campo` (fundo do campo)                     | `#101513`                                         | —                                                             |
| `borda` (decorativa)                         | `#232C29`                                         | não carrega informação                                        |
| `bordaCampo`                                 | `#66736E`                                         | 3,2–3,9:1 com as superfícies vizinhas (≥ 3:1, componente)     |
| `texto`                                      | `#F2F6F4`                                         | 14,6:1 (elevada) a 17,8:1 (fundo)                             |
| `textoSecundario`                            | `#9BA8A3`                                         | 5,5:1 (pressionado) a 7,9:1 (fundo)                           |
| `primaria`                                   | `#34D399`                                         | 8,3:1 (elevada) a 10,1:1 (fundo); 8,0:1 sobre `primariaSuave` |
| `textoSobrePrimaria`                         | `#03251A`                                         | 8,5:1 sobre a primária                                        |
| `primariaSuave`                              | `#0F2A21`                                         | fundo do destaque "A receber de"                              |
| `perigo`                                     | `#F87171`                                         | 5,7:1 (elevada) a 7,0:1; 6,2:1 sobre `perigoSuave`            |
| `textoSobrePerigo` / `perigoSuave`           | `#2A0808` / `#2E1416`                             | 6,7:1 sobre o perigo                                          |
| `atencao` / `atencaoSuave`                   | `#FBBF24` / `#2A2210`                             | 9,4:1                                                         |
| Ícones: azul / roxo / laranja / ciano / rosa | `#60A5FA` `#A78BFA` `#FB923C` `#22D3EE` `#F472B6` | 5,9:1 a 8,3:1 sobre o próprio círculo                         |

Todo texto passa de 4,5:1 (AA) sobre o fundo em que aparece. Os ícones e a `bordaCampo` passam de 3:1 (componente de interface). A cor nunca é o único sinal: o negativo tem "-", a Conta Fixa paga troca o ícone por um visto e o teto estourado tem texto de alerta.

## Capturas

| Arquivo                                   | Tela                                                                   |
| ----------------------------------------- | ---------------------------------------------------------------------- |
| `01-mes-atual-resumo.png`                 | Mês Atual: Acerto a receber, Disponível em destaque e blocos do Resumo |
| `02-mes-atual-cartao-e-contas-fixas.png`  | Cartão (Gasto no Cartão vs Teto, barra) e Contas Fixas pagas/não pagas |
| `03-mes-atual-assinaturas.png`            | Fim das Contas Fixas (Total, Acerto) e Assinaturas                     |
| `04-mes-atual-parceladas-e-abrir-mes.png` | Compras Parceladas e o botão Abrir Janeiro de 2027                     |
| `05-confirmacao-abrir-mes.png`            | Confirmação em linha de Abrir Mês, com as contagens                    |
| `06-historico.png`                        | Histórico com três Meses                                               |
| `07-pessoas.png`                          | Pessoas e Conta                                                        |
| `08-formulario-editar-assinatura.png`     | Formulário de item: Editar Netflix                                     |
| `09-formulario-nova-assinatura.png`       | Formulário de item: Nova Assinatura (Salvar desabilitado)              |
| `10-login.png`                            | Login                                                                  |

## O que fica para a fase 2

Aplicar o visual aos formulários de Conta Fixa, Compra Parcelada e Pessoa (hoje eles só ganharam o ícone no título), a Criar primeiro Mês e ao cabeçalho do Mês anterior. Também falta atualizar `docs/ui.md` por completo: wireframes, padrões de cartão e de lista. A tabela de tokens já foi atualizada.
