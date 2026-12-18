import "server-only"

import { API_ERROR_CODE } from "@/enums/api-error-code.enum"
import { EVENT_STATUS } from "@/enums/event-status.enum"
import { REGISTRATION_STATUS } from "@/enums/registration-status.enum"
import { normalizeCourtesyCode } from "@/lib/utils/courtesy-code"
import type { Courtesy } from "@/types/api/courtesy.interface"

import { getMockDb, nextId, recordAudit } from "../mock-db"
import { invalidId, notFound, paramId, withAdmin } from "../mock-guards"
import { apiError, created, json, type MockRoute } from "../mock-http"
import { isActiveRegistrationStatus } from "../mock-mappers"
import { courtesySchema, validate, validatePatch } from "../mock-schemas"
import type { MockCourtesy } from "../mock-types"

/** Com os usos contados como no backend: ativas = confirmadas + pendentes dentro da reserva. */
export function withUsage(courtesy: MockCourtesy): Courtesy {
  const uses = getMockDb().registrations.filter((item) => item.cortesiaId === courtesy.id)
  return {
    ...courtesy,
    usadas: uses.filter((item) => isActiveRegistrationStatus(item.status)).length,
    confirmadas: uses.filter((item) => item.status === REGISTRATION_STATUS.CONFIRMED).length,
  }
}

/** Mesma regra de `cortesiaDisponivel` do backend. */
export function courtesyAvailability(courtesy: MockCourtesy): "disponivel" | "invalida" | "esgotada" {
  if (!courtesy.ativo || (courtesy.validoAte !== null && Date.parse(courtesy.validoAte) <= Date.now())) return "invalida"
  return withUsage(courtesy).usadas >= courtesy.quantidade ? "esgotada" : "disponivel"
}

export function courtesyError(situation: "invalida" | "esgotada"): Response {
  return situation === "invalida"
    ? apiError(422, API_ERROR_CODE.COURTESY_INVALID, "Código de cortesia inválido ou vencido para esta prova.")
    : apiError(409, API_ERROR_CODE.COURTESY_SOLD_OUT, "As cortesias deste código já foram todas usadas.")
}

function hasEvent(eventId: number): boolean {
  return getMockDb().events.some((event) => event.id === eventId && !event.deletedAt)
}

export const courtesyRoutes: MockRoute[] = [
  {
    method: "POST",
    path: "/eventos/:slug/cortesias/validar",
    handler: ({ params, body }) => {
      const raw = typeof body === "object" && body !== null && "codigo" in body ? (body as { codigo: unknown }).codigo : null
      if (typeof raw !== "string") return apiError(422, API_ERROR_CODE.INVALID_DATA, "codigo: obrigatório.")
      const codigo = normalizeCourtesyCode(raw)
      const db = getMockDb()
      const event = db.events.find((item) => item.slug === params.slug && item.status === EVENT_STATUS.PUBLISHED && !item.deletedAt)
      const courtesy = event && db.courtesies.find((item) => item.eventoId === event.id && item.codigo === codigo)
      if (!courtesy) return courtesyError("invalida")
      const situation = courtesyAvailability(courtesy)
      if (situation !== "disponivel") return courtesyError(situation)
      return json(200, { codigo, descontoPercentual: courtesy.descontoPercentual })
    },
  },
  {
    method: "GET",
    path: "/admin/eventos/:eventoId/cortesias",
    handler: withAdmin((ctx) => {
      const eventId = paramId(ctx, "eventoId")
      if (eventId === null) return invalidId("eventoId")
      const items = getMockDb()
        .courtesies.filter((item) => item.eventoId === eventId)
        .sort((a, b) => Number(b.ativo) - Number(a.ativo) || b.id - a.id)
      return json(200, items.map(withUsage))
    }),
  },
  {
    method: "POST",
    path: "/admin/eventos/:eventoId/cortesias",
    handler: withAdmin((ctx, admin) => {
      const eventId = paramId(ctx, "eventoId")
      if (eventId === null) return invalidId("eventoId")
      if (!hasEvent(eventId)) return notFound("Evento")
      const input = validate(courtesySchema, ctx.body)
      if (input instanceof Response) return input
      const db = getMockDb()
      if (db.courtesies.some((item) => item.eventoId === eventId && item.codigo === input.codigo)) {
        return apiError(409, API_ERROR_CODE.COURTESY_DUPLICATE, "Já existe um código de cortesia igual nesta prova.")
      }
      const courtesy: MockCourtesy = { ...input, id: nextId(db.courtesies), eventoId: eventId, criadaEm: new Date().toISOString() }
      db.courtesies.push(courtesy)
      recordAudit(admin, { acao: "criar", entidade: "cortesia", entidadeId: courtesy.id })
      return created(withUsage(courtesy), `/admin/cortesias/${courtesy.id}`)
    }),
  },
  {
    method: "PATCH",
    path: "/admin/cortesias/:id",
    handler: withAdmin((ctx, admin) => {
      const id = paramId(ctx)
      if (id === null) return invalidId("id")
      const db = getMockDb()
      const courtesy = db.courtesies.find((item) => item.id === id)
      if (!courtesy) return notFound("Cortesia")
      const changes = validatePatch(courtesySchema, ctx.body)
      if (changes instanceof Response) return changes
      const usage = withUsage(courtesy)
      const changesCondition =
        (changes.codigo !== undefined && changes.codigo !== courtesy.codigo) ||
        (changes.descontoPercentual !== undefined && changes.descontoPercentual !== courtesy.descontoPercentual)
      if (changesCondition && usage.usadas + usage.confirmadas > 0) {
        return apiError(409, API_ERROR_CODE.STATE_CONFLICT, "Código já usado: o código e o percentual não mudam.")
      }
      if (
        typeof changes.codigo === "string" &&
        db.courtesies.some((item) => item.id !== id && item.eventoId === courtesy.eventoId && item.codigo === changes.codigo)
      ) {
        return apiError(409, API_ERROR_CODE.COURTESY_DUPLICATE, "Já existe um código de cortesia igual nesta prova.")
      }
      Object.assign(courtesy, changes)
      recordAudit(admin, { acao: "atualizar", entidade: "cortesia", entidadeId: courtesy.id })
      return json(200, withUsage(courtesy))
    }),
  },
]
