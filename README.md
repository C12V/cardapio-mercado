# Cardápio & Mercado

Planejador semanal de refeições em PT-BR com geração automática de lista de compras separada por corredor. Todos os dados ficam salvos no navegador via `localStorage`.

## Como usar

1. Escolha os pratos de almoço e jantar de segunda a domingo na grade semanal.
2. A lista ao lado soma automaticamente ingredientes repetidos com a mesma unidade (por exemplo, `200g frango` + `300g frango` vira `500g frango`).
3. Marque os itens que já estão na despensa para não incluí-los ao copiar para o WhatsApp.
4. Use **Imprimir lista** para gerar uma versão limpa em papel ou PDF.

## Personalizando o catálogo

O app já traz 12 refeições brasileiras prontas. Clique em **Novo prato** ou **Editar** e informe um ingrediente por linha no formato:

```text
300 g frango | Açougue
500 g batata | Hortifruti
```

Corredores disponíveis: Hortifruti, Açougue, Laticínios, Mercearia, Padaria e Limpeza.

## Publicação na Vercel

O repositório contém `vercel.json` com headers de segurança configurados (`Content-Security-Policy`, `HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `COOP` e `CORP`). Basta publicar o diretório como site estático na Vercel ou no GitHub Pages.

## Verificação

```bash
python3 tests/verify.py
```
