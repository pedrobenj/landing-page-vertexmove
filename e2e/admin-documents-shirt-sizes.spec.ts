import { expect, test } from "@playwright/test"

import { loginAsAdmin, OPERATOR_EMAIL } from "./helpers/admin-login"
import { MOCK_ONLY } from "./helpers/mock-only"
import { uniqueSuffix } from "./helpers/unique-suffix"

test.describe("Admin — tamanhos de camisa", () => {
  test.describe.configure({ timeout: 60_000 })

  test("cria o tamanho XXGG", async ({ page }) => {
    test.slow()
    // O mock aceita códigos repetidos e guarda tudo entre execuções: a descrição identifica esta execução.
    const descricao = `Extra extra GG ${uniqueSuffix()}`

    await loginAsAdmin(page)
    await page.getByRole("navigation", { name: "Menu do admin" }).getByRole("link", { name: "Tamanhos de camisa" }).click()
    await expect(page.getByRole("heading", { level: 1, name: "Tamanhos de camisa" })).toBeVisible()

    await page.getByRole("button", { name: "Novo tamanho" }).click()
    const dialog = page.getByRole("dialog", { name: "Novo tamanho" })
    await dialog.getByLabel("Código").fill("xxgg")
    await dialog.getByLabel("Descrição (opcional)").fill(descricao)
    await dialog.getByRole("button", { name: "Salvar tamanho" }).click()

    await expect(dialog).toBeHidden({ timeout: 20_000 })
    const row = page.getByRole("row").filter({ hasText: descricao })
    // Em 360px a descrição fica escondida na tabela: confere pelo DOM.
    await expect(row).toHaveCount(1)
    await expect(row.getByRole("cell").first()).toHaveText("XXGG")
  })

  test("operador vê os tamanhos sem cadastro", async ({ page }) => {
    await loginAsAdmin(page, OPERATOR_EMAIL)
    await page.goto("/admin/tamanhos-camisa")
    await expect(page.getByText("Seu perfil tem acesso somente leitura aos tamanhos.")).toBeVisible({ timeout: 20_000 })
    await expect(page.getByRole("button", { name: "Novo tamanho" })).toHaveCount(0)
  })
})

