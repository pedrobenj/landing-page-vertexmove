import type { Courtesy } from "@/types/api/courtesy.interface"
import type { PcdReportType } from "@/lib/utils/pcd-report"
import type { DISCOUNT_CHECK } from "@/enums/discount-check.enum"
import type { DISCOUNT_TYPE } from "@/enums/discount-type.enum"
import "server-only"

import type { ADMIN_ROLE } from "@/enums/admin-role.enum"
import type { EVENT_STATUS } from "@/enums/event-status.enum"
import type { PAYMENT_STATUS } from "@/enums/payment-status.enum"
import type { REFUND_REQUEST_STATUS } from "@/enums/refund-request-status.enum"
import type { REGISTRATION_STATUS } from "@/enums/registration-status.enum"
import type { AdminEventInput } from "@/types/api/admin-event.interface"
import type { ApiKitPickup } from "@/types/api/api-event-detail.interface"
import type { AuditEntry } from "@/types/api/audit-entry.interface"
import type { Distance } from "@/types/api/distance.interface"
import type { EventDocument } from "@/types/api/document.interface"
import type { Kit } from "@/types/api/kit.interface"
import type { AdminLgpdRequest } from "@/types/api/lgpd-request.interface"
import type { AdminPartnerRace } from "@/types/api/partner-race.interface"
import type { PriceTier } from "@/types/api/price-tier.interface"
import type { MockAccessEmail } from "@/types/api/registration-access.interface"
import type { ShirtSize } from "@/types/api/shirt-size.interface"

type KitPickupField = "retiradaKitLocal" | "retiradaKitEndereco" | "retiradaKitInicio" | "retiradaKitFim" | "retiradaKitInstrucoes"

export interface MockEvent extends Omit<AdminEventInput, KitPickupField> {
  id: number
  status: EVENT_STATUS
  deletedAt: string | null
  /** Colunas `retirada_kit_*` do evento, já no formato do presenter (`retiradaDoEvento`). */
  retiradaKit: ApiKitPickup | null
}

export interface MockDistance extends Distance {
  /** Vagas já ocupadas no seed (simula inscrições anteriores, para testar "Esgotado"). */
  vagasOcupadasSeed: number
  /** Vagas com desconto já usadas no seed (para testar o valor integral). */
  descontosUsadosSeed?: { pcd: number; idoso: number }
}

export interface MockAdmin {
  id: number
  nome: string
  email: string
  senha: string
  papel: ADMIN_ROLE
  mfaAtivo: boolean
  /** Desativado não entra nem usa tokens já emitidos (gestão de admins, fase 8). */
  ativo: boolean
  ultimoAcessoEm: string | null
  criadoEm: string
  /** `senha_temporaria` (migration 0022): criado ou redefinido pela gestão; só /admin/me e /me/senha. */
  senhaTemporaria?: boolean
}

export interface MockRegistration {
  id: number
  codigo: string
  /** Referência opaca devolvida na consulta (pedido de comprovante). */
  referencia: string
  /** Credencial da inscrição (`Authorization: Bearer`), como no backend. */
  accessToken: string
  eventoId: number
  distanciaId: number
  kitId: number | null
  tamanhoCamisaId: number | null
  nomeCompleto: string
  dataNascimento: string
  cpf: string | null
  whatsapp: string | null
  email: string | null
  documentosAceitos: number[]
  status: REGISTRATION_STATUS
  valorBaseCentavos: number
  valorDescontoCentavos: number
  valorTotalCentavos: number
  /** Desconto de 50% sobre lote + kit (idoso 60+, PCD declarado ou acompanhante de PCD). */
  descontoTipo?: DISCOUNT_TYPE | null
  /** Acompanhante de PCD: id da inscrição PCD acompanhada. */
  acompanhaInscricaoId?: number | null
  /** Código de cortesia usado (`cortesia_id`). */
  cortesiaId?: number | null
  /** Laudo PCD anexado (base64 só em memória). */
  laudo?: { tipo: PcdReportType; base64: string } | null
  /** Conferência do desconto na retirada do kit. */
  descontoConferencia?: DISCOUNT_CHECK | null
  inscritoEm: string
  /** Último pagamento simulado no checkout falso (`null` = ainda não foi ao checkout). */
  pagamentoStatus?: PAYMENT_STATUS | null
  /** Quando o "webhook" simulado aprova o pagamento (ms); imita o atraso do Mercado Pago. */
  aprovacaoEm?: number | null
  /** Retirada do kit marcada no admin (`kit_retirado_em`, `kit_retirado_por`). */
  kitRetiradoEm?: string | null
  kitRetiradoPor?: number | null
  confirmadaEm?: string | null
  encerradaEm?: string | null
  motivoEncerramento?: string | null
  /** `inscricao_status_historico` (detalhe do admin). Sem ela, o detalhe mostra só a criação. */
  historico?: MockStatusChange[]
}

