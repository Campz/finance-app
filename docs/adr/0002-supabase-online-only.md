# Supabase como backend, sem modo offline na v1

Os dados ficam no Supabase (Postgres + Auth) e o app lê e escreve direto nele, exigindo conexão. Descartamos o offline-first com sincronização: para um orçamento revisado poucas vezes por mês, o ganho não paga a complexidade de resolver conflitos entre Android, iOS e web. Firebase foi a alternativa considerada; escolhemos Supabase pelo modelo relacional, que encaixa melhor em Meses, itens e Parcelas.
