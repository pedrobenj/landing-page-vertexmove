import { expect, type Page, test } from "@playwright/test"

import { openCheckout } from "./helpers/checkout"
import { NAVIGATION_TIMEOUT, registerAthlete } from "./helpers/registration-flow"
import { generateValidCpf, generateWhatsapp } from "./helpers/test-data"

/** Inscreve e abre o checkout simulado do mock (no lugar do Mercado Pago) em outra aba. */
async function goToMockCheckout(page: Page): Promise<{ code: string; checkout: Page }> {
  await registerAthlete(page, { name: "Paula Souza", birthDate: "15/08/1992", cpf: generateValidCpf(), whatsapp: generateWhatsapp() })
  const code = (await page.getByTestId("registration-code").textContent())!.trim()
  const checkout = await openCheckout(page, page.getByRole("button", { name: "Ir para o pagamento" }), code)
  return { code, checkout }
}

test.describe("Pagamento (Checkout Pro, mock)", () => {
  test.slow()

  test("abre em outra aba; aprovado, a página do site confirma sozinha e fecha a do pagamento", async ({ page }) => {
    const { code, checkout } = await goToMockCheckout(page)
    await expect(page).toHaveURL(`/inscricao/${code}`, { timeout: NAVIGATION_TIMEOUT })
    await expect(page.getByRole("heading", { name: "Conclua o pagamento na outra aba" })).toBeVisible()
    await checkout.getByRole("button", { name: /Aprovar pagamento/ }).click()

    // O webhook simulado demora ~4 s e a aba de origem consulta a cada 5 s, mesmo em segundo plano.
    await expect(page.getByRole("heading", { name: "Pagamento confirmado!" })).toBeVisible({ timeout: 30_000 })
    // O Next mantém a rota anterior (a confirmação) escondida no DOM.
    await expect(page.getByText("R$ 139,90", { exact: true }).filter({ visible: true }).first()).toBeVisible()
    await expect.poll(() => checkout.isClosed(), { timeout: 10_000 }).toBe(true)
  })

  test("a aba do pagamento também volta ao site e limpa os parâmetros da URL", async ({ page }) => {
    const { code, checkout } = await goToMockCheckout(page)
    // Sem a aba de origem (fechada pelo atleta), a do pagamento é a única: precisa confirmar sozinha.
    await page.close()
    await checkout.getByRole("button", { name: /Aprovar pagamento/ }).click()
    await expect(checkout.getByRole("heading", { name: "Pagamento confirmado!" })).toBeVisible({ timeout: 30_000 })
    await expect(checkout).toHaveURL(`/inscricao/${code}`)
  })

  test("pagamento recusado tenta de novo na mesma aba; a de origem deixa abrir outra", async ({ page }) => {
    const { code, checkout } = await goToMockCheckout(page)
    await checkout.getByRole("button", { name: /Recusar/ }).click()

    await expect(checkout.getByRole("heading", { name: "Pagamento não aprovado" })).toBeVisible({ timeout: NAVIGATION_TIMEOUT })
    await checkout.getByRole("button", { name: "Tentar novamente" }).click()
    await expect(checkout).toHaveURL(`/dev/checkout-pro/${code}`, { timeout: NAVIGATION_TIMEOUT })

    const again = await openCheckout(page, page.getByRole("button", { name: "Abrir o pagamento de novo" }), code)
    await expect.poll(() => checkout.isClosed()).toBe(true)
    await again.close()
  })

  test("com abas novas bloqueadas (navegador do Instagram), o pagamento abre na mesma página", async ({ page }) => {
    await page.addInitScript(() => {
      window.open = () => null
    })
    await registerAthlete(page, { name: "Paula Souza", birthDate: "15/08/1992", cpf: generateValidCpf(), whatsapp: generateWhatsapp() })
    const code = (await page.getByTestId("registration-code").textContent())!.trim()
    await page.getByRole("button", { name: "Ir para o pagamento" }).click()
    await expect(page).toHaveURL(`/dev/checkout-pro/${code}`, { timeout: NAVIGATION_TIMEOUT })
    await page.getByRole("button", { name: /Aprovar pagamento/ }).click()
    await expect(page.getByRole("heading", { name: "Pagamento confirmado!" })).toBeVisible({ timeout: 30_000 })
  })

  test("Pix pendente mostra 'Aguardando pagamento' com 'Pagar agora', também ao recarregar", async ({ page }) => {
    const { code, checkout } = await goToMockCheckout(page)
    await checkout.getByRole("button", { name: /Deixar pendente/ }).click()
    await expect(checkout.getByRole("heading", { name: "Aguardando pagamento" })).toBeVisible({ timeout: NAVIGATION_TIMEOUT })
    await expect(checkout).toHaveURL(`/inscricao/${code}`)

    await checkout.reload()
    await expect(checkout.getByRole("heading", { name: "Aguardando pagamento" })).toBeVisible()
    await expect(checkout.getByRole("button", { name: "Pagar agora" })).toBeVisible()
  })

  test("a inscrição só abre no navegador em que foi feita (token em cookie HttpOnly)", async ({ page, browser }) => {
    await registerAthlete(page, { name: "Paula Souza", birthDate: "15/08/1992", cpf: generateValidCpf(), whatsapp: generateWhatsapp() })
    const code = (await page.getByTestId("registration-code").textContent())!.trim()

    const other = await browser.newContext()
    try {
      const otherPage = await other.newPage()
      await otherPage.goto(`/inscricao/${code}`)
      await expect(otherPage.getByText(/Abra esta inscrição no mesmo aparelho/)).toBeVisible()
      await expect(otherPage.getByRole("link", { name: "Consultar inscrição" })).toHaveAttribute("href", "/consulta")
    } finally {
      await other.close()
    }

    await page.goto(`/inscricao/${code}`)
    await expect(page.getByRole("heading", { name: "Aguardando pagamento" })).toBeVisible()
  })

  test("retorno sem código válido manda para a consulta", async ({ page }) => {
    await page.goto("/inscricao/retorno?external_reference=abc&status=approved")
    await expect(page.getByRole("heading", { level: 1, name: "Não identificamos a inscrição" })).toBeVisible()
  })
})
