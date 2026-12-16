import { Check } from "lucide-react"
import Image from "next/image"

import { cn } from "@/lib/utils"
import type { PhotoPreset } from "@/lib/utils/photo-presets"

interface PhotoPresetOptionProps {
  preset: PhotoPreset
  isSelected: boolean
  onSelect: () => void
}

/** Miniatura de uma foto pronta, com o nome embaixo; marcada quando é a foto do formulário. */
export function PhotoPresetOption({ preset, isSelected, onSelect }: PhotoPresetOptionProps) {
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={isSelected}
        className={cn(
          "relative flex w-full flex-col overflow-hidden rounded-xl border bg-white text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green disabled:opacity-50",
          isSelected ? "border-brand-navy ring-1 ring-brand-navy" : "hover:border-brand-navy/50",
        )}
      >
        <span className="relative block aspect-[4/3] w-full">
          <Image src={preset.path} alt="" fill sizes="(min-width: 640px) 220px, 50vw" className="object-contain" />
        </span>
        <span className="border-t px-3 py-2 text-sm font-semibold text-brand-navy">{preset.label}</span>
        {isSelected && (
          <span aria-hidden="true" className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-brand-navy text-white">
            <Check className="size-4" />
          </span>
        )}
      </button>
    </li>
  )
}
