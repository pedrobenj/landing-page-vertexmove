import { expect, test } from "@playwright/test"

import { loginAsAdmin } from "./helpers/admin-login"
import { MOCK_ONLY } from "./helpers/mock-only"
import { fillAthleteStep, fillDistanceStep, fillTermsStep, NAVIGATION_TIMEOUT, REGISTRATION_URL } from "./helpers/registration-flow"
import { generateWhatsapp } from "./helpers/test-data"
import { uniqueSuffix } from "./helpers/unique-suffix"

// A Corrida Vertex Beira-Mar 2026 é o evento 1 do mock. Código único por execução: o mock reaproveita o estado.
const COURTESIES_URL = "/admin/eventos/1/cortesias"

test.describe("Códigos de cortesia", () => {
  test.slow()

  test("o admin cria o código, o atleta se inscreve de graça e o uso aparece no painel", MOCK_ONLY, async ({ page }) => {
    const code = `E2E-${uniqueSuffix().toUpperCase()}`

    await loginAsAdmin(page)
    await page.goto(COURTESIES_URL)
    await expect(page.getByRole("heading", { level: 1, name: "Cortesias" })).toBeVisible()
    await page.getByRole("button", { name: "Novo código" }).click()
    const dialog = page.getByRole("dialog", { name: "Novo código de cortesia" })
    await dialog.getByRole("textbox", { name: "Código" }).fill(code.toLowerCase())
    await dialog.getByLabel("Apoiador ou patrocinador").fill("Patrocinador E2E")
    await dialog.getByLabel("Quantidade de inscrições").fill("2")
    await dialog.getByRole("button", { name: "Salvar código" }).click()

    const card = page.getByRole("article", { name: code })
    await expect(card).toBeVisible({ timeout: 20_000 })
    await expect(card.getByText("Inscrição gratuita (100%)")).toBeVisible()
    await expect(card.getByText("Patrocinador E2E")).toBeVisible()

    await page.goto(REGISTRATION_URL)
    await fillDistanceStep(page)
    await fillAthleteStep(page, { name: "Convidado Cortesia", birthDate: "10/03/1990", whatsapp: generateWhatsapp() })
    await fillTermsStep(page)
    await expect(page.getByTestId("summary-total")).toHaveText(/R\$\s139,90/)

    await page.getByRole("button", { name: "Tenho um código de cortesia" }).click()
    await page.getByLabel("Código de cortesia").fill("CODIGO-ERRADO")
    await page.getByRole("button", { name: "Aplicar" }).click()
    await expect(page.getByRole("alert").filter({ hasText: "Código de cortesia inválido" })).toBeVisible()

    await page.getByLabel("Código de cortesia").fill(code.toLowerCase())
    await page.getByRole("button", { name: "Aplicar" }).click()
    await expect(page.getByText(`Código ${code} aplicado`)).toBeVisible()
    await expect(page.getByTestId("summary-total")).toHaveText(/R\$\s0,00/)
    await expect(page.getByText(/Inscrição gratuita: ao confirmar/)).toBeVisible()

    await page.getByRole("button", { name: "Confirmar inscrição" }).click()
    await expect(page).toHaveURL("/inscricao/confirmada", { timeout: NAVIGATION_TIMEOUT })
    await expect(page.getByRole("heading", { level: 1, name: "Inscrição confirmada!" })).toBeVisible()
    await expect(page.getByText("Status: Confirmada")).toBeVisible()
    await expect(page.getByRole("heading", { name: "Nada a pagar" })).toBeVisible()
    await expect(page.getByRole("button", { name: "Ir para o pagamento" })).toHaveCount(0)

    await page.goto(COURTESIES_URL)
    const used = page.getByRole("article", { name: code })
    await expect(used.getByRole("definition").first()).toHaveText("1")
    await expect(used.getByText("/2")).toBeVisible()
  })
})
