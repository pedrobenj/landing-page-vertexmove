import { expect, type Page } from "@playwright/test"

const ORDER_URL = /\/pedido\/VTX-P-[2-9A-HJ-NP-Z]{5}-[2-9A-HJ-NP-Z]{5}$/

/** Coloca o produto no carrinho (tamanho opcional). */
export async function addToCart(page: Page, slug: string, size?: string) {
  await page.goto(`/loja/${slug}`)
  // O radio do Radix fica sr-only; o clique vai no <Label htmlFor> visível.
  if (size) await page.getByText(size, { exact: true }).click()
  await page.getByRole("button", { name: "Adicionar ao carrinho" }).click()
  await expect(page.getByText("Adicionado ao carrinho")).toBeVisible()
}

/** Compra uma camisa de estoque alto e devolve o código do pedido (já na página do pedido). */
export async function placeOrder(page: Page): Promise<string> {
  await addToCart(page, "camisa-treino-dry-fit", "M")
  await page.goto("/loja/checkout")
  await page.getByLabel("Nome completo").fill("Maria da Silva")
  await page.getByLabel("CPF").fill("52998224725")
  await page.getByLabel("WhatsApp").fill("85988887777")
  await page.getByLabel("E-mail").fill("maria@exemplo.com")
  await page.getByLabel(/Li e aceito/).check()
  await page.getByRole("button", { name: "Ir para o pagamento" }).click()
  await expect(page).toHaveURL(ORDER_URL, { timeout: 20_000 })
  return new URL(page.url()).pathname.split("/").pop()!
}

/** Pedido pago no checkout simulado; termina na página do pedido. */
export async function createPaidOrder(page: Page): Promise<string> {
  const code = await placeOrder(page)
  await page.getByRole("button", { name: "Pagar agora" }).click()
  await expect(page).toHaveURL(`/dev/checkout-pro/${code}`, { timeout: 20_000 })
  await page.getByRole("button", { name: /Aprovar pagamento/ }).click()
  await expect(page.getByRole("heading", { name: "Pagamento confirmado!" })).toBeVisible({ timeout: 30_000 })
  return code
}
