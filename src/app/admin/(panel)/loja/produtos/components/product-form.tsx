"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Plus } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form"

import { saveProductAction } from "@/app/actions/admin-products"
import { ImageUploadField, PhotoPresetPicker } from "@/components/admin"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { PRODUCT_TYPE, PRODUCT_TYPE_LABEL } from "@/enums/product-type.enum"
import { useAdminFormSubmit } from "@/hooks/use-admin-form-submit"
import { slugify } from "@/lib/utils"
import { PLUS_SIZES } from "@/lib/utils/product-form-values"
import { applyShirtPreset, isPresetPhoto, SHIRT_PHOTO_PRESETS, type ShirtPhotoPreset } from "@/lib/utils/photo-presets"
import { productFormSchema, type ProductFormData, type ProductFormInput } from "@/lib/validations/product.schema"

import { VariantFieldRow } from "./variant-field-row"

interface ProductFormProps {
  defaultValues: ProductFormInput
  productId?: string
  /** `false` para papéis só de leitura: esconde o botão de salvar (a API também recusa com 403). */
  canManage?: boolean
}

const PRODUCT_TYPES = Object.values(PRODUCT_TYPE)

export function ProductForm({ defaultValues, productId, canManage = true }: ProductFormProps) {
  const router = useRouter()

  const form = useForm<ProductFormInput, unknown, ProductFormData>({
    resolver: zodResolver(productFormSchema),
    defaultValues,
  })
  const variants = useFieldArray({ control: form.control, name: "variants" })
  const variantsError = form.formState.errors.variants
  const [type, imageUrl, currentVariants] = useWatch({ control: form.control, name: ["type", "imageUrl", "variants"] })
  const missingPlusSizes = PLUS_SIZES.filter(({ label }) => !currentVariants.some((variant) => variant.label.trim().toUpperCase() === label))

  const [isUploading, setIsUploading] = useState(false)

  const selectShirtColor = (preset: ShirtPhotoPreset) => {
    const [name, slug, currentImage] = form.getValues(["name", "slug", "imageUrl"])
    const next = applyShirtPreset({ name, slug, imageUrl: currentImage }, preset)
    const options = { shouldDirty: true, shouldValidate: form.formState.isSubmitted }
    form.setValue("name", next.name, options)
    form.setValue("slug", next.slug, options)
    form.setValue("imageUrl", next.imageUrl, { shouldDirty: true, shouldValidate: true })
  }

  const { onSubmit, isBusy } = useAdminFormSubmit(form, {
    // Envia os valores crus do formulário (com id e originalStock dos tamanhos salvos): o servidor valida e converte de novo.
    submit: (values) => saveProductAction(values, productId),
    defaults: defaultValues,
    errorTitle: "Não foi possível salvar o produto",
    // Volta para a lista (a transição segura o "Salvando..." até a nova página).
    refreshOnSuccess: false,
    onSuccess: () => router.push("/admin/loja/produtos"),
  })

  return (
    <form method="post"
      onSubmit={onSubmit}
      noValidate
      className="flex max-w-2xl flex-col gap-8"
      aria-label="Produto"
    >
      <FieldGroup>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="product-name">Nome</FieldLabel>
              <Input
                {...field}
                id="product-name"
                aria-invalid={fieldState.invalid}
                aria-describedby={fieldState.invalid ? "product-name-error" : undefined}
                onBlur={() => {
                  field.onBlur()
                  if (!form.getValues("slug")) form.setValue("slug", slugify(field.value), { shouldValidate: true })
                }}
              />
              <FieldError id="product-name-error" errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="slug"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="product-slug">Endereço (slug)</FieldLabel>
              <Input
                {...field}
                id="product-slug"
                aria-invalid={fieldState.invalid}
                aria-describedby={fieldState.invalid ? "product-slug-error" : undefined}
              />
              <FieldError id="product-slug-error" errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="type"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="product-type">Tipo</FieldLabel>
              <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  ref={field.ref}
                  id="product-type"
                  onBlur={field.onBlur}
                  aria-invalid={fieldState.invalid}
                  aria-describedby={fieldState.invalid ? "product-type-error" : undefined}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRODUCT_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {PRODUCT_TYPE_LABEL[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError id="product-type-error" errors={[fieldState.error]} />
            </Field>
          )}
        />
        {canManage && type === PRODUCT_TYPE.SHIRT && (
          <PhotoPresetPicker
            legend="Cor da camisa"
            description="Escolha a cor para usar a foto pronta do Vertex. Para outra, use Enviar foto."
            presets={SHIRT_PHOTO_PRESETS}
            isSelected={(preset) => isPresetPhoto(imageUrl ?? "", preset)}
            onSelect={selectShirtColor}
          />
        )}
        <Controller
          name="price"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="product-price">Preço (R$)</FieldLabel>
              <Input
                {...field}
                id="product-price"
                inputMode="decimal"
                placeholder="89,90"
                aria-invalid={fieldState.invalid}
                aria-describedby={fieldState.invalid ? "product-price-error" : undefined}
              />
              <FieldError id="product-price-error" errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="description"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="product-description">Descrição</FieldLabel>
              <Textarea
                {...field}
                id="product-description"
                rows={4}
                aria-invalid={fieldState.invalid}
                aria-describedby={fieldState.invalid ? "product-description-error" : undefined}
              />
              <FieldError id="product-description-error" errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="pickupInfo"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="product-pickup">Local e horário de retirada</FieldLabel>
              <Textarea
                {...field}
                id="product-pickup"
                rows={2}
                aria-invalid={fieldState.invalid}
                aria-describedby={fieldState.invalid ? "product-pickup-error" : undefined}
              />
              <FieldError id="product-pickup-error" errors={[fieldState.error]} />
            </Field>
          )}
        />
        <ImageUploadField
          kind="produtos"
          label="Foto do produto"
          emptyText="Sem foto: o site mostra o símbolo da marca."
          fit="contain"
          value={imageUrl ?? ""}
          onChange={(url) => form.setValue("imageUrl", url, { shouldDirty: true, shouldValidate: true })}
          onUploadingChange={setIsUploading}
          disabled={!canManage || isBusy}
        />
        <Controller
          name="imageUrl"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="product-image">Ou cole o endereço da foto (opcional)</FieldLabel>
              <Input
                {...field}
                id="product-image"
                inputMode="url"
                placeholder="/store/camisa.jpeg"
                aria-invalid={fieldState.invalid}
                aria-describedby={fieldState.invalid ? "product-image-error" : "product-image-description"}
              />
              <FieldDescription id="product-image-description">
                Caminho de um arquivo do site (pasta public, ex.: /store/camisa.jpeg) ou endereço https://. Vazio = sem foto.
              </FieldDescription>
              <FieldError id="product-image-error" errors={[fieldState.error]} />
            </Field>
          )}
        />
      </FieldGroup>

      <FieldSet>
        <FieldLegend>Tamanhos, estoque e preço</FieldLegend>
        <FieldDescription>
          Deixe o preço do tamanho em branco para usar o preço do produto. Preencha só nos que custam diferente, como XG1 e XG2.
        </FieldDescription>
        <ul className="flex flex-col gap-3">
          {variants.fields.map((variant, index) => (
            <VariantFieldRow
              key={variant.id}
              control={form.control}
              index={index}
              // Só tamanhos novos (sem id salvo) podem ser removidos; os salvos vêm primeiro e não mudam de posição.
              canRemove={!defaultValues.variants[index]?.id && variants.fields.length > 1}
              onRemove={() => variants.remove(index)}
            />
          ))}
        </ul>
        <FieldError errors={[variantsError?.root, variantsError]} />
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => variants.append({ label: "", stock: "0", price: "" })}>
            <Plus /> Adicionar tamanho
          </Button>
          {type === PRODUCT_TYPE.SHIRT && missingPlusSizes.length > 0 && (
            <Button type="button" variant="outline" onClick={() => variants.append(missingPlusSizes, { shouldFocus: false })}>
              <Plus /> Adicionar {missingPlusSizes.map(({ label }) => label).join(" e ")}
            </Button>
          )}
        </div>
      </FieldSet>

      <FieldGroup>
        <Controller
          name="isActive"
          control={form.control}
          render={({ field }) => (
            <Field orientation="horizontal">
              <Checkbox
                ref={field.ref}
                id="product-active"
                name={field.name}
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                onBlur={field.onBlur}
              />
              <FieldLabel htmlFor="product-active" className="font-normal">
                Ativo (visível na loja)
              </FieldLabel>
            </Field>
          )}
        />
        <Controller
          name="isFeatured"
          control={form.control}
          render={({ field }) => (
            <Field orientation="horizontal">
              <Checkbox
                ref={field.ref}
                id="product-featured"
                name={field.name}
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                onBlur={field.onBlur}
              />
              <FieldLabel htmlFor="product-featured" className="font-normal">
                Destaque na home
              </FieldLabel>
            </Field>
          )}
        />
      </FieldGroup>

      {canManage && (
        <Button type="submit" size="xl" disabled={isBusy || isUploading} className="w-fit">
          {isBusy ? "Salvando..." : "Salvar produto"}
        </Button>
      )}
    </form>
  )
}
