"use client"

import { useEffect, useRef, useState, type KeyboardEvent } from "react"

import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { Dialog as DialogPrimitive } from "radix-ui"

import { useCloseOnRouteChange } from "@/hooks/use-close-on-route-change"
import { cn, cycleIndex } from "@/lib/utils"
import type { ConnectionPhoto } from "@/types/connection-photo.interface"

import { ConnectionPhotoThumbnail } from "./connection-photo-thumbnail"
import { ConnectionPhotoView } from "./connection-photo-view"

interface ConnectionPhotoViewerProps {
  photos: ConnectionPhoto[]
  /** Foto aberta; `null` = fechado. */
  openIndex: number | null
  onIndexChange: (index: number | null) => void
  /** Devolve o foco à foto clicada (sem `DialogTrigger`, o Radix não sabe qual era). */
  onCloseFocus: () => void
}

const GLASS_BUTTON_CLASS =
  "flex items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition-[background-color,scale] duration-200 hover:bg-white/20 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
const NAV_BUTTON_CLASS = cn(GLASS_BUTTON_CLASS, "absolute top-1/2 z-10 size-11 -translate-y-1/2 sm:size-14")
const CAPTION_MOTION = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.25, ease: "easeOut" },
} as const

/**
 * Lightbox das fotos das Conexões, em tela cheia no desktop e no celular: fundo navy desfocado, a foto desliza
 * pelo lado da navegação (setas, teclado ←/→, arrastar ou miniaturas), a legenda sobe junto e a moldura das
 * miniaturas acompanha a foto ativa. Fecha na troca de rota; ao fechar, o foco volta para a foto clicada.
 */
export function ConnectionPhotoViewer({ photos, openIndex, onIndexChange, onCloseFocus }: ConnectionPhotoViewerProps) {
  const [direction, setDirection] = useState(1)
  const thumbnailsRef = useRef<HTMLUListElement | null>(null)
  const isOpen = openIndex !== null
  useCloseOnRouteChange(() => onIndexChange(null), isOpen)

  useEffect(() => {
    thumbnailsRef.current
      ?.querySelector("[aria-current]")
      ?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" })
  }, [openIndex])

  const photo = openIndex === null ? null : photos[openIndex]
  const total = photos.length
  const canNavigate = total > 1
  const goTo = (index: number, delta: number) => {
    setDirection(delta >= 0 ? 1 : -1)
    onIndexChange(index)
  }
  const show = (delta: number) => openIndex !== null && goTo(cycleIndex(openIndex, delta, total), delta)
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

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={handleOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-brand-navy-deep/90 backdrop-blur-xl duration-300 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <DialogPrimitive.Content
          onKeyDown={handleKeyDown}
          onCloseAutoFocus={handleCloseAutoFocus}
          className="fixed inset-0 z-50 flex flex-col text-white outline-none duration-300 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
        >
          <header className="flex items-center justify-between gap-4 px-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8 sm:pt-6">
            <DialogPrimitive.Title className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold tracking-widest text-white uppercase tabular-nums backdrop-blur-md">
              {`Conexões · Foto ${position} de ${total}`}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close className={cn(GLASS_BUTTON_CLASS, "size-11")} aria-label="Fechar foto">
              <X aria-hidden="true" className="size-5" />
            </DialogPrimitive.Close>
          </header>

          {canNavigate && (
            <div aria-hidden="true" className="mx-4 mt-4 h-0.5 overflow-hidden rounded-full bg-white/10 sm:mx-8">
              <motion.div
                className="h-full origin-left rounded-full bg-brand-green"
                animate={{ scaleX: position / total }}
                transition={{ type: "spring", stiffness: 200, damping: 30 }}
              />
            </div>
          )}

          <div className="relative min-h-0 flex-1 px-2 py-4 sm:px-24 sm:py-6">
            {photo && (
              <ConnectionPhotoView
                photo={photo}
                direction={direction}
                canNavigate={canNavigate}
                onPrevious={() => show(-1)}
                onNext={() => show(1)}
              />
            )}
            {canNavigate && (
              <>
                <button type="button" onClick={() => show(-1)} aria-label="Foto anterior" className={cn(NAV_BUTTON_CLASS, "left-3 sm:left-6")}>
                  <ChevronLeft aria-hidden="true" className="size-6" />
                </button>
                <button type="button" onClick={() => show(1)} aria-label="Próxima foto" className={cn(NAV_BUTTON_CLASS, "right-3 sm:right-6")}>
                  <ChevronRight aria-hidden="true" className="size-6" />
                </button>
              </>
            )}
          </div>

          <footer className="flex flex-col items-center gap-4 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8 sm:pb-6">
            <DialogPrimitive.Description className="min-h-12 max-w-2xl text-center text-sm leading-relaxed text-white/85 sm:text-base">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={photo?.src} className="block" {...CAPTION_MOTION}>
                  {photo?.description}
                </motion.span>
              </AnimatePresence>
            </DialogPrimitive.Description>
            {canNavigate && (
              <ul ref={thumbnailsRef} aria-label="Miniaturas" className="flex max-w-full gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none]">
                {photos.map((item, index) => (
                  <ConnectionPhotoThumbnail
                    key={item.src}
                    photo={item}
                    position={index + 1}
                    isActive={index === openIndex}
                    onSelect={() => openIndex !== null && index !== openIndex && goTo(index, index - openIndex)}
                  />
                ))}
              </ul>
            )}
            <p className="sr-only" aria-live="polite">{`Foto ${position} de ${total}`}</p>
          </footer>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