test.describe("Admin — documentos", () => {
  test.describe.configure({ timeout: 60_000 })

  test("publica uma nova versão do regulamento", async ({ page }) => {
    test.slow()
    const titulo = `Regulamento E2E ${uniqueSuffix()}`

    await loginAsAdmin(page)
    await page.goto("/admin/eventos/4/documentos")
    await expect(page.getByRole("heading", { level: 1, name: "Documentos" })).toBeVisible()
    await expect(page.getByText("Documentos são imutáveis; publique uma nova versão.")).toBeVisible()
    // Sem edição (a exclusão só existe para versão sem aceite: teste abaixo).
    await expect(page.getByRole("button", { name: /Editar/ })).toHaveCount(0)

    await page.getByRole("button", { name: "Nova versão: Regulamento" }).click()
    const dialog = page.getByRole("dialog", { name: "Nova versão do documento" })
    await expect(dialog.getByRole("radio", { name: "Regulamento" })).toBeChecked()
    await dialog.getByLabel("Versão", { exact: true }).fill("9.9")
    await dialog.getByLabel("Vale a partir de").fill("2026-01-01T00:00")
    await dialog.getByLabel("Título").fill(titulo)
    await dialog.getByRole("radio", { name: "Usar um PDF pronto" }).click()
    await dialog.getByLabel("URL do arquivo (PDF)").fill("https://cdn.example.com/regulamento-e2e.pdf")
    await dialog.getByLabel("Hash SHA-256 do arquivo").fill("123")
    await dialog.getByRole("button", { name: "Publicar nova versão" }).click()
    await expect(dialog.getByText("O hash SHA-256 tem 64 caracteres (0-9 e a-f)")).toBeVisible()

    await dialog.getByLabel("Hash SHA-256 do arquivo").fill("AB".repeat(32))
    await dialog.getByRole("button", { name: "Publicar nova versão" }).click()

    const regulation = page.getByRole("region", { name: "Regulamento" })
    const item = regulation.getByRole("listitem").filter({ hasText: titulo })
    await expect(item).toBeVisible({ timeout: 20_000 })
    await expect(item.getByText("v9.9", { exact: true })).toBeVisible()
    await expect(item.getByText(`SHA-256 ${"ab".repeat(32)}`)).toBeVisible()
  })

  test("escreve o texto no admin: prévia em PDF e publicação com hash gerado", MOCK_ONLY, async ({ page }) => {
    test.slow()
    const titulo = `Regulamento escrito ${uniqueSuffix()}`
    await loginAsAdmin(page)
    await page.goto("/admin/eventos/4/documentos")
    await page.getByRole("button", { name: "Nova versão: Regulamento" }).click()
    const dialog = page.getByRole("dialog", { name: "Nova versão do documento" })
    await expect(dialog.getByRole("radio", { name: "Escrever o texto" })).toBeChecked()
    await expect(dialog.getByLabel("URL do arquivo (PDF)")).toHaveCount(0)

    await dialog.getByLabel("Versão", { exact: true }).fill("7.7")
    await dialog.getByLabel("Vale a partir de").fill("2026-01-01T00:00")
    await dialog.getByLabel("Título").fill(titulo)
    await dialog.getByRole("button", { name: "Publicar nova versão" }).click()
    await expect(dialog.getByText("Escreva o texto do documento")).toBeVisible()

    // Emoji não existe na fonte do PDF: avisa em vez de trocar.
    const text = dialog.getByLabel("Texto do documento")
    await text.fill("1. DA INSCRIÇÃO\nBoa prova a todos os atletas 🏃")
    await dialog.getByRole("button", { name: "Baixar prévia" }).click()
    await expect(dialog.getByText("Tire estes caracteres, que não existem no PDF: 🏃")).toBeVisible({ timeout: 20_000 })

    await text.fill("1. DA INSCRIÇÃO\nA inscrição é pessoal.\n\n- Leve documento com foto\n- Chegue cedo")
    const [preview] = await Promise.all([page.waitForEvent("download"), dialog.getByRole("button", { name: "Baixar prévia" }).click()])
    expect(preview.suggestedFilename()).toBe("previa-documento.pdf")
    await expect(dialog).toBeVisible()

    await dialog.getByRole("button", { name: "Publicar nova versão" }).click()
    await expect(dialog).toBeHidden({ timeout: 20_000 })
    const item = page.getByRole("region", { name: "Regulamento" }).getByRole("listitem").filter({ hasText: titulo })
    await expect(item.getByText("v7.7", { exact: true })).toBeVisible()
    await expect(item.getByText(/SHA-256 [0-9a-f]{64}/)).toBeVisible()
  })

  test("publica o termo padrão do Vertex sem digitar URL nem hash", async ({ page }) => {
    test.slow()
    await loginAsAdmin(page)
    await page.goto("/admin/eventos/4/documentos")

    await page.getByRole("button", { name: "Nova versão: Termo de responsabilidade" }).click()
    const dialog = page.getByRole("dialog", { name: "Nova versão do documento" })
    await expect(dialog.getByText("Versão padrão do Vertex: Termo de Responsabilidade v1.2")).toBeVisible()
    await dialog.getByRole("button", { name: "Usar a versão padrão" }).click()
    await expect(dialog.getByLabel("Versão", { exact: true })).toHaveValue("1.2")
    await expect(dialog.getByLabel("URL do arquivo (PDF)")).toHaveValue(/\/documentos\/termo-de-responsabilidade-vertex-v1\.2\.pdf$/)
    await dialog.getByLabel("Vale a partir de").fill("2026-01-01T00:00")
    await dialog.getByRole("button", { name: "Publicar nova versão" }).click()
    await expect(dialog).toBeHidden({ timeout: 20_000 })

    const term = page.getByRole("region", { name: "Termo de responsabilidade" })
    await expect(term.getByRole("listitem").filter({ hasText: "v1.2" }).first()).toBeVisible()

    // O PDF é servido pelo próprio site.
    const pdf = await page.request.get("/documentos/termo-de-responsabilidade-vertex-v1.2.pdf")
    expect(pdf.ok()).toBe(true)
    expect(pdf.headers()["content-type"]).toContain("application/pdf")
  })

  test("exclui a versão sem aceite; a versão já aceita não tem o botão", async ({ page }) => {
    test.slow()
    const titulo = `Regulamento por engano ${uniqueSuffix()}`

    await loginAsAdmin(page)
    // Corrida 1: o seed tem inscrições que aceitaram o regulamento e o termo.
    await page.goto("/admin/eventos/1/documentos")
    await expect(page.getByRole("heading", { level: 1, name: "Documentos" })).toBeVisible()
    await expect(page.getByRole("button", { name: /Excluir versão/ })).toHaveCount(0)

    await page.goto("/admin/eventos/4/documentos")
    await page.getByRole("button", { name: "Nova versão: Regulamento" }).click()
    const dialog = page.getByRole("dialog", { name: "Nova versão do documento" })
    await dialog.getByLabel("Versão", { exact: true }).fill(`engano-${uniqueSuffix()}`)
    await dialog.getByLabel("Vale a partir de").fill("2026-01-01T00:00")
    await dialog.getByLabel("Título").fill(titulo)
    await dialog.getByRole("radio", { name: "Usar um PDF pronto" }).click()
    await dialog.getByLabel("URL do arquivo (PDF)").fill("https://cdn.example.com/engano.pdf")
    await dialog.getByLabel("Hash SHA-256 do arquivo").fill("cd".repeat(32))
    await dialog.getByRole("button", { name: "Publicar nova versão" }).click()
    await expect(dialog).toBeHidden({ timeout: 20_000 })

    const regulation = page.getByRole("region", { name: "Regulamento" })
    const item = regulation.getByRole("listitem").filter({ hasText: titulo })
    await expect(item).toBeVisible({ timeout: 20_000 })
    await item.getByRole("button", { name: /Excluir versão/ }).click()
    await expect(page.getByRole("heading", { name: "Excluir esta versão?" })).toBeVisible()
    await page.getByRole("button", { name: "Excluir", exact: true }).click()

    await expect(page.getByText("Versão excluída")).toBeVisible({ timeout: 20_000 })
    await expect(item).toHaveCount(0)
  })
})
