/**
 * Meta Pixel helper — centraliza todos os disparos de fbq().
 *
 * Padrão adotado:
 *  - Eventos PADRÃO Meta (ViewContent, InitiateCheckout…) → fbq('track', …)
 *  - Eventos CUSTOMIZADOS (PricingView, CtaClick…)        → fbq('trackCustom', …)
 *  - Todos os eventos carregam um `eventID` único (UUID) para
 *    deduplicação com a API de Conversões server-side.
 *  - Falhas silenciosas: nunca lança exceção, log de desenvolvimento.
 */

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    _fbq?: unknown;
  }
}

// ─── Tipos ────────────────────────────────────────────────────────────────────

type Currency = 'BRL';

/**
 * Parâmetros comuns — o índice de string garante compatibilidade
 * com Record<string, unknown> sem casts inseguros nas funções públicas.
 */
interface BaseParams {
  [key: string]: unknown;
  eventID?: string;
}

/** Eventos padrão Meta (otimização de campanha) */
export interface ViewContentParams extends BaseParams {
  content_name: string;
  content_category?: string;
  content_ids?: string[];
  value?: number;
  currency?: Currency;
}

export interface InitiateCheckoutParams extends BaseParams {
  content_name: string;
  value: number;
  currency: Currency;
  num_items?: number;
  /** identifica qual oferta: 'kit_completo' | 'kit_essencial' | 'upsell_completo' */
  content_ids?: string[];
}

/** Eventos customizados (audiências + análise de funil) */
export interface UpsellParams extends BaseParams {
  action: 'view' | 'accept' | 'decline';
  value_shown?: number;
}

// ─── Gerador de eventID ───────────────────────────────────────────────────────

function genEventID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback para browsers antigos
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

// ─── Dispatch central ─────────────────────────────────────────────────────────

type TrackType = 'track' | 'trackCustom';

function dispatch(
  type: TrackType,
  event: string,
  params: BaseParams = {},
): void {
  const eventID = (params.eventID as string | undefined) ?? genEventID();
  const payload = { ...params, eventID };

  try {
    // Meta Pixel
    if (typeof window.fbq === 'function') {
      window.fbq(type, event, payload, { eventID });
    }

    // GTM dataLayer (caso seja usado em paralelo)
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: `meta_${event.toLowerCase()}`,
        meta_event_type: type,
        meta_event_name: event,
        meta_event_params: payload,
      });
    }
  } catch (err) {
    if (import.meta.env.DEV) {
      console.warn('[pixel] falha ao disparar evento', event, err);
    }
  }
}

// ─── API pública ──────────────────────────────────────────────────────────────

/** Dispara PageView — chamar uma vez ao montar a página. */
export function pixelPageView(): void {
  dispatch('track', 'PageView');
}

/** Produto visualizado — dispara ao montar a sales page. */
export function pixelViewContent(params: ViewContentParams): void {
  dispatch('track', 'ViewContent', params);
}

/**
 * Início de checkout — dispara ao clicar em qualquer botão que
 * redireciona para o Kiwify ou ao clicar em "Kit Essencial"
 * (que abre o upsell, mas sinaliza intenção de compra).
 */
export function pixelInitiateCheckout(params: InitiateCheckoutParams): void {
  dispatch('track', 'InitiateCheckout', params);
}

// ─── Eventos customizados ─────────────────────────────────────────────────────

/** Seção de preço entrou no viewport (intenção de compra passiva). */
export function pixelPricingView(): void {
  dispatch('trackCustom', 'PricingView', { content_name: 'kit_infantil_ferias_pricing' });
}

/** Usuário clicou em qualquer CTA que leva ao preço (scroll). */
export function pixelCtaClick(label: string): void {
  dispatch('trackCustom', 'CtaClick', { cta_label: label });
}

/** Eventos de upsell. */
export function pixelUpsell(params: UpsellParams): void {
  dispatch('trackCustom', 'UpsellInteraction', params);
}
