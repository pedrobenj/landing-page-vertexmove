import type { DISCOUNT_TYPE } from "@/enums/discount-type.enum"
import type { REGISTRATION_STATUS } from "@/enums/registration-status.enum"

/** Corpo de `POST /inscricoes`. Exige pelo menos um de `cpf`/`whatsapp`. */
export interface CreateRegistrationInput {
  eventoSlug: string
  distanciaId: number
  kitId?: number
  tamanhoCamisaId?: number
  nomeCompleto: string
  dataNascimento: string // YYYY-MM-DD
  cpf?: string // só dígitos
  whatsapp?: string // E.164
  email?: string
  documentosAceitos: number[]
  /** Autodeclaração de pessoa com deficiência (50% sobre lote + kit). Idoso (60+) o backend detecta pela idade. */
  pcd?: boolean
  /** O atleta viu que as vagas com desconto acabaram: sem isso a API recusa (`VAGAS_DESCONTO_ESGOTADAS`). */
  aceitaValorIntegral?: boolean
  /** Laudo ou carteira PcD em base64, obrigatório com o desconto PCD. Só a server action preenche. */
  laudoPcd?: string
}

/** Resposta 201 de `POST /inscricoes` (sem PII). */
export interface CreatedRegistration {
  codigo: string // VX-2026-00000042
  status: REGISTRATION_STATUS
  valorBaseCentavos: number
  valorDescontoCentavos: number
  valorTotalCentavos: number
  /** Desconto aplicado (50% sobre lote + kit): `idoso`, `pcd`, `acompanhante_pcd` ou `null`. Ausente em respostas antigas. */
  descontoTipo?: DISCOUNT_TYPE | null
  kitId?: number | null
  tamanhoCamisaId?: number | null
  expiraEm: string // ISO — prazo da reserva da vaga
  eventoSlug: string
  distanciaId: number
  /** Credencial da inscrição. SÓ no servidor: a action guarda em cookie HttpOnly e remove antes de responder ao client. */
  accessToken?: string
}

/** Corpo de `POST /inscricoes/consulta`: exatamente um dos campos. */
export type RegistrationLookupInput = { cpf: string } | { whatsapp: string }

export interface RegistrationLookupItem {
  /** Referência opaca (não é o código, vale 60 min) para pedir o comprovante ou pagar pela consulta. */
  referencia?: string
  nomeMascarado: string
  evento: string
  distancia: string
  status: REGISTRATION_STATUS
  inscritoEm: string // ISO-8601
}
