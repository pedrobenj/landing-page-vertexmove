"use client"

import type { KeyboardEvent, ReactNode } from "react"

import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer"
import { useCloseOnRouteChange } from "@/hooks/use-close-on-route-change"
import { useIsDesktop } from "@/hooks/use-media-query"
import { cycleIndex } from "@/lib/utils"
import type { ConnectionPhoto } from "@/types/connection-photo.interface"

import { ConnectionPhotoView } from "./connection-photo-view"

interface ConnectionPhotoViewerProps {
  photos: ConnectionPhoto[]
  /** Foto aberta; `null` = fechado. */
  openIndex: number | null
  onIndexChange: (index: number | null) => void
  /** Devolve o foco à foto clicada (sem `DialogTrigger`, o Radix não sabe qual era). */
  onCloseFocus: () => void
}

const TITLE_CLASS = "text-xs font-bold uppercase tracking-widest text-brand-green-text"
const DESCRIPTION_CLASS = "text-base text-foreground"

/**
 * Foto das Conexões ampliada, com a descrição: Dialog no desktop (setas do teclado trocam a foto),
 * Drawer no mobile. Fecha na troca de rota; ao fechar, o foco volta para a foto clicada.
 */
export function ConnectionPhotoViewer({ photos, openIndex, onIndexChange, onCloseFocus }: ConnectionPhotoViewerProps) {
  const isDesktop = useIsDesktop()
  const isOpen = openIndex !== null
  useCloseOnRouteChange(() => onIndexChange(null), isOpen)

  const photo = openIndex === null ? null : photos[openIndex]
  const total = photos.length
  const show = (delta: number) => openIndex !== null && onIndexChange(cycleIndex(openIndex, delta, total))
  const handleOpenChange = (open: boolean) => {
    if (!open) onIndexChange(null)
  }
  const handleCloseAutoFocus = (event: Event) => {
    event.preventDefault()
    onCloseFocus()
  }
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") show(-1)
    if (event.key === "ArrowRight") show(1)
  }

  const position = (openIndex ?? 0) + 1
  const titleText = `Conexões · Foto ${position} de ${total}`
  const view = (title: ReactNode, description: ReactNode) =>
    photo && (
      <ConnectionPhotoView
        photo={photo}
        position={position}
        total={total}
        onPrevious={() => show(-1)}
        onNext={() => show(1)}
        title={title}
        description={description}
      />
    )

  if (isDesktop) {
    return (
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent
          className="pt-12 sm:max-w-3xl"
          showCloseButton={false}
          onKeyDown={handleKeyDown}
          onCloseAutoFocus={handleCloseAutoFocus}
        >
          <DialogClose asChild>
            <Button type="button" variant="ghost" size="icon-sm" className="absolute top-2 right-2" aria-label="Fechar foto">
              <X aria-hidden="true" />
            </Button>
          </DialogClose>
          {view(
            <DialogTitle className={TITLE_CLASS}>{titleText}</DialogTitle>,
            <DialogDescription className={DESCRIPTION_CLASS}>{photo?.description}</DialogDescription>,
          )}
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Drawer open={isOpen} onOpenChange={handleOpenChange}>
      <DrawerContent onCloseAutoFocus={handleCloseAutoFocus}>
        <div className="max-h-[85vh] overflow-y-auto p-4">
          {view(
            <DrawerTitle className={TITLE_CLASS}>{titleText}</DrawerTitle>,
            <DrawerDescription className={DESCRIPTION_CLASS}>{photo?.description}</DrawerDescription>,
          )}
        </div>
      </DrawerContent>
    </Drawer>
  )
}
