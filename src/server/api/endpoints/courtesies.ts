import "server-only"

import type { Courtesy, CourtesyInput } from "@/types/api/courtesy.interface"

import { adminFetch } from "../admin-fetch"

// Códigos de cortesia da prova (Bearer, `AdminAuthGuard`). Sem cache: os usos mudam a cada inscrição.

/** `GET /admin/eventos/:eventoId/cortesias` (array simples; ativos primeiro, mais recentes antes). */
export async function listCourtesies(eventId: number): Promise<Courtesy[]> {
  return adminFetch(`/admin/eventos/${eventId}/cortesias`)
}

/** `POST /admin/eventos/:eventoId/cortesias` (201). Código repetido na prova → `409 CORTESIA_DUPLICADA`. */
export async function createCourtesy(eventId: number, input: CourtesyInput): Promise<Courtesy> {
  return adminFetch(`/admin/eventos/${eventId}/cortesias`, { method: "POST", body: input })
}

/** `PATCH /admin/cortesias/:id`. Com uso, código e percentual não mudam (`409 CONFLITO_DE_ESTADO`). */
export async function updateCourtesy(id: number, input: Partial<CourtesyInput>): Promise<Courtesy> {
  return adminFetch(`/admin/cortesias/${id}`, { method: "PATCH", body: input })
}
