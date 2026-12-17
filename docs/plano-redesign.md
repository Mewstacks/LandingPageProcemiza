# Plano: site da Procemiza refeito como um todo

16/12/2026. Reúne o que foi pedido, as pesquisas e o que já está feito na branch `feat/calculadora-barras` (sem commit).

## 1. Diagnóstico

| Problema | Causa | Onde aparece |
| --- | --- | --- |
| Site parece "padrão Claude barato" | Imitava a marca da própria Anthropic: fundo creme, serifa fina, laranja de destaque, pílulas e cantos redondos | O site inteiro |
| Site diz que a Procemiza faz só automação | O H1, o título no Google e as 3 soluções falam só de automação, integração e sistema | Hero, Soluções, metadata, imagem de compartilhamento (OG), llms.txt |
| Coisas desalinhadas (o "40" acima do "200", os "Ver mais" em alturas diferentes) | Cada cartão era ajustado no olho. Faltava uma regra: cartões lado a lado dividem as mesmas linhas | ChatNota, Soluções, e qualquer grade nova |
| Calculadora mostrava "R$ 0 a R$ 32 mil" | Analisar e Atender tinham piso 0% | Calculadora |
| 3D lento e borrado | Trilho de 250% da altura da tela; texturas em 1× | Hero |

Conclusão: o visual e a mensagem precisam ser decididos juntos. Consertar cartão por cartão sem isso não fecha.

## 2. Decisões já tomadas

