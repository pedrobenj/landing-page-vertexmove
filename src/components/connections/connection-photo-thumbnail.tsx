"use client"

import { motion } from "motion/react"
import Image from "next/image"

import { cn } from "@/lib/utils"
import type { ConnectionPhoto } from "@/types/connection-photo.interface"

interface ConnectionPhotoThumbnailProps {
  photo: ConnectionPhoto
  position: number
  isActive: boolean
  onSelect: () => void
}

/** Miniatura da faixa do lightbox; a moldura verde desliza até a foto ativa (`layoutId`). */
export function ConnectionPhotoThumbnail({ photo, position, isActive, onSelect }: ConnectionPhotoThumbnailProps) {
  return (
    <li className="shrink-0">
      <button
        type="button"
        onClick={onSelect}
        aria-label={`Ir para a foto ${position}`}
        aria-current={isActive ? "true" : undefined}
        className={cn(
          "relative block size-14 overflow-hidden rounded-lg transition-[opacity,scale] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green sm:size-16",
          isActive ? "scale-100 opacity-100" : "scale-90 opacity-45 hover:scale-95 hover:opacity-80",
        )}
      >
        <Image
          src={photo.src}
          alt=""
          fill
          sizes="64px"
          className="object-cover"
          style={photo.objectPosition ? { objectPosition: photo.objectPosition } : undefined}
        />
        {isActive && (
          <motion.span
            layoutId="connection-photo-thumbnail-ring"
            aria-hidden="true"
            className="absolute inset-0 rounded-lg ring-2 ring-brand-green ring-inset"
            transition={{ type: "spring", stiffness: 400, damping: 34 }}
          />
        )}
      </button>
    </li>
  )
}
