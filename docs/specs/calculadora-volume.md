# Calculadora por volume, em faixa, com erro e salários

Data: 15/12/2026. Substitui a apresentação da v6 (`calculadora-barras.md`); mantém barras, uma tela e o
relatório por e-mail.

## Problema

O dono acha a v6 bonita mas pouco crível: "minutos × vezes por dia × %" com um número só ("até R$ X")
parece inventado e não choca.

## Pesquisa (15/12/2026)

- UiPath publica a fórmula: horas = volume × minutos ÷ 60; FTE = horas × 12 ÷ 2.080.
  https://docs.uipath.com/orchestrator/automation-cloud/latest/user-guide/roi-configuration
- Tipalti, Esker e Ramp: padrão com fonte que o visitante troca, cenários em vez de "até", valor em
  linhas (tempo, erro), relatório atrás do e-mail. https://tipalti.com/ap-roi-calculator/ ·
  https://www.esker.com/es/calculadora-roi-automatizacion-procesos-financieros/ ·
  https://ramp.com/blog/accounts-payable/ap-automation-roi
- Forrester TEI corta benefício em 10% a 20% por risco. https://tei.forrester.com/go/microsoft/businesscentral
- Erro de digitação 1% a 5% por célula (Panko, 14 estudos). https://arxiv.org/pdf/0802.3457
- Salário médio de admissão 2025: R$ 2.294,62 (Novo CAGED).
  https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/estatisticas-trabalho/novo-caged/2025/dezembro/sumario-executivo_-acumulado-e-dezembro-2025.pdf

## Decisões do dono

1. Lógica: volume + erro, em faixa, sem preço.
2. Destaque: R$ por ano em faixa e, logo abaixo, "o mesmo que N a M salários dessa pessoa".
3. Entradas: rotina, quantos por mês, minutos por item, salário (começa no CAGED); pode somar rotinas;
   sai o quadro de dias.

## Conta

Por rotina, com `volume` itens por mês e `min` minutos por item; `hora` = custo da hora (lib/cost.ts):

- horas antes = volume × min ÷ 60
- erro (horas) = volume × taxa × min ÷ 60, taxa 1% na ponta baixa e 4% na alta (refazer o item uma vez)
- ponta baixa = (horas antes + erro baixo) × prudente da rotina × 0,8 (corte de risco TEI 20%)
- ponta alta = (horas antes + erro alto) × teto da rotina × 0,9 (corte TEI 10%)
- R$ por ano = horas × hora × 12; salários = R$ por ano ÷ salário bruto mensal (ou custo mensal no modo
  custo, dito como "custos mensais")

Nenhuma rotina tem prudente 0 (16/12/2026: "R$ 0 a R$ 32 mil" foi rejeitado). Analisar usa Dell'Acqua (25,1% mais rápido dentro da fronteira) e Atender usa Brynjolfsson, Li e Raymond (+14% por hora = 12% menos tempo).

## Tela

- Barras: "Quantos por mês" (5 a 5.000, passos log), "Minutos por item" (1 a 60, padrão por rotina),
  salário (padrão R$ 2.300).
- Resultado: "R$ 21 mil a R$ 31 mil / por ano"; "o mesmo que 7 a 10 salários dessa pessoa"; duas linhas:
  "41 h por mês em tarefa repetida", "R$ 2,1 mil por ano refazendo erro". Botão do relatório.
- Some: quadro de dias, legenda, linha da conta, linha de siglas de fonte. Fontes vão para o relatório.

## Fora de escopo

Preço/payback, cenário de 3 anos na tela, mudança no visual das barras.

## Aceite

- Teste: 300 notas × 5 min, salário R$ 2.300, Simples → horas antes 25; números batem com a fórmula acima.
- Ponta baixa < ponta alta sempre; salários > 0 quando há ganho.
- Relatório, e-mail e PDF mostram a mesma faixa que a tela (servidor recalcula com `evaluate`).
- 375 px sem rolagem lateral; teclado nas barras; typecheck, lint e testes verdes.
