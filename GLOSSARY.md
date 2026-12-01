# Controle de Gastos

Planejamento financeiro pessoal mês a mês, baseado na planilha "Controle de Gastos" do usuário: define quanto do salário vai para contas, cartão, investimento e dízimo, e quanto sobra livre.

## Orçamento

**Mês**:
O orçamento de um mês específico (ex.: dez/2026), contendo o salário, os percentuais e todos os itens planejados. Cada Mês nasce como cópia do anterior e fica guardado como histórico.
_Avoid_: Período, competência, planilha

**Mês Atual**:
O Mês aberto mais recente; é o que o usuário vê e edita por padrão.
_Avoid_: Mês corrente, mês vigente

**Abrir Mês**:
Criar o Mês seguinte a partir do Mês Atual: copia Salário, percentuais, Contas Fixas e Assinaturas, avança as Parcelas e descarta as Compras Parceladas quitadas.
_Avoid_: Virar o mês, fechar mês, novo mês

**Salário**:
A única renda considerada no Mês; base de cálculo de todos os percentuais.
_Avoid_: Renda, receita, entrada

**Dízimo**:
Valor reservado como percentual do Salário (padrão 5%), editável por Mês.
_Avoid_: Doação, oferta

## Contas fixas

**Conta Fixa**:
Despesa mensal paga fora do cartão (aluguel, água, luz, internet, telefone).
_Avoid_: Gasto mensal, despesa fixa, boleto

**Conta Dividida**:
Conta Fixa que o usuário paga integralmente e cuja parte de uma Pessoa é reembolsada depois; no orçamento do Mês só pesa a parte do usuário.
_Avoid_: Rateio, conta compartilhada

**Pessoa**:
Alguém que divide Contas Fixas com o usuário e o reembolsa (ex.: Gabriel). Não usa o app.
_Avoid_: Contato, colega, usuário

**Acerto**:
O valor que uma Pessoa deve reembolsar ao usuário num Mês: a soma da parte dela em cada Conta Dividida.
_Avoid_: Repasse, transferência, dívida

## Cartão e investimento

**Percentual de Investimento**:
Fatia do Salário (padrão 35%), editável por Mês, que cobre os Gastos no Cartão e cujo restante vira Investimento.
_Avoid_: Reserva

**Teto do Cartão**:
Salário × Percentual de Investimento; o máximo que os Gastos no Cartão podem consumir num Mês.
_Avoid_: Fatura máxima, limite do cartão

**Gasto no Cartão**:
A soma das Assinaturas e das Parcelas do Mês.
_Avoid_: Caixinha, fatura

**Assinatura**:
Cobrança recorrente no cartão com valor fixo por Mês (ex.: Netflix, Spotify).
_Avoid_: Recorrente, serviço, mensalidade

**Compra Parcelada**:
Compra no cartão dividida em N parcelas; entra nos Meses enquanto houver parcela a pagar.
_Avoid_: Parcelamento, compra a prazo

**Parcela**:
O valor de uma Compra Parcelada que cai num Mês específico, identificado como atual/total (ex.: 3/10).
_Avoid_: Prestação

**Investimento**:
O que sobra do Teto do Cartão depois dos Gastos no Cartão. Fica negativo quando o cartão estoura o teto.
_Avoid_: Aplicação, poupança

## Resultado

**Disponível**:
Salário − Contas Fixas − Teto do Cartão − Dízimo: o dinheiro livre do Mês.
_Avoid_: Saldo, sobra, livre
