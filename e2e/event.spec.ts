import { expect, test } from "@playwright/test"

import { formatSeedDate, SEED_DAYS, seedDate, shiftDate } from "./helpers/seed-dates"

const SLUG = "corrida-vertex-beira-mar-2026"
const EVENT_URL = `/corridas/${SLUG}`
// Datas relativas a hoje no seed do mock (`SEED_EVENT_DAYS`).
const RACE_DATE = seedDate(SEED_DAYS.beiraMar)

test.describe("Página da corrida", () => {
  test("mostra o evento do mock com distâncias e preços", async ({ page }) => {
    await page.goto(EVENT_URL)

    await expect(page.getByRole("heading", { level: 1, name: "Corrida Vertex Beira-Mar 2026" })).toBeVisible()
    await expect(page).toHaveTitle(/Corrida Vertex Beira-Mar 2026/)
    await expect(page.getByText(formatSeedDate(RACE_DATE, "EEEE, d 'de' MMMM 'de' yyyy"))).toBeVisible()

    const distances = page.getByRole("region", { name: "Escolha sua distância" })
    await expect(distances.getByRole("article")).toHaveCount(3)
    const fiveKm = distances.getByRole("article", { name: "5 km", exact: true })
    await expect(fiveKm.getByText("R$ 89,90")).toBeVisible()
    await expect(fiveKm.getByText("1º lote")).toBeVisible()

    await expect(page.getByRole("region", { name: "Escolha seu kit" }).getByRole("article")).toHaveCount(2)
    const pickup = page.getByRole("region", { name: "Retirada do kit" })
    await expect(pickup.getByText("Loja Vertex — Aldeota")).toBeVisible()
    const [pickupStart, pickupEnd] = [shiftDate(RACE_DATE, -2), shiftDate(RACE_DATE, -1)].map((date) => formatSeedDate(date, "dd/MM/yyyy"))
    await expect(pickup.getByText(`De ${pickupStart} às 09:00 até ${pickupEnd} às 18:00`)).toBeVisible()
    await expect(page.getByRole("link", { name: /Regulamento Geral das Corridas Vertex/ })).toBeVisible()
    await expect(page.getByRole("link", { name: "Ver regulamento completo" })).toHaveAttribute(
      "href",
      `/regulamento/${SLUG}`,
    )
  })

  test("descrição longa vira a seção \"Sobre a prova\", com subtítulos e lista; a curta fica no topo", async ({ page }) => {
    await page.goto("/corridas/night-run-vertex-aterro")
    const about = page.getByRole("region", { name: "Sobre a prova" })
    await expect(about.getByRole("heading", { level: 3 })).toHaveText(["A NOITE É NOSSA!", "O QUE TEM NA PROVA:", "VEM CORRER COM A GENTE!"])
    await expect(about.getByRole("listitem")).toHaveText(["Percurso iluminado", "Música na chegada", "Medalha que brilha no escuro"])
    await expect(page.getByText(/Corrida noturna com percurso iluminado/)).toHaveCount(1)

    await page.goto(EVENT_URL)
    await expect(page.getByText(/A corrida mais tradicional do Vertex/)).toBeVisible()
    await expect(page.getByRole("region", { name: "Sobre a prova" })).toHaveCount(0)
  })

  test("com um kit só, o título convida a ver o kit, não a escolher", async ({ page }) => {
    await page.goto("/corridas/night-run-vertex-aterro")
    const kit = page.getByRole("region", { name: "Visualize o kit" })
    await expect(kit.getByRole("article")).toHaveCount(1)
    await expect(kit.getByText("Você escolhe o tamanho da camisa na inscrição.")).toBeVisible()
  })

  test("FAQ abre a resposta ao clicar na pergunta", async ({ page }) => {
    await page.goto(EVENT_URL)
    const question = page.getByRole("button", { name: "Quais são as formas de pagamento?" })
    await question.click()
    await expect(page.getByText(/Pix e cartão de crédito/)).toBeVisible()
    await expect(question).toHaveAttribute("aria-expanded", "true")
  })

  test("distância lotada aparece como esgotada", async ({ page }) => {
    await page.goto("/corridas/night-run-vertex-aterro")
    const tenKm = page.getByRole("article", { name: "10 km", exact: true })
    await expect(tenKm.getByText("Esgotado", { exact: true })).toBeVisible()
    await expect(tenKm.getByText("R$")).toHaveCount(0)
    // Sem `retiradaKit` (null na API), o bloco não aparece.
    await expect(page.getByRole("region", { name: "Retirada do kit" })).toHaveCount(0)
  })

  test("no formulário, a distância esgotada (disponibilidade do servidor) fica desabilitada", async ({ page }) => {
    await page.goto("/corridas/night-run-vertex-aterro/inscricao")
    await expect(page.getByRole("radio", { name: /^10 km/ })).toBeDisabled()
    await expect(page.getByRole("radio", { name: /^5 km/ })).toBeEnabled()
  })

  test("slug inexistente e rascunho respondem 404", async ({ page }) => {
    for (const slug of ["nao-existe", "corrida-de-natal-vertex-2026"]) {
      const response = await page.goto(`/corridas/${slug}`)
      expect(response?.status()).toBe(404)
    }
  })

  test("tem JSON-LD SportsEvent", async ({ page }) => {
    await page.goto(EVENT_URL)
    const raw = await page.locator('script[type="application/ld+json"]').first().textContent()
    const data = JSON.parse(raw ?? "{}")
    expect(data["@type"]).toBe("SportsEvent")
    expect(data.name).toBe("Corrida Vertex Beira-Mar 2026")
    expect(data.startDate).toBe(`${RACE_DATE}T05:30:00-03:00`)
    expect(data.location["@type"]).toBe("Place")
    expect(data.location.geo["@type"]).toBe("GeoCoordinates")
    expect(data.organizer.name).toBe("Vertex Grupo de Corrida")
  })

  test("barra de inscrição fixa só no mobile; no desktop o botão fica no hero", async ({ page, isMobile }) => {
    await page.goto(EVENT_URL)
    const bar = page.getByTestId("mobile-registration-bar")
    const hero = page.getByRole("region", { name: "Corrida Vertex Beira-Mar 2026" })

    if (isMobile) {
      await expect(bar).toBeVisible()
      await expect(bar.getByText("R$ 69,90")).toBeVisible()
      await expect(bar.getByRole("link", { name: "Inscrever-se" })).toHaveAttribute("href", `${EVENT_URL}/inscricao`)
      await expect(hero.getByRole("link", { name: "Inscrever-se" })).toBeHidden()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
    } else {
      await expect(bar).toBeHidden()
      await expect(hero.getByRole("link", { name: "Inscrever-se" })).toHaveAttribute("href", `${EVENT_URL}/inscricao`)
    }
  })

  test("em 360px, a barra fixa não cobre o crédito do rodapé", async ({ page, isMobile }) => {
    test.skip(!isMobile, "a barra fixa só existe no mobile")
    await page.setViewportSize({ width: 360, height: 780 })
    await page.goto(EVENT_URL)

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    const credit = page.getByText("Desenvolvido por Pedro Benjamin")
    const bar = page.getByTestId("mobile-registration-bar")
    await expect(credit).toBeInViewport()
    await expect(bar).toBeVisible()

    const creditBox = await credit.boundingBox()
    const barBox = await bar.boundingBox()
    expect(creditBox && barBox).toBeTruthy()
    expect(creditBox!.y + creditBox!.height).toBeLessThanOrEqual(barBox!.y)
  })
})