- **Direção visual "industrial preciso"**: grafite frio, laranja da marca (#fc5f02), Archivo condensada e pesada como única família, cantos retos. Separação por degrau de tom, sem linha fina, sombra ou gradiente. Base: UiPath (raio 0, laranja), Cheesecake Labs (grotesca condensada), Wise (display condensado pesado), e Caxias como 2º polo metalmecânico do país.
- **3D "Mesa que se arruma"**: papéis espalhados viram pilhas e depois linhas de um sistema. Fica, porque também é a metáfora do braço tecnológico (bagunça vira sistema).
- **Calculadora**: uma só, conta real em faixa, nunca 80% fixo e nunca piso R$ 0. Sem quadro de dias.
- **SEO**: nenhuma rota sai. Metadata, JSON-LD, h1, sitemap e llms.txt continuam completos.
- **Posicionamento** (pesquisa de 16/12 em CI&T, Stefanini, DBC, Accenture, Thoughtworks, TOTVS, RD Station e Zenvia):
  - Quem vende muita coisa abre pela identidade ("Stefanini: consultoria global de tecnologia", DBC "Onde pessoas e tecnologia se completam").
  - Agrupam a oferta em 4 a 7 frentes.
  - Provam com um número por caso e com logos de clientes.
  - Quem abre pelo resultado vende uma coisa só.
- **H1 novo**: "O braço tecnológico da sua empresa." É a expressão do dono e segue o padrão de quem vende muita coisa.
- **4 frentes** (confirmadas pelo dono): Automação e integração · Sistemas sob medida · Site, SEO e Google · Campanhas e engajamento. O ChatNota fica como produto próprio.

## 3. A home, seção por seção

Cada seção tem uma afirmação e a prova dela. Seção sem afirmação sai.

1. **Hero**
   - Afirmação: "O braço tecnológico da sua empresa."
   - Apoio: "Automação, sistemas, site, SEO e campanhas. Um time só, em Caxias do Sul."
   - Ações: WhatsApp (principal) e "Calcular ganho" (secundária).
   - Visual: a mesa 3D.
2. **Frentes** (no lugar de Soluções): o que a gente faz, em 4 colunas alinhadas por subgrid.
   - Cada frente traz o nome, uma frase, 3 a 4 entregas concretas e "Ver mais".
   - A primeira frente leva a duas páginas: automação e integração.
3. **Calculadora**: prova da frente de automação, com quanto ela devolve por ano.
4. **ChatNota**: produto próprio, com a marca dele.
5. **Clientes**: quem já confia. É uma parede de logos pronta para crescer, sem legenda. Vem depois do ChatNota para manter a alternância de cor (laranja → papel → escuro → papel).
6. **Chamada final + rodapé**: o rodapé lista as 4 frentes com links, além de cidade e contato.

O menu do topo passa a ter Serviços (as 4 frentes), Calculadora, ChatNota, Clientes e WhatsApp.

## 4. Páginas e SEO

- **Ficam**:
  - Serviços: /automacao-de-processos, /integracao-de-sistemas, /sistemas-sob-medida.
  - Setores: /automacao-para-distribuidoras, /automacao-para-transportadoras, /automacao-para-industrias, /automacao-para-clinicas, /automacao-para-escritorios-contabeis.
  - Cidades: /caxias-do-sul, /porto-alegre-e-regiao.
  - Outras: /calculadora, /privacidade e as páginas do WhatsApp.
- **Novas**, no mesmo molde das páginas de serviço (h1, resposta direta, quando faz sentido, exemplo, JSON-LD Service):
  - `/criacao-de-sites-e-seo`: site, SEO, Perfil da Empresa no Google, medição.
  - `/campanhas-e-engajamento`: campanhas de WhatsApp e e-mail, CRM, relacionamento.
- **Título da home no Google**: hoje é "Sistemas sob medida e automação em Caxias do Sul". A proposta é "Procemiza | Tecnologia para empresas em Caxias do Sul", com a descrição citando as 4 frentes.
  - Risco: mexer no título pode oscilar a posição por algumas semanas.
  - O que segura: as páginas de automação e sistemas continuam com os próprios títulos.
- **Organization no JSON-LD**: `knowsAbout` e catálogo de serviços passam a ter as 4 frentes.
- **llms.txt e imagem OG** são refeitos com o H1 novo.

## 4b. Palavras-chave: o que as pessoas digitam (16/12/2026)

Fonte: as sugestões do Google (autocomplete pt-BR). Só aparece termo que tem volume de busca. Elas dizem se existe busca, não quantas. O Google Trends bloqueou (429), e o Search Console ainda não foi lido.

| Termo | Busca existe? | Uso |
| --- | --- | --- |
| braço tecnológico | **não** (sugere "braço do homem de ferro") | só como frase de apoio, nunca no título |
| empresa de tecnologia caxias do sul | sim | **title e H1 da home** |
| empresa de software caxias do sul / empresas de desenvolvimento de software caxias do sul | sim | title de /sistemas-sob-medida e descrição da home |
| desenvolvimento aplicativo caxias do sul | sim | entrega de sistemas sob medida |
| sistema sob medida | sem sugestão | a rota fica; o title passa a dizer "Desenvolvimento de software" |
| automação de processos caxias / automação caxias do sul | sem sugestão local; "automação" em Caxias é industrial | title nacional: "Automação de processos e WhatsApp para empresas" |
| empresa de automação de processos · automação whatsapp para empresas · automação de processos com ia | sim (nacional) | H2 e texto da página de automação |
| integração de sistemas erp / via api | sim (nacional) | página de integração |
| criação de sites caxias do sul · seo local caxias do sul | sim | página nova `/criacao-de-sites-e-seo` |
| marketing digital caxias do sul · agência de marketing digital caxias do sul · tráfego pago caxias do sul | sim | página nova `/marketing-digital` (no lugar de "campanhas de engajamento", que ninguém digita) |
| empresa de ti caxias do sul | sim, mas a busca quer suporte técnico | fora, a menos que a Procemiza faça suporte |

Resultado:

- **Title da home**: "Empresa de Tecnologia em Caxias do Sul | Procemiza".
- **H1 da home**: "Sua empresa de tecnologia em Caxias do Sul." Tem o termo exato que as pessoas buscam e mantém a ideia de ser o braço tecnológico de quem contrata.
- **Apoio**: "Automação, sistemas, sites, SEO e marketing digital. Um time só cuida de tudo."
- **Nomes das frentes**, com as palavras que as pessoas usam:
  - Automação e integração
  - Desenvolvimento de software
  - Sites e SEO
  - Marketing digital

## 5. Sistema visual (vale para todas as seções, antes de qualquer ajuste)

- **Escala tipográfica**: 5 tamanhos no máximo (poster, display, título, texto, pequeno). Títulos condensados em 70% e peso 800.
- **Grade**: margens externas iguais. Cada seção é uma composição diferente da vizinha.
- **Alinhamento** (regra dura):
  - Cartões lado a lado usam subgrid ou linhas fixas.
  - Preço, botão e link ficam presos na base do cartão.
  - Números em dígitos tabulares.
- **Ações**: um botão cheio por tela. O resto é link sublinhado. Cantos retos.
- **Checagem automática**: um script mede, na página aberta, se elementos irmãos de cartões vizinhos estão na mesma altura. Roda em 375, 768 e 1440 antes de dar qualquer coisa por pronta.

## 6. Ordem de execução

| Fase | O quê | Status |
| --- | --- | --- |
| 0 | Tokens, fonte, cantos, paleta | feito |
| 0 | 3D: cena, velocidade, nitidez | feito, falta conferir no celular |
| 0 | Calculadora: composição nova, piso > 0, blocos de salário | feito, falta a 2ª rodada no celular |
| 0 | Alinhamento ChatNota e Soluções | feito |
| 1 | Conteúdo: H1, apoio, 4 frentes, menu, rodapé (content/*.ts) | feito |
| 2 | Seção Serviços (4 frentes em subgrid), que substitui Soluções | feito |
| 3 | 2 páginas novas + pages.ts + sitemap + JSON-LD + llms.txt + OG | feito, com as entregas que o dono marcou; falta caso com número |
| 4 | Passada de visual nas seções restantes | feito: rodapé alinhado, ação principal por página; relatório não revisto |
| 5 | Verificação: 3 larguras, script de alinhamento, lint, tsc, vitest | feito; build e contraste AA pendentes (RAM < 8 GB) |
| 6 | Mostrar o diff. Commit e deploy só com OK | — |

## 7. O que preciso do dono

1. Entregas reais de **Site, SEO e Google** e de **Campanhas e engajamento** (o que entra no pacote). Sem isso as páginas novas ficam genéricas, e nada vai ser inventado.
2. Algum caso com número dessas duas frentes, se houver.
3. Logos dos clientes novos, em SVG ou PNG transparente, com autorização de uso.
4. OK para trocar o título da home no Google.
