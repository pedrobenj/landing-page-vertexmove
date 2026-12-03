import type { NavItem } from "@/types/nav-item.interface"

/** Menu principal (header e rodapé) — CLAUDE.md §2. */
export const SITE_NAV_ITEMS: readonly NavItem[] = [
  { label: "Início", href: "/" },
  { label: "Provas", href: "/#corridas" },
  { label: "Conexões", href: "/conexoes" },
  { label: "Loja", href: "/loja" },
  { label: "Provas parceiras", href: "/corridas-parceiras" },
  { label: "O Vertex", href: "/sobre" },
  { label: "Parceiros", href: "/parceiros" },
  { label: "Fale com a gente", href: "/contato" },
]

export const CONSULTATION_NAV_ITEM: NavItem = { label: "Consultar inscrição", href: "/consulta" }

/**
 * Link discreto, sempre por último. Aponta para o painel (e não para o login): sem sessão o `proxy.ts`
 * manda ao login; com sessão, o admin cai direto no painel.
 */
export const ADMIN_NAV_ITEM: NavItem = { label: "Área administrativa", href: "/admin" }

/** Menu do painel do admin (CLAUDE.md §5). */
export const ADMIN_PANEL_NAV_ITEMS: readonly NavItem[] = [
  { label: "Eventos", href: "/admin/eventos" },
  { label: "Tamanhos de camisa", href: "/admin/tamanhos-camisa" },
  { label: "Corridas parceiras", href: "/admin/corridas-parceiras" },
  { label: "Pagamentos", href: "/admin/pagamentos" },
  { label: "Auditoria", href: "/admin/auditoria" },
  { label: "LGPD", href: "/admin/lgpd" },
  { label: "Loja", href: "/admin/loja/produtos" },
  { label: "Pedidos", href: "/admin/loja/pedidos" },
  { label: "Admins", href: "/admin/admins" },
  { label: "Minha conta", href: "/admin/conta" },
]
