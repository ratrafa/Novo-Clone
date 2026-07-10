---
name: Meta Pixel — Kit Infantil de Férias
description: Arquitetura e regras do Pixel da Meta implementado na landing page kit-ferias.
---

## Pixel ID
`4275481509369015` — configurado em `artifacts/kit-ferias/index.html`.

## REGRA CRÍTICA — fbq('init') obrigatório no código base
`fbq('init', '4275481509369015')` **deve** estar explicitamente no `<head>` do index.html.
O Utmify pixel.js **não** substitui essa chamada para fins de diagnóstico:
extensões (Meta Pixel Helper) e o painel de Teste de Eventos do Facebook procuram
`fbq('init', 'ID')` no código-fonte — sem ela, o pixel não é detectado por nenhuma
ferramenta, mesmo que o fbevents.js esteja carregado.

## Regra de PageView
- `fbq('init', ...)` no `<head>` do index.html — **sem** PageView no base code.
- `pixelPageView()` chamado **apenas** em `SalesPage.tsx` no `useEffect` de mount.

## Sequência de eventos do funil (versão atual — sem quiz)

```
PageView           ← SalesPage mount (sempre)
ViewContent        ← mesmo mount (produto visível imediatamente)
PricingView        ← seção #pricing entra viewport (IntersectionObserver, once)
CtaClick           ← CTAs de scroll-to-offer
InitiateCheckout   ← todos os redirects para Kiwify
UpsellInteraction  ← view / accept / decline do modal de upsell
```

## Eventos padrão Meta vs customizados
- `fbq('track', ...)`: PageView, ViewContent, InitiateCheckout
- `fbq('trackCustom', ...)`: PricingView, CtaClick, UpsellInteraction

## Links Kiwify
- Kit Completo (R$24): `pay.kiwify.com.br/FIeXOm2`
- Upsell Kit Completo (R$17): `pay.kiwify.com.br/HCl2POX`
- Kit Essencial (R$10): `pay.kiwify.com.br/xNbiNo5`

## Utmify
- Pixel ID: `6a5132ffa305349af94af672`
- IC configurado com **Contém URL** → `pay.kiwify.com.br` (cobre os 3 botões com uma regra)

## eventID
Gerado via `crypto.randomUUID()` (fallback timestamp+random) em cada evento — pronto para deduplicação com a API de Conversões server-side.

## Onde está o código
- Helper centralizado: `artifacts/kit-ferias/src/lib/pixel.ts`
- Base code + noscript: `artifacts/kit-ferias/index.html` (noscript no `<body>`, script no `<head>`)

## Why
`BaseParams` tem index signature `[key: string]: unknown` para evitar casts nas funções públicas — todas as interfaces filhas herdam compatibilidade com TypeScript strict.
