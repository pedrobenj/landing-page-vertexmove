import { expect, type Locator, type Page } from "@playwright/test"

/** Clica no botão de pagar e devolve a aba nova, já no checkout simulado do mock (no lugar do Mercado Pago). */
export async function openCheckout(page: Page, payButton: Locator, code?: string): Promise<Page> {
  const [checkout] = await Promise.all([page.waitForEvent("popup"), payButton.click()])
  await expect(checkout).toHaveURL(code ? `/dev/checkout-pro/${code}` : /\/dev\/checkout-pro\//, { timeout: 20_000 })
  return checkout
}

/** Paga na aba do checkout; a página de origem mostra a confirmação sozinha e fecha a aba do pagamento. */
export async function payInNewTab(page: Page, payButton: Locator, code?: string): Promise<void> {
  const checkout = await openCheckout(page, payButton, code)
  await checkout.getByRole("button", { name: /Aprovar pagamento/ }).click()
  await expect(page.getByRole("heading", { name: "Pagamento confirmado!" })).toBeVisible({ timeout: 40_000 })
  await expect.poll(() => checkout.isClosed(), { timeout: 10_000 }).toBe(true)
}
