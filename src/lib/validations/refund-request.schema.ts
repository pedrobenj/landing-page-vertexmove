import { z } from "zod"

export const REFUND_REASON_MAX = 500

/** Corpo de `POST .../solicitacao-estorno`. */
export const refundRequestSchema = z.object({
  motivo: z
    .string()
    .trim()
    .min(5, "Conte o motivo em pelo menos 5 caracteres")
    .max(REFUND_REASON_MAX, `No máximo ${REFUND_REASON_MAX} caracteres`),
})

export type RefundRequestFormData = z.infer<typeof refundRequestSchema>
