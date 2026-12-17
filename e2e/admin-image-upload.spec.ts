import { expect, type Locator, type Page, test } from "@playwright/test"

import { loginAsAdmin } from "./helpers/admin-login"
import { MOCK_ONLY } from "./helpers/mock-only"
import { uniqueSuffix } from "./helpers/unique-suffix"

const PHOTO = "public/connections/vertex-corrida-no-mar.jpeg"
const TIMEOUT = { timeout: 20_000 }

/** Envia a foto no campo e confere a prévia e o endereço (fictício no mock) preenchido. */
async function uploadPhoto(scope: Page | Locator, label: string, url: Locator, folder: string) {
  const field = scope.getByRole("group", { name: label })
  await expect(field.getByRole("button", { name: /^(Enviar|Trocar) foto$/ })).toBeEnabled(TIMEOUT)
  await field.getByLabel(`Escolher arquivo: ${label}`).setInputFiles(PHOTO)
  await expect(url).toHaveValue(new RegExp(`^https://uploads\\.example\\.com/${folder}/[0-9a-f-]+\\.jpg$`), TIMEOUT)
  await expect(field.getByRole("img", { name: `Prévia: ${label}` })).toHaveAttribute("src", /^blob:/)
}

test.describe("Admin — envio de fotos do aparelho", MOCK_ONLY, () => {
  test.describe.configure({ timeout: 90_000 })

  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page)
  })

  test("produto: a foto enviada substitui a da cor e é salva", async ({ page }) => {
    const suffix = uniqueSuffix().toLowerCase()
    const name = `Camisa E2E Foto ${suffix}`
    await page.goto("/admin/loja/produtos/novo")
    const url = page.getByLabel("Ou cole o endereço da foto (opcional)")
    const branca = page.getByRole("button", { name: "Branca" })
    await expect(page.getByRole("button", { name: "Enviar foto" })).toBeEnabled(TIMEOUT)
    await branca.click()
    await expect(page.getByRole("img", { name: "Prévia: Foto do produto" })).toHaveAttribute("src", /\/store\/vertex-camisa-branca\.jpeg$/)
    await uploadPhoto(page, "Foto do produto", url, "produtos")
    await expect(branca).toHaveAttribute("aria-pressed", "false")
    const saved = await url.inputValue()

    await page.getByLabel("Nome").fill(name)
    await page.getByLabel("Endereço (slug)").fill(`camisa-foto-${suffix}`)
    await page.getByLabel("Preço (R$)").first().fill("49,90")
    await page.getByLabel("Descrição").fill("Camisa criada pelo teste automatizado.")
    await page.getByLabel("Local e horário de retirada").fill("Retirada na sede")
    await page.getByRole("button", { name: "Salvar produto" }).click()
    await expect(page).toHaveURL("/admin/loja/produtos", TIMEOUT)
    await page.getByRole("link", { name }).click()
    await expect(url).toHaveValue(saved, TIMEOUT)
  })

  test("kit: cada linha recebe a sua foto e a ordem se mantém", async ({ page }) => {
    const nome = `Kit Foto E2E ${uniqueSuffix()}`
    await page.goto("/admin/eventos/4/kits")
    await page.getByRole("button", { name: "Novo kit" }).click()
    const dialog = page.getByRole("dialog", { name: "Novo kit" })
    await dialog.getByLabel("Nome do kit").fill(nome)
    await dialog.getByLabel("Preço do kit (R$)").fill("50,00")
    await dialog.getByRole("button", { name: "Adicionar foto" }).click()
    await dialog.getByRole("button", { name: "Adicionar foto" }).click()
    const urls = dialog.getByLabel("URL da foto")
    await uploadPhoto(dialog, "Arquivo da foto 2", urls.nth(1), "kits")
    await expect(urls.first()).toHaveValue("")
    await uploadPhoto(dialog, "Arquivo da foto 1", urls.first(), "kits")
    await dialog.getByLabel("Descrição da foto").first().fill("Camisa")
    await dialog.getByLabel("Descrição da foto").nth(1).fill("Medalha")

    // A prévia acompanha a foto quando ela muda de lugar.
    const [first, second] = [await urls.first().inputValue(), await urls.nth(1).inputValue()]
    await dialog.getByRole("button", { name: "Subir foto 2" }).click()
    await expect(urls.first()).toHaveValue(second)
    await dialog.getByRole("button", { name: "Salvar kit" }).click()

    const links = page.getByRole("article", { name: nome }).getByRole("link")
    await expect(links).toHaveText([/Medalha/, /Camisa/], TIMEOUT)
    await expect(links.nth(1)).toHaveAttribute("href", first)
  })

  test("corrida parceira: a capa enviada é salva", async ({ page }) => {
    const name = `Parceira Foto E2E ${uniqueSuffix()}`
    await page.goto("/admin/corridas-parceiras/nova")
    const url = page.getByLabel("Ou cole o endereço da imagem (opcional)")
    await uploadPhoto(page, "Foto de capa", url, "parceiras")
    const saved = await url.inputValue()
    await page.getByLabel("Nome da corrida").fill(name)
    await page.getByLabel("Data", { exact: true }).fill("2027-06-20")
    await page.getByLabel("Distâncias").fill("5 km")
    await page.getByLabel("Local", { exact: true }).fill("Farol do Mucuripe")
    await page.getByLabel("Cupom", { exact: true }).fill("FOTO10")
    await page.getByLabel("Desconto (%)").fill("10")
    await page.getByLabel("Link de inscrição").fill("https://example.com/parceira-foto")
    await page.getByRole("button", { name: "Salvar corrida parceira" }).click()
    await expect(page).toHaveURL("/admin/corridas-parceiras", { timeout: 30_000 })

    await page.getByRole("link", { name }).click()
    await expect(url).toHaveValue(saved, TIMEOUT)
    // Limpeza: a lista pública de parceiras é compartilhada com outros testes.
    await page.getByRole("button", { name: "Excluir corrida parceira" }).click()
    await expect(page.getByRole("heading", { name: "Excluir esta corrida parceira?" })).toBeVisible()
    await page.getByRole("button", { name: "Excluir", exact: true }).click()
    await expect(page).toHaveURL("/admin/corridas-parceiras", { timeout: 30_000 })
    await expect(page.getByRole("link", { name })).toHaveCount(0, TIMEOUT)
  })
})
