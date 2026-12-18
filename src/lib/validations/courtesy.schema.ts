import { z } from "zod"

import { COURTESY_CODE_PATTERN, normalizeCourtesyCode } from "@/lib/utils/courtesy-code"
import { isFortalezaLocalInput, toFortalezaIso } from "@/lib/utils/fortaleza-datetime"

import { intField } from "./form-fields"

/** Código de cortesia da prova. Chaves de `POST /admin/eventos/:id/cortesias`. */
export const courtesyFormSchema = z.object({
  codigo: z
    .string()
    .transform(normalizeCourtesyCode)
    .pipe(z.string().regex(COURTESY_CODE_PATTERN, "Use de 3 a 30 letras, números ou hífen (ex.: BRABUS-VIP)")),
  apoiador: z.string().trim().min(1, "Informe o apoiador ou patrocinador").max(120, "No máximo 120 caracteres"),
  quantidade: intField("Informe quantas inscrições o código libera (1 a 10.000)", { min: 1, max: 10_000 }),
  descontoPercentual: intField("Informe um percentual de 1 a 100", { min: 1, max: 100 }),
  /** `datetime-local` (hora de Fortaleza); vazio = vale até o fim das inscrições. */
  validoAte: z
    .string()
    .trim()
    .refine((value) => value === "" || isFortalezaLocalInput(value), "Informe uma data e hora válidas")
    .transform((value) => (value === "" ? null : toFortalezaIso(value))),
  ativo: z.boolean(),
})

export type CourtesyFormInput = z.input<typeof courtesyFormSchema>
export type CourtesyFormData = z.output<typeof courtesyFormSchema>
