import type { CourtesyFormInput } from "@/lib/validations/courtesy.schema"
import type { Courtesy } from "@/types/api/courtesy.interface"

import { toFortalezaLocalInput } from "./fortaleza-datetime"

/** Novo código: 100% (inscrição gratuita), ativo e sem validade. */
export const EMPTY_COURTESY_FORM: CourtesyFormInput = {
  codigo: "",
  apoiador: "",
  quantidade: "",
  descontoPercentual: "100",
  validoAte: "",
  ativo: true,
}

export function toCourtesyFormValues(courtesy: Courtesy): CourtesyFormInput {
  return {
    codigo: courtesy.codigo,
    apoiador: courtesy.apoiador,
    quantidade: String(courtesy.quantidade),
    descontoPercentual: String(courtesy.descontoPercentual),
    validoAte: courtesy.validoAte ? toFortalezaLocalInput(courtesy.validoAte) : "",
    ativo: courtesy.ativo,
  }
}
