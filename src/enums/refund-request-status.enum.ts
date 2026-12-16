/** `solicitacao_estorno_status` (migration 0029): pendente → aprovada | recusada. */
export enum REFUND_REQUEST_STATUS {
  PENDING = "pendente",
  APPROVED = "aprovada",
  REFUSED = "recusada",
}
