/** `error.codigo` da API VertexMove (§6 do CLAUDE.md) e códigos gerados pelo próprio BFF. */
export enum API_ERROR_CODE {
  NOT_AUTHENTICATED = "NAO_AUTENTICADO",
  MFA_REQUIRED = "MFA_NECESSARIO",
  ACCESS_DENIED = "ACESSO_NEGADO",
  DUPLICATE_REGISTRATION = "INSCRICAO_DUPLICADA",
  CONFLICTING_IDENTITIES = "IDENTIDADES_CONFLITANTES",
  DOCUMENT_ACCEPTANCE_REQUIRED = "DOCUMENTO_ACEITE_OBRIGATORIO",
  INVALID_DATA = "DADO_INVALIDO",
  NOT_FOUND = "RECURSO_NAO_ENCONTRADO",
  // Código do backend (`uq_evento_slug` → `postgres-error.mapper.ts`).
  DUPLICATE_SLUG = "EVENTO_SLUG_EM_USO",
  // 409 genérico do backend: transição de status inválida ou nome/código repetido (constraint única).
  STATE_CONFLICT = "CONFLITO_DE_ESTADO",
  /** Retirada de kit com desconto (idoso/PCD) sem informar a conferência do documento. */
  DISCOUNT_NOT_CHECKED = "DESCONTO_NAO_CONFERIDO",
  /** Acompanhante de PCD: código/nascimento não conferem com uma inscrição PCD ativa do evento. */
  PCD_COMPANION_INVALID = "ACOMPANHANTE_PCD_INVALIDO",
  /** A inscrição PCD informada já tem acompanhante. */
  PCD_COMPANION_TAKEN = "ACOMPANHANTE_PCD_JA_VINCULADO",
  /** Prova com kit: a inscrição precisa escolher um. */
  KIT_REQUIRED = "KIT_OBRIGATORIO",
  /** Desconto PCD sem o laudo ou a carteira PcD. */
  PCD_REPORT_REQUIRED = "LAUDO_PCD_OBRIGATORIO",
  /** Laudo que não é PDF/JPG/PNG ou passa de 2,5 MB. */
  PCD_REPORT_INVALID = "LAUDO_PCD_INVALIDO",
  /** Acabaram as vagas com desconto (PCD ou idoso) e o atleta ainda não aceitou o valor integral. */
  DISCOUNT_SOLD_OUT = "VAGAS_DESCONTO_ESGOTADAS",
  /** Código de cortesia inexistente, inativo ou vencido para a prova (sem distinguir). */
  COURTESY_INVALID = "CORTESIA_INVALIDA",
  /** Todos os usos do código de cortesia já foram tomados. */
  COURTESY_SOLD_OUT = "CORTESIA_ESGOTADA",
  /** Admin: já existe um código igual na prova. */
  COURTESY_DUPLICATE = "CORTESIA_DUPLICADA",
  SOLD_OUT = "VAGA_ESGOTADA",
  EVENT_UNAVAILABLE = "EVENTO_NAO_DISPONIVEL",
  TIER_UNAVAILABLE = "LOTE_INDISPONIVEL",
  DOCUMENT_VERSION_INVALID = "DOCUMENTO_VERSAO_INVALIDA",
  DOCUMENT_HAS_ACCEPTANCE = "DOCUMENTO_COM_ACEITE",
  CAPACITY_BELOW_OCCUPANCY = "CAPACIDADE_INSUFICIENTE",
  RATE_LIMITED = "LIMITE_EXCEDIDO",
  SYSTEM_BUSY = "SISTEMA_OCUPADO",
  SERVICE_UNAVAILABLE = "SERVICO_INDISPONIVEL",
  // Loja (backend `error-codes.ts`, fase 10). Rótulo de tamanho repetido vem como `CONFLITO_DE_ESTADO`.
  PRODUCT_DUPLICATE_SLUG = "PRODUTO_SLUG_EM_USO",
  VARIANT_NOT_OWNED = "VARIANTE_DE_OUTRO_PRODUTO",
  STOCK_CHANGED = "ESTOQUE_ALTERADO",
  CART_CHANGED = "CARRINHO_ALTERADO",
  EMPTY_CART = "CARRINHO_VAZIO",
  ORDER_EXPIRED = "PEDIDO_EXPIRADO",
  // Pagamento (Checkout Pro): proposto ao backend (§16); usado pelo mock.
  PAYMENT_UNAVAILABLE = "PAGAMENTO_INDISPONIVEL",
  // Códigos reais do backend no checkout.
  RESERVATION_EXPIRED = "RESERVA_EXPIRADA",
  GATEWAY_UNAVAILABLE = "GATEWAY_INDISPONIVEL",
  PAYMENT_NOT_FOUND = "PAGAMENTO_NAO_ENCONTRADO",
  // Gestão de admins (backend `error-codes.ts`, fase 8).
  ADMIN_EMAIL_IN_USE = "ADMIN_EMAIL_EM_USO",
  LAST_ACTIVE_ADMIN = "ULTIMO_ADMIN_ATIVO",
  OWN_ADMIN_OPERATION = "OPERACAO_NO_PROPRIO_ADMIN",
  WRONG_CURRENT_PASSWORD = "SENHA_ATUAL_INCORRETA",
  PASSWORD_CHANGE_REQUIRED = "TROCA_DE_SENHA_OBRIGATORIA",
  // LGPD (fase 8)
  LEGAL_RETENTION = "RETENCAO_LEGAL_ATIVA",
  // Gerados pelo BFF (não vêm da API).
  TIMEOUT = "TIMEOUT",
  UNAVAILABLE = "INDISPONIVEL",
  STORE_UNAVAILABLE = "LOJA_INDISPONIVEL",
  INVALID_CHECKOUT_URL = "LINK_PAGAMENTO_INVALIDO",
  ACCESS_LINK_INVALID = "LINK_ACESSO_INVALIDO",
  UNKNOWN = "DESCONHECIDO",
}
