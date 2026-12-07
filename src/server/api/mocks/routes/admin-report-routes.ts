import "server-only"

import { EVENT_STATUS } from "@/enums/event-status.enum"
import { ORDER_STATUS } from "@/enums/order-status.enum"
import { REGISTRATION_STATUS } from "@/enums/registration-status.enum"
import type { ApiRegistrationNumbers, ApiRegistrationReport, ApiStoreReport } from "@/types/api/admin-report.interface"

import { getMockDb } from "../mock-db"
import { withAdmin } from "../mock-guards"
import { json, type MockRoute } from "../mock-http"
import { isActiveRegistrationStatus } from "../mock-mappers"
import { getMockStore } from "../store/mock-store-state"

// Contrato do backend: `relatorio-inscricoes.presenter.ts` e `relatorio-loja.presenter.ts`.

/** Teto do backend (`LIMITE_EVENTOS_RELATORIO`). */
const MAX_EVENTS = 50
const PAID_ORDER = new Set<string>([ORDER_STATUS.PAID, ORDER_STATUS.READY_FOR_PICKUP, ORDER_STATUS.PICKED_UP])
const ZERO: ApiRegistrationNumbers = {
  inscricoes: 0,
  confirmadas: 0,
  pendentes: 0,
  arrecadadoCentavos: 0,
  capacidadeTotal: 0,
  vagasRestantes: 0,
}

function sum(a: ApiRegistrationNumbers, b: ApiRegistrationNumbers): ApiRegistrationNumbers {
  return {
    inscricoes: a.inscricoes + b.inscricoes,
    confirmadas: a.confirmadas + b.confirmadas,
    pendentes: a.pendentes + b.pendentes,
    arrecadadoCentavos: a.arrecadadoCentavos + b.arrecadadoCentavos,
    capacidadeTotal: a.capacidadeTotal + b.capacidadeTotal,
    vagasRestantes: a.vagasRestantes + b.vagasRestantes,
  }
}

/** Mesma regra do backend; no mock a ocupação inclui as vagas do seed (como `isSoldOut`). */
function registrationReport(now: Date): ApiRegistrationReport {
  const db = getMockDb()
  const eventos = db.events
    .filter((event) => event.status === EVENT_STATUS.PUBLISHED && event.deletedAt === null)
    .sort((a, b) => a.dataEvento.localeCompare(b.dataEvento) || a.id - b.id)
    .slice(0, MAX_EVENTS)
    .map((event) => {
      const registrations = db.registrations.filter((registration) => registration.eventoId === event.id)
      const confirmed = registrations.filter((registration) => registration.status === REGISTRATION_STATUS.CONFIRMED)
      const pending = registrations.filter((registration) => registration.status === REGISTRATION_STATUS.PENDING)
      let capacidadeTotal = 0
      let vagasRestantes = 0
      for (const distance of db.distances.filter((item) => item.eventoId === event.id && item.ativo)) {
        const taken =
          distance.vagasOcupadasSeed +
          registrations.filter((registration) => registration.distanciaId === distance.id && isActiveRegistrationStatus(registration.status)).length
        capacidadeTotal += distance.capacidadeTotal
        vagasRestantes += Math.max(0, distance.capacidadeTotal - taken)
      }
      return {
        eventoId: event.id,
        slug: event.slug,
        nome: event.nome,
        dataEvento: event.dataEvento,
        inscricoes: confirmed.length + pending.length,
        confirmadas: confirmed.length,
        pendentes: pending.length,
        arrecadadoCentavos: confirmed.reduce((total, registration) => total + registration.valorTotalCentavos, 0),
        capacidadeTotal,
        vagasRestantes,
      }
    })
  return { calculadoEm: now.toISOString(), totais: eventos.reduce(sum, ZERO), eventos }
}

function storeReport(now: Date): ApiStoreReport {
  const orders = getMockStore().listOrders()
  const paid = orders.filter((order) => PAID_ORDER.has(order.status))
  const pickedUp = paid.filter((order) => order.status === ORDER_STATUS.PICKED_UP).length
  return {
    calculadoEm: now.toISOString(),
    pagos: paid.length,
    aguardandoRetirada: paid.length - pickedUp,
    retirados: pickedUp,
    pendentes: orders.filter((order) => order.status === ORDER_STATUS.PENDING && Date.parse(order.expiraEm) > now.getTime()).length,
    arrecadadoCentavos: paid.reduce((total, order) => total + order.valorTotalCentavos, 0),
  }
}

export const adminReportRoutes: MockRoute[] = [
  {
    method: "GET",
    path: "/admin/relatorios/inscricoes",
    handler: withAdmin(() => json(200, registrationReport(new Date()))),
  },
  {
    method: "GET",
    path: "/admin/loja/relatorio",
    handler: withAdmin(() => json(200, storeReport(new Date()))),
  },
]
