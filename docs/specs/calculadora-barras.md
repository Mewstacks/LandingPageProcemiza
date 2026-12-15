# Calculadora em barras (v6)

## Problema
A v5 era um assistente de 3 passos: o ganho só aparecia no fim, os tipos de trabalho eram verbos
abstratos (Copiar, Conferir…) e o salário pedia jargão (Bruto, Regime, Benefícios) logo de cara.
O dono achou feia e pouco intuitiva. Referências olhadas em 14/12/2026: Attio (chips de tarefa +
barras em escala log, resultado ao vivo), Wise e Nubank (preenchido, ao vivo), Slack e Contra (ganho
dito em dias), UiPath (assistente com resultado escondido = o erro a não repetir).

## Decisões (alinhadas com o dono)
- Uma tela só, sem passos nem "Continuar". Já nasce preenchida e o número muda enquanto arrasta.
- Tarefa em botões grandes com nome concreto; tempo, frequência e salário em barras de arrastar.
- Barra aceita toque e arrasto em qualquer ponto (no iPhone o range nativo só anda pela bolinha:
  WebKit bug 266283). O `<input type="range">` nativo fica por baixo para teclado e leitor de tela.
- Frequência numa barra só, de "1 vez por mês" a "100 vezes por dia".
- Regime, benefícios e custo total num "Detalhes do salário" fechado (padrão: Simples, sem benefícios).
- Resultado: teto por ano em dígitos que rolam + quadro dos 230 dias úteis do ano (um quadrado por
  dia, laranja = dia devolvido) + a conta numa linha + chamada para o relatório completo, que mostra o
  que só existe nele (conta por rotina, investimento que se paga, 3 anos).
- Celular: barra fixa no rodapé com o número enquanto os controles estão na tela.
- Conta, fontes, relatório e API sem mudança (`lib/plan.ts`, `/api/relatorio`).

## Critérios de aceitação
1. Ao abrir, o ganho por ano e os dias aparecem sem nenhum clique.
2. Tocar em qualquer ponto de uma barra leva o valor para aquele ponto; arrastar na horizontal muda o
   valor; arrastar na vertical rola a página sem mudar nada.
3. Tab chega em cada barra; setas, Home e End mudam o valor; leitor de tela lê o valor por extenso.
4. Dias devolvidos = horas devolvidas no ano ÷ 8,8 h (44 h ÷ 5 dias); o ano útil tem 230 dias.
5. Acima de 230 dias o quadro enche e a legenda diz quantas pessoas em tempo integral.
6. 375 px sem rolagem horizontal; alvos de toque ≥ 44 px; contraste AA.
7. Rascunho guardado (`procemiza:rotina:v6`) volta validado; lixo cai no padrão.

## Fora de escopo
Mudar a conta, as fontes, o e-mail, o PDF ou a rota do relatório.
