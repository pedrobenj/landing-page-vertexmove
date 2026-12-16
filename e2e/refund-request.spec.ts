import { expect, type Page, test } from "@playwright/test"

import { loginAsAdmin } from "./helpers/admin-login"
import { createPaidRegistration } from "./helpers/admin-registrations"
import { NAVIGATION_TIMEOUT } from "./helpers/registration-flow"
import { createPaidOrder } from "./helpers/store-order"

async function requestRefund(page: Page, reason: string) {
  await page.getByRole("button", { name: "Solicitar estorno" }).click()
  const dialog = page.getByRole("dialog", { name: "Solicitar estorno" })
  await dialog.getByRole("button", { name: "Enviar pedido" }).click()
  await expect(dialog.getByText("Conte o motivo em pelo menos 5 caracteres")).toBeVisible()
  await dialog.getByLabel("Motivo").fill(reason)
  await dialog.getByRole("button", { name: "Enviar pedido" }).click()
  await expect(page.getByRole("heading", { name: "Estorno em análise" })).toBeVisible({ timeout: NAVIGATION_TIMEOUT })
  await expect(page.getByRole("button", { name: "Solicitar estorno" })).toHaveCount(0)
}

/** Abre a fila do admin (já nos pedidos dos clientes) e devolve a linha da compra. */
async function openRequest(page: Page, origin: string) {
  await loginAsAdmin(page)
  await page.goto("/admin/pagamentos")
  const row = page.getByRole("row").filter({ has: page.getByRole("link", { name: origin }) })
  await expect(row).toBeVisible({ timeout: NAVIGATION_TIMEOUT })
  await expect(row.getByRole("button", { name: /^Estornar pagamento/ })).toHaveCount(0)
  return row
}

test.describe("Estorno pedido pelo cliente", () => {
  test.describe.configure({ timeout: 120_000 })

  test("inscrição: o cliente pede, o admin aprova e a inscrição vira estornada", async ({ page }) => {
    const code = await createPaidRegistration(page)
    await requestRefund(page, "Não vou poder correr nessa data")

    const row = await openRequest(page, `Inscrição ${code}`)
    await expect(row.getByText("Não vou poder correr nessa data")).toBeVisible()
    await row.getByRole("button", { name: /^Aprovar estorno/ }).click()
    await page.getByRole("dialog", { name: "Aprovar este estorno?" }).getByRole("button", { name: "Continuar" }).click()
    await page.getByRole("dialog", { name: "Confirmar o estorno?" }).getByRole("button", { name: /^Estornar R\$/ }).click()
    await expect(page.getByText("Estorno aprovado e realizado")).toBeVisible({ timeout: NAVIGATION_TIMEOUT })
    await expect(row).toHaveCount(0, { timeout: NAVIGATION_TIMEOUT })

    await page.goto(`/inscricao/${code}`)
    await expect(page.getByRole("heading", { name: "Inscrição estornada" })).toBeVisible({ timeout: NAVIGATION_TIMEOUT })
    await expect(page.getByRole("heading", { name: "Estorno aprovado" })).toBeVisible()
  })

  test("pedido da loja: o admin recusa e o cliente vê a resposta", async ({ page }) => {
    const code = await createPaidOrder(page)
    await requestRefund(page, "Escolhi o tamanho errado")

    const row = await openRequest(page, `Pedido ${code}`)
    await row.getByRole("button", { name: /^Recusar estorno/ }).click()
    const first = page.getByRole("dialog", { name: "Recusar este estorno?" })
    await first.getByLabel("Resposta para o cliente").fill("Trocamos o tamanho na retirada.")
    await first.getByRole("button", { name: "Continuar" }).click()
    await page.getByRole("dialog", { name: "Confirmar a recusa?" }).getByRole("button", { name: "Recusar estorno" }).click()
    await expect(page.getByText("Estorno recusado")).toBeVisible({ timeout: NAVIGATION_TIMEOUT })

    await page.goto(`/pedido/${code}`)
    await expect(page.getByRole("heading", { name: "Estorno não aprovado" })).toBeVisible({ timeout: NAVIGATION_TIMEOUT })
    await expect(page.getByText("Trocamos o tamanho na retirada.")).toBeVisible()
    await expect(page.getByText("Pago", { exact: true })).toBeVisible()
  })

  test("em outro aparelho o estorno não pode ser pedido", async ({ page, browser }) => {
    const code = await createPaidOrder(page)
    const other = await browser.newContext()
    try {
      const otherPage = await other.newPage()
      await otherPage.goto(`/pedido/${code}`)
      await expect(otherPage.getByText(/abra esta página no aparelho em que a compra foi feita/)).toBeVisible({ timeout: NAVIGATION_TIMEOUT })
      await expect(otherPage.getByRole("button", { name: "Solicitar estorno" })).toHaveCount(0)
    } finally {
      await other.close()
    }
  })
})
