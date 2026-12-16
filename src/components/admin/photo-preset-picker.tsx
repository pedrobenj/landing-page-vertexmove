import { FieldDescription, FieldLegend, FieldSet } from "@/components/ui/field"
import type { PhotoPreset } from "@/lib/utils/photo-presets"

import { PhotoPresetOption } from "./photo-preset-option"

interface PhotoPresetPickerProps<T extends PhotoPreset> {
  legend: string
  description: string
  presets: readonly T[]
  isSelected: (preset: T) => boolean
  onSelect: (preset: T) => void
}

/** Grade de fotos prontas do Vertex para o admin escolher pela imagem, sem digitar endereço. */
export function PhotoPresetPicker<T extends PhotoPreset>({ legend, description, presets, isSelected, onSelect }: PhotoPresetPickerProps<T>) {
  return (
    <FieldSet>
      <FieldLegend>{legend}</FieldLegend>
      <FieldDescription>{description}</FieldDescription>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {presets.map((preset) => (
          <PhotoPresetOption key={preset.path} preset={preset} isSelected={isSelected(preset)} onSelect={() => onSelect(preset)} />
        ))}
      </ul>
    </FieldSet>
  )
}
