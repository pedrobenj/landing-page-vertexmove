"use client"

import { Loader2 } from "lucide-react"
import { useLinkStatus } from "next/link"

/** Feedback enquanto a página de edição (que bloqueia para dar 404 real) carrega. */
export function ProductLinkPendingIndicator() {
  const { pending } = useLinkStatus()
  if (!pending) return null
  return <Loader2 aria-hidden="true" className="size-4 animate-spin text-brand-navy" />
}
