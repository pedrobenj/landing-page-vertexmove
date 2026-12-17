import type { CartItem } from "@/types/cart.interface"

export const queryKeys = {
  events: {
    all: ["events"] as const,
    public: () => [...queryKeys.events.all, "public"] as const,
    detail: (slug: string) => [...queryKeys.events.all, "detail", slug] as const,
  },
  admin: {
    all: ["admin"] as const,
    events: (filters: { status?: string | null; cursor?: string | null }) =>
      [...queryKeys.admin.all, "events", filters] as const,
    event: (id: number) => [...queryKeys.admin.all, "event", id] as const,
    distances: (eventId: number) => [...queryKeys.admin.all, "distances", eventId] as const,
    priceTiers: (distanceId: number) => [...queryKeys.admin.all, "price-tiers", distanceId] as const,
    kits: (eventId: number) => [...queryKeys.admin.all, "kits", eventId] as const,
    documents: (eventId: number) => [...queryKeys.admin.all, "documents", eventId] as const,
    shirtSizes: () => [...queryKeys.admin.all, "shirt-sizes"] as const,
    audit: (cursor: string | null) => [...queryKeys.admin.all, "audit", cursor] as const,
    storeOrders: (filters: { status: string; cursor: string | null }) => [...queryKeys.admin.all, "store-orders", filters] as const,
    /** A busca pode ter o nome do atleta: a chave fica só em memória (TanStack Query), nunca na URL. */
    registrations: (filters: { eventId: number; status: string; distanciaId: number | null; desconto: string; busca: string; cursor: string | null }) =>
      [...queryKeys.admin.all, "registrations", filters] as const,
    registrationsOf: (eventId: number) => [...queryKeys.admin.all, "registrations", { eventId }] as const,
    payments: (filters: { situacao: string; cursor: string | null }) => [...queryKeys.admin.all, "payments", filters] as const,
    lgpdRequests: (filters: { status: string; tipo: string; cursor: string | null }) => [...queryKeys.admin.all, "lgpd", filters] as const,
  },
  registrations: {
    all: ["registrations"] as const,
    /** Chave de mutação da consulta: CPF/WhatsApp nunca entram em chaves de cache (LGPD). */
    lookup: () => [...queryKeys.registrations.all, "lookup"] as const,
    /** Status por código (página de retorno do Checkout Pro e `/inscricao/[code]`). */
    detail: (code: string) => [...queryKeys.registrations.all, "detail", code] as const,
  },
  refunds: {
    /** Estorno pedido pelo cliente, por código da inscrição ou do pedido. */
    situation: (code: string) => ["refunds", code] as const,
  },
  store: {
    all: ["store"] as const,
    cart: (items: CartItem[]) => [...queryKeys.store.all, "cart", items] as const,
    /** Status do pedido por código (polling da volta do Checkout Pro). */
    orderStatus: (code: string) => [...queryKeys.store.all, "order-status", code] as const,
  },
}
