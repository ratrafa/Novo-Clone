---
name: Meta Pixel — Kit Infantil de Férias
description: Arquitetura e regras do Pixel da Meta implementado na landing page kit-ferias.
---

## Pixel ID
`1548423386983930` — configurado em `artifacts/kit-ferias/index.html`.

## Regra de PageView
- `fbq('init', ...)` fica no `<head>` do index.html — **sem** chamar PageView no base code.
- `pixelPageView()` é chamado **apenas** em `SalesPage.tsx` no `useEffect` de mount.
- `QuizGate.tsx` **não** dispara PageView — evita duplicação (o quiz é um overlay na mesma página).

## Sequência de eventos do funil

```
PageView           ← SalesPage mount (sempre)
QuizStart          ← clique em "Começar" no quiz
QuizStep × 7      ← cada resposta (step + answer)
QuizInterstitial   ← tela 50% do quiz
Lead               ← processamento concluído (quiz_profile preenchido)
QuizResult         ← resultado exibido
QuizOfferReveal    ← clique em "Ver meu Kit" no resultado
ViewContent        ← mesmo clique acima (produto agora visível)
PricingView        ← seção #pricing entra viewport (IntersectionObserver, once)
CtaClick           ← scroll-to-offer CTAs
InitiateCheckout   ← todos os redirects para Kiwify
UpsellInteraction  ← view / accept / decline do modal de upsell
```

## Eventos padrão Meta vs customizados
- `fbq('track', ...)`: PageView, ViewContent, Lead, InitiateCheckout
- `fbq('trackCustom', ...)`: todos os demais (QuizStart, QuizStep, QuizInterstitial, QuizResult, QuizOfferReveal, PricingView, CtaClick, UpsellInteraction)

## eventID
Gerado via `crypto.randomUUID()` (fallback timestamp+random) em cada evento — pronto para deduplicação com a API de Conversões server-side.

## Onde está o código
- Helper centralizado: `artifacts/kit-ferias/src/lib/pixel.ts`
- Base code + noscript: `artifacts/kit-ferias/index.html` (noscript no `<body>`, script no `<head>`)

## Why
`BaseParams` tem index signature `[key: string]: unknown` para evitar casts `as Record<string, unknown>` nas funções públicas — todas as interfaces filhas herdam compatibilidade com TypeScript strict.
