import { API_ERROR_CODE } from "@/enums/api-error-code.enum"

const DEFAULT_MESSAGE = "Algo deu errado. Tente novamente."

/** Mensagens amigáveis por `error.codigo` (tabela de §6 do CLAUDE.md + códigos do BFF). */
const MESSAGES: Partial<Record<string, string>> = {
  [API_ERROR_CODE.NOT_AUTHENTICATED]: "E-mail ou senha inválidos.",
  [API_ERROR_CODE.MFA_REQUIRED]: "Esta conta exige verificação em duas etapas, ainda indisponível.",
  [API_ERROR_CODE.ACCESS_DENIED]: "Você não tem permissão para realizar esta ação.",
  [API_ERROR_CODE.NOT_FOUND]: "Não encontramos o que você procurava.",
  [API_ERROR_CODE.DUPLICATE_REGISTRATION]: "Já existe uma inscrição para este atleta nesta distância.",
  [API_ERROR_CODE.CONFLICTING_IDENTITIES]:
    "Os dados informados pertencem a cadastros diferentes. Confira o CPF e o WhatsApp.",
  [API_ERROR_CODE.DOCUMENT_ACCEPTANCE_REQUIRED]: "Aceite o regulamento e o termo de responsabilidade para continuar.",
  [API_ERROR_CODE.INVALID_DATA]: "Confira os dados informados e tente novamente.",
  [API_ERROR_CODE.DUPLICATE_SLUG]: "Já existe um evento com este endereço (slug).",
  [API_ERROR_CODE.DISCOUNT_NOT_CHECKED]:
    "Inscrição com desconto (idoso, PCD ou acompanhante): marque se o documento foi conferido ou se a diferença foi paga.",
  [API_ERROR_CODE.PCD_COMPANION_INVALID]:
    "Não encontramos uma inscrição PCD ativa nesta corrida com esse código e essa data de nascimento. Confira os dados da pessoa acompanhada.",
  [API_ERROR_CODE.PCD_COMPANION_TAKEN]: "Essa inscrição PCD já tem um acompanhante inscrito.",
  [API_ERROR_CODE.STATE_CONFLICT]:
    "Não foi possível salvar: a ação não é permitida no status atual ou já existe um item com esse nome ou código. Recarregue a página e confira.",
  [API_ERROR_CODE.KIT_REQUIRED]: "Escolha um kit para se inscrever nesta prova.",
  [API_ERROR_CODE.PCD_REPORT_REQUIRED]: "Anexe o laudo médico ou a carteira PcD para ter o desconto.",
  [API_ERROR_CODE.PCD_REPORT_INVALID]: "Não conseguimos ler o laudo. Use um PDF ou uma foto (JPG ou PNG) de até 2,5 MB.",
  [API_ERROR_CODE.DISCOUNT_SOLD_OUT]:
    "As vagas com desconto desta distância acabaram. Confira o valor integral e confirme de novo, se quiser continuar.",
  [API_ERROR_CODE.COURTESY_INVALID]: "Código de cortesia inválido ou vencido para esta prova. Confira o código com quem o enviou.",
  [API_ERROR_CODE.COURTESY_SOLD_OUT]: "As cortesias deste código já foram todas usadas.",
  [API_ERROR_CODE.COURTESY_DUPLICATE]: "Já existe um código de cortesia igual nesta prova. Escolha outro.",
  [API_ERROR_CODE.SOLD_OUT]: "As vagas desta distância esgotaram.",
  [API_ERROR_CODE.EVENT_UNAVAILABLE]: "Esta corrida, distância ou kit não está mais disponível para inscrição.",
  [API_ERROR_CODE.TIER_UNAVAILABLE]: "Não há lote de preço aberto para esta distância no momento.",
  [API_ERROR_CODE.DOCUMENT_HAS_ACCEPTANCE]:
    "Esta versão já foi aceita por atletas e não pode ser excluída. Publique uma nova versão.",
  [API_ERROR_CODE.DOCUMENT_VERSION_INVALID]:
    "O regulamento ou o termo foi atualizado. Leia e aceite a versão nova para continuar.",
  [API_ERROR_CODE.CAPACITY_BELOW_OCCUPANCY]: "A capacidade não pode ficar abaixo do número de inscritos.",
  [API_ERROR_CODE.RATE_LIMITED]: "Muitas tentativas. Aguarde alguns minutos e tente de novo.",
  [API_ERROR_CODE.SYSTEM_BUSY]: "O sistema está ocupado. Tente novamente em instantes.",
  [API_ERROR_CODE.SERVICE_UNAVAILABLE]: "Serviço indisponível no momento. Tente em alguns minutos.",
  [API_ERROR_CODE.TIMEOUT]: "A conexão demorou demais. Tente novamente.",
  [API_ERROR_CODE.UNAVAILABLE]: "Serviço indisponível no momento. Tente em alguns minutos.",
  [API_ERROR_CODE.STORE_UNAVAILABLE]: "A loja estará disponível em breve.",
  [API_ERROR_CODE.PRODUCT_DUPLICATE_SLUG]: "Já existe um produto com este endereço (slug).",
  [API_ERROR_CODE.VARIANT_NOT_OWNED]: "Um dos tamanhos não pertence a este produto. Recarregue a página e tente de novo.",
  [API_ERROR_CODE.STOCK_CHANGED]: "O estoque mudou enquanto você editava. Recarregue a página e tente de novo.",
  [API_ERROR_CODE.CART_CHANGED]: "Seu carrinho mudou. Confira os itens.",
  [API_ERROR_CODE.EMPTY_CART]: "Seu carrinho está vazio.",
  [API_ERROR_CODE.ORDER_EXPIRED]: "O prazo para pagar este pedido acabou e os itens voltaram para o estoque. Faça um novo pedido.",
  [API_ERROR_CODE.PAYMENT_UNAVAILABLE]: "Esta inscrição não está aguardando pagamento.",
  [API_ERROR_CODE.RESERVATION_EXPIRED]: "O prazo para pagar esta inscrição acabou e a vaga foi liberada. Faça uma nova inscrição.",
  [API_ERROR_CODE.GATEWAY_UNAVAILABLE]: "O Mercado Pago não respondeu. Tente novamente em instantes.",
  [API_ERROR_CODE.PAYMENT_NOT_FOUND]: "Pagamento não encontrado. Recarregue a página.",
  [API_ERROR_CODE.ADMIN_EMAIL_IN_USE]: "Já existe um admin com este e-mail.",
  [API_ERROR_CODE.LAST_ACTIVE_ADMIN]: "Não é possível desativar o último admin ativo.",
  [API_ERROR_CODE.OWN_ADMIN_OPERATION]: "Esta ação não pode ser feita na sua própria conta. Para trocar sua senha, use Minha conta.",
  [API_ERROR_CODE.WRONG_CURRENT_PASSWORD]: "A senha atual não confere.",
  [API_ERROR_CODE.PASSWORD_CHANGE_REQUIRED]: "Troque a senha temporária para continuar.",
  [API_ERROR_CODE.LEGAL_RETENTION]: "O titular ainda está dentro do prazo de retenção legal.",
  [API_ERROR_CODE.INVALID_CHECKOUT_URL]: "Não foi possível abrir o pagamento. Tente novamente em instantes.",
}

export function getApiErrorMessage(codigo: string | undefined, fallback?: string): string {
  return (codigo && MESSAGES[codigo]) || fallback || DEFAULT_MESSAGE
}

const TOO_MANY_ATTEMPTS_MESSAGE = "Muitas tentativas. Aguarde alguns minutos e tente de novo."
/** 429 = rate limit; 423 = conta bloqueada após tentativas erradas (o código varia, o status não). */
const TOO_MANY_ATTEMPTS_STATUSES = new Set([423, 429])

/** Mensagem do login: rate limit e lockout pelo status; o resto pelo código. */
export function getLoginErrorMessage(status: number, codigo: string | undefined): string {
  return TOO_MANY_ATTEMPTS_STATUSES.has(status) ? TOO_MANY_ATTEMPTS_MESSAGE : getApiErrorMessage(codigo)
}
