# Fluxo

Painel financeiro pessoal que roda **inteiro no navegador**. Importe o extrato do banco em CSV e veja entradas, saídas, saldo do mês e gastos por categoria. Sem servidor, sem conta, sem rastreio: os dados ficam no `localStorage` do seu aparelho.

HTML, CSS e JavaScript puros (módulos ES), **zero dependências em produção**, 47 testes e 100% das linhas cobertas.

[![CI](https://github.com/asafedev-br/fluxo-financeiro/actions/workflows/ci.yml/badge.svg)](https://github.com/asafedev-br/fluxo-financeiro/actions/workflows/ci.yml)
![license](https://img.shields.io/badge/license-MIT-4F46E5)

**Demonstração:** https://asafedev-br.github.io/fluxo-financeiro/?demo (dados fictícios)

## O que faz

- Importa CSV de bancos diferentes: detecta separador (`;`, `,` ou tab), aceita coluna única de valor **ou** crédito e débito separados, datas `21/12/2026`, `2026-12-21` e `21/12/26`, valores `1.234,56` e `1,234.56`.
- Categoriza por regras (palavras-chave sem acento e sem diferença de maiúsculas). As regras são uma lista simples em `src/categorize.js`.
- Mostra entradas, saídas, saldo, gasto médio dos últimos meses, gráfico por mês, rosca por categoria, maiores gastos e tabela com busca.
- Importar o mesmo arquivo duas vezes **não duplica** lançamentos; duas compras idênticas no mesmo dia continuam existindo.
- Linhas inválidas não derrubam a importação: elas viram um aviso com o número da linha.
- Arraste e solte o arquivo em qualquer lugar da página.

## Decisões de projeto

| Tema | Decisão |
|---|---|
| **Dinheiro** | Tudo em **centavos inteiros**. Nada de `0.1 + 0.2`. Só formata para reais na hora de exibir. |
| **Privacidade** | Nenhuma requisição de rede. Nem fontes externas: usa a fonte do sistema. |
| **Módulos pequenos e puros** | `csv`, `money`, `transactions`, `categorize`, `stats` não tocam no DOM. Por isso são testados sem navegador. |
| **Gráficos** | Canvas 2D feito à mão (barras e rosca), com suporte a telas de alta densidade. Sem biblioteca de gráficos. |
| **Acessibilidade** | Foco visível, rótulos nos controles, `role="img"` e descrição nos gráficos, respeita `prefers-reduced-motion`. |
| **Build** | Nenhum. O que está no repositório é o que roda. |

## Estrutura

```
index.html
css/style.css
src/
  csv.js            parser de CSV com aspas, CRLF e detecção de separador
  money.js          texto para centavos e centavos para reais
  transactions.js   leitura do extrato, datas, deduplicação
  categorize.js     regras de categoria
  stats.js          totais mensais, gastos por categoria, média
  store.js          persistência local
  chart.js          gráficos em canvas
  main.js           interface
  sample.js         gerador determinístico de dados fictícios
tests/              Vitest
```

## Rodar e testar

```bash
npm install
npm start               # servidor estático local
npm test                # 47 testes
npm run test:coverage   # com limite mínimo de cobertura
```

Para ver o painel já preenchido, abra `index.html?demo`.

## Limites conhecidos

- O formato dos bancos varia: se o seu CSV usar nomes de coluna muito diferentes de "Data", "Descrição" e "Valor", a importação avisa que não achou as colunas.
- As categorias são palavras-chave, não inteligência artificial. Edite a lista para o seu uso.
- Não lê OFX nem PDF.

## Licença

MIT. Feito por [Asafe](https://asafeweb.com.br).
