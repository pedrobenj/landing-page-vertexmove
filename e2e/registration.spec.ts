import { expect, test } from "@playwright/test"

import { loginAsAdmin } from "./helpers/admin-login"
import { MOCK_ONLY } from "./helpers/mock-only"
import {
  attachPcdReport,
  chooseOption,
  fillAthleteStep,
  fillDistanceStep,
  fillTermsStep,
  NAVIGATION_TIMEOUT,
  REGISTRATION_URL,
  registerAthlete,
} from "./helpers/registration-flow"
import { birthDateTurning, SEED_DAYS, seedDate } from "./helpers/seed-dates"
import { generateValidCpf, generateWhatsapp } from "./helpers/test-data"

test.describe("Inscrição em etapas", () => {
  test.slow()

  test("fluxo completo até a confirmação com o código VX-", async ({ page }) => {
    const cpf = generateValidCpf()
    await page.goto(REGISTRATION_URL)
    await expect(page.getByRole("heading", { level: 1, name: "Corrida Vertex Beira-Mar 2026" })).toBeVisible()
    await expect(page.getByRole("navigation", { name: "Etapas da inscrição" })).toBeVisible()

    await fillDistanceStep(page)
    await fillAthleteStep(page, { name: "Maria da Silva", birthDate: "06/12/1990", cpf, whatsapp: generateWhatsapp() })
    await fillTermsStep(page)

    await expect(page.getByRole("heading", { name: "Revise sua inscrição" })).toBeVisible()
    await expect(page.getByText("5 km", { exact: true })).toBeVisible()
    // O kit aparece na seção "Prova" e no quadro de valores (linha do kit).
    await expect(page.getByRole("definition").filter({ hasText: /^Kit Camisa \+ Medalha$/ })).toBeVisible()
    await expect(page.getByRole("term").filter({ hasText: /^Kit Camisa \+ Medalha$/ })).toBeVisible()
    await expect(page.getByText(`***.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-**`)).toBeVisible()
    await expect(page.getByText("R$ 89,90")).toBeVisible()
    await expect(page.getByText("R$ 50,00")).toBeVisible()
    await expect(page.getByTestId("summary-total")).toHaveText(/R\$\s139,90/)
    await expect(page.getByText(/O valor final é confirmado após o envio/)).toBeVisible()

    await page.getByRole("button", { name: "Confirmar inscrição" }).click()
    await expect(page).toHaveURL("/inscricao/confirmada", { timeout: NAVIGATION_TIMEOUT })
    await expect(page.getByRole("heading", { level: 1, name: "Inscrição realizada!" })).toBeVisible()
    await expect(page.getByTestId("registration-code")).toHaveText(/^VX-\d{4}-\d{8}$/)
    await expect(page.getByText("Status: Pendente")).toBeVisible()
    await expect(page.getByText("R$ 139,90").first()).toBeVisible()
    await expect(page.getByRole("region", { name: "Retirada do kit" }).getByText("Loja Vertex — Aldeota")).toBeVisible()
  })

  // Desconto de 50% só sobre o lote (R$ 89,90 → − R$ 44,95); o kit de R$ 50,00 é cobrado inteiro.
  test("PCD declarado tem 50% de desconto na inscrição e é avisado do documento", async ({ page }) => {
    await page.goto(REGISTRATION_URL)
    await fillDistanceStep(page)
    await fillAthleteStep(page, { name: "Paula Ramos", birthDate: "10/03/1988", whatsapp: generateWhatsapp(), pcd: true })
    await fillTermsStep(page)

    await expect(page.getByText("Pessoa com deficiência (PCD)")).toBeVisible()
    await expect(page.getByText("− R$ 44,95")).toBeVisible()
    await expect(page.getByTestId("summary-total")).toHaveText(/R\$\s94,95/)

    await page.getByRole("button", { name: "Confirmar inscrição" }).click()
    await expect(page).toHaveURL("/inscricao/confirmada", { timeout: NAVIGATION_TIMEOUT })
    await expect(page.getByText("Desconto (Pessoa com deficiência (PCD))")).toBeVisible()
    await expect(page.getByText(/apresente laudo médico, carteira PcD/)).toBeVisible()
    await expect(page.getByText("R$ 94,95").first()).toBeVisible()
  })

  test("PCD: exige o laudo, recusa arquivo inválido, pede de novo ao recarregar e o admin abre o arquivo", MOCK_ONLY, async ({ page }) => {
    await page.goto(REGISTRATION_URL)
    await fillDistanceStep(page)
    await expect(page.getByRole("heading", { name: "Seus dados" })).toBeVisible()
    await page.getByLabel("Nome completo").fill("Carla Laudo Reis")
    await page.getByLabel("Data de nascimento").fill("10/03/1988")
    await page.getByLabel("WhatsApp").fill(generateWhatsapp())
    await page.getByRole("checkbox", { name: /Sou pessoa com deficiência/ }).check()
    await page.getByRole("button", { name: "Continuar" }).click()
    await expect(page.getByText("Anexe o laudo ou a carteira PcD para ter o desconto")).toBeVisible()

    const input = page.getByLabel("Escolher o laudo ou a carteira PcD")
    await input.setInputFiles({ name: "laudo.pdf", mimeType: "application/pdf", buffer: Buffer.from("<html>") })
    await expect(page.getByText("Use um PDF ou uma foto (JPG ou PNG) de até 2,5 MB.")).toBeVisible()
    await attachPcdReport(page)
    await page.getByRole("button", { name: "Continuar" }).click()
    await expect(page.getByRole("heading", { name: "Termos" })).toBeVisible()

    // O laudo não fica salvo no navegador: recarregar volta à etapa do atleta e pede de novo.
    await page.reload()
    await expect(page.getByRole("heading", { name: "Seus dados" })).toBeVisible()
    await attachPcdReport(page)
    await page.getByRole("button", { name: "Continuar" }).click()
    await fillTermsStep(page)
    await expect(page.getByText("Laudo ou carteira PcD")).toBeVisible()
    await page.getByRole("button", { name: "Confirmar inscrição" }).click()
    await expect(page).toHaveURL("/inscricao/confirmada", { timeout: NAVIGATION_TIMEOUT })
    const code = (await page.getByTestId("registration-code").textContent()) ?? ""

    await loginAsAdmin(page)
    await page.goto(`/admin/inscricoes/${Number(code.slice(-8))}`)
    const link = page.getByRole("link", { name: "Abrir laudo" })
    await expect(link).toBeVisible({ timeout: NAVIGATION_TIMEOUT })
    const file = await page.request.get((await link.getAttribute("href")) ?? "")
    expect(file.status()).toBe(200)
    expect(file.headers()["content-type"]).toBe("application/pdf")
    expect(file.headers()["cache-control"]).toContain("no-store")
    expect(await file.text()).toBe("%PDF-1.7 laudo de teste")
  })

  test("pessoa com 60 anos ou mais na data da prova vê o desconto automático, sem a opção PCD", async ({ page }) => {
    await page.goto(REGISTRATION_URL)
    await fillDistanceStep(page)
    await expect(page.getByRole("heading", { name: "Seus dados" })).toBeVisible()
    await page.getByLabel("Data de nascimento").fill("01/01/1950")

    await expect(page.getByText(/50% de desconto na inscrição \(pessoa idosa, 60\+\)/)).toBeVisible()
    await expect(page.getByRole("checkbox", { name: /Sou pessoa com deficiência/ })).toHaveCount(0)
  })

  test("vagas com desconto esgotadas: avisa e segue pelo valor integral", MOCK_ONLY, async ({ page }) => {
    await page.goto(REGISTRATION_URL)
    // No seed, a caminhada já usou as vagas com desconto.
    await chooseOption(page, /^Caminhada 3 km/)
    await expect(page.getByRole("radio", { name: /Sem kit/ })).toHaveCount(0)
    await chooseOption(page, /^M \(Médio\)$/)
    await page.getByRole("button", { name: "Continuar" }).click()
    await expect(page.getByText("As vagas com desconto para pessoas com deficiência (PCD) nesta distância acabaram")).toBeVisible()
    await expect(page.getByRole("checkbox", { name: /Sou pessoa com deficiência/ })).toHaveCount(0)

    await fillAthleteStep(page, { name: "José Idoso Lima", birthDate: "01/01/1950", whatsapp: generateWhatsapp() })
    await fillTermsStep(page)
    await expect(page.getByText(/Ao confirmar, você se inscreve pelo valor integral/)).toBeVisible()
    await expect(page.getByTestId("summary-total")).toHaveText(/119,90/)
    await page.getByRole("button", { name: "Confirmar inscrição" }).click()
    await expect(page).toHaveURL("/inscricao/confirmada", { timeout: NAVIGATION_TIMEOUT })
    await expect(page.getByText(/119,90/).first()).toBeVisible()
  })

  test("exige a distância e o CPF ou o WhatsApp", async ({ page }) => {
    await page.goto(REGISTRATION_URL)
    await page.getByRole("button", { name: "Continuar" }).click()
    await expect(page.getByRole("alert").filter({ hasText: "Escolha a distância" })).toBeVisible()
    // O foco vai para o primeiro rádio disponível (o grupo em si não é focável).
    await expect(page.getByRole("radio", { name: /^5 km/ })).toBeFocused()

    await fillDistanceStep(page)
    await fillAthleteStep(page, { name: "Maria da Silva", birthDate: "06/12/1990" })
    await expect(page.getByRole("alert").filter({ hasText: "Informe o CPF ou o WhatsApp" })).toBeVisible()
    await expect(page.getByRole("heading", { name: "Seus dados" })).toBeVisible()
  })

  test("atleta menor de 18 na data da prova exige a confirmação do responsável legal", async ({ page }) => {
    await page.goto(REGISTRATION_URL)
    await fillDistanceStep(page)
    // Faz 18 anos um dia depois da prova: ainda tem 17 na data da largada.
    const raceDate = seedDate(SEED_DAYS.beiraMar)
    await fillAthleteStep(page, { name: "Lucas Andrade", birthDate: birthDateTurning(raceDate, 18, 1), whatsapp: generateWhatsapp() })

    const guardian = page.getByRole("checkbox", { name: /Sou o responsável legal ou tenho autorização dele/ })
    await expect(page.getByText("Atleta menor de 18 anos na data da prova")).toBeVisible()
    await expect(page.getByRole("alert").filter({ hasText: "Confirme que você é o responsável legal" })).toBeVisible()
    await expect(page.getByRole("heading", { name: "Seus dados" })).toBeVisible()

    await guardian.check()
    await page.getByRole("button", { name: "Continuar" }).click()
    await expect(page.getByRole("heading", { name: "Termos" })).toBeVisible()

    // Maior de idade na data da prova: o aviso some.
    await page.getByRole("button", { name: "Voltar" }).click()
    await page.getByLabel("Data de nascimento").fill(birthDateTurning(raceDate, 18))
    await expect(guardian).toBeHidden()
  })

  test("reenviar o mesmo CPF mostra o aviso de duplicata com link para a consulta", async ({ page }) => {
    const athlete = { name: "João Pereira", birthDate: "10/03/1985", cpf: generateValidCpf(), whatsapp: generateWhatsapp() }
    await registerAthlete(page, athlete)

    await page.goto(REGISTRATION_URL)
    await fillDistanceStep(page)
    await fillAthleteStep(page, athlete)
    await fillTermsStep(page)
    await page.getByRole("button", { name: "Confirmar inscrição" }).click()

    await expect(page.getByText("Já existe uma inscrição para este atleta nesta distância.")).toBeVisible()
    await page.getByRole("button", { name: "Consultar inscrição" }).click()
    await expect(page).toHaveURL("/consulta", { timeout: NAVIGATION_TIMEOUT })
  })

  test("recarregar no meio do formulário mantém a etapa e os dados", async ({ page }) => {
    await page.goto(REGISTRATION_URL)
    await fillDistanceStep(page)
    await fillAthleteStep(page, { name: "Ana Souza", birthDate: "01/01/1995", whatsapp: generateWhatsapp() })
    await expect(page.getByRole("heading", { name: "Termos" })).toBeVisible()

    await page.reload()
    await expect(page.getByRole("heading", { name: "Termos" })).toBeVisible()
    await page.getByRole("button", { name: "Voltar" }).click()
    await expect(page.getByLabel("Nome completo")).toHaveValue("Ana Souza")
    await page.getByRole("button", { name: "Voltar" }).click()
    await expect(page.getByRole("radio", { name: /^5 km/ })).toBeChecked()
    await expect(page.getByRole("radio", { name: "M (Médio)" })).toBeChecked()
  })

  test("envia Referrer-Policy: no-referrer", async ({ request }) => {
    const response = await request.get(REGISTRATION_URL)
    expect(response.headers()["referrer-policy"]).toBe("no-referrer")
  })
})