export interface MockStatusChange {
  statusAnterior: REGISTRATION_STATUS | null
  statusNovo: REGISTRATION_STATUS
  origem: "sistema" | "admin" | "gateway" | "atleta"
  motivo: string | null
  em: string
}

/** Linha de `pagamento` do backend, com o que o admin vê na fila de pendências. */
export interface MockPayment {
  id: number
  inscricaoId: number | null
  pedidoLojaCodigo: string | null
  status: PAYMENT_STATUS
  valorCentavos: number
  /** Valor informado pelo Mercado Pago. */
  valorGatewayCentavos: number | null
  gatewayPaymentId: string | null
  gatewayStatus: string | null
  metodo: string | null
  criadoEm: string
  atualizadoEm: string
  pagoEm: string | null
  estornoSolicitadoEm: string | null
  estornoMotivo: string | null
}

/** Linha de `solicitacao_estorno` (uma por pagamento). */
export interface MockRefundRequest {
  pagamentoId: number
  status: REFUND_REQUEST_STATUS
  motivo: string
  resposta: string | null
  criadaEm: string
}

export interface MockDb {
  events: MockEvent[]
  distances: MockDistance[]
  priceTiers: PriceTier[]
  kits: Kit[]
  shirtSizes: ShirtSize[]
  documents: EventDocument[]
  admins: MockAdmin[]
  registrations: MockRegistration[]
  payments: MockPayment[]
  /** `solicitacao_estorno`: pedidos de estorno dos clientes. */
  refundRequests: MockRefundRequest[]
  audit: AuditEntry[]
  partnerRaces: AdminPartnerRace[]
  /** `cortesia`: códigos de cortesia por prova (os usos são contados nas inscrições). */
  courtesies: MockCourtesy[]
  /** `solicitacao_titular` (LGPD). */
  lgpdRequests: MockLgpdRequest[]
  /** Falhas de login seguidas por e-mail (lockout simplificado). */
  loginFailures: Record<string, number>
  /** `acesso_inscricao_link` (fase 6): tokens de uso único do link mágico. */
  accessLinks: MockAccessLink[]
  /** Caixa de saída simulada (e-mails com o link), mais recente primeiro; lida por `GET /dev/emails`. */
  outbox: MockAccessEmail[]
}

/** Linha de `cortesia`; `usadas` e `confirmadas` são calculadas das inscrições. */
export type MockCourtesy = Omit<Courtesy, "usadas" | "confirmadas">

/** Link mágico de acesso à inscrição. No backend só o hash do token é gravado. */
export interface MockAccessLink {
  token: string
  codigo: string
  /** Prazo em ms (30 min depois do pedido). */
  expiraEm: number
  usadoEm: number | null
}

/** Linha de `solicitacao_titular`: o detalhe do admin + o CPF (no backend, hash e cifra; nunca exposto). */
export interface MockLgpdRequest extends Omit<AdminLgpdRequest, "cpfMascarado" | "vencida" | "nomeMascarado"> {
  cpf: string
}
