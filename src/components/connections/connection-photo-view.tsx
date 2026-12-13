"use client"

import { AnimatePresence, motion, type PanInfo, type Variants } from "motion/react"
import Image from "next/image"

import type { ConnectionPhoto } from "@/types/connection-photo.interface"

interface ConnectionPhotoViewProps {
  photo: ConnectionPhoto
  /** 1 = veio da direita (próxima), -1 = veio da esquerda (anterior). */
  direction: number
  canNavigate: boolean
  onPrevious: () => void
  onNext: () => void
}

/** Distância (px) ou velocidade (px/s) do arrasto que troca a foto. */
const SWIPE_DISTANCE = 80
const SWIPE_VELOCITY = 500

const SLIDE: Variants = {
  enter: (direction: number) => ({ x: `${direction * 18}%`, opacity: 0, scale: 0.94, filter: "blur(8px)" }),
  center: { x: 0, opacity: 1, scale: 1, filter: "blur(0px)" },
  exit: (direction: number) => ({ x: `${direction * -18}%`, opacity: 0, scale: 0.94, filter: "blur(8px)" }),
}
const SLIDE_TRANSITION = { type: "spring", stiffness: 260, damping: 30, opacity: { duration: 0.25 } } as const

/**
 * Palco do lightbox: a foto inteira, que entra deslizando pelo lado da navegação (com leve zoom e desfoque).
 * Arrastar para os lados (toque ou mouse) troca a foto. Com movimento reduzido, o `MotionConfig` deixa só o fade.
 */
export function ConnectionPhotoView({ photo, direction, canNavigate, onPrevious, onNext }: ConnectionPhotoViewProps) {
  const handleDragEnd = (_event: unknown, { offset, velocity }: PanInfo) => {
    if (offset.x < -SWIPE_DISTANCE || velocity.x < -SWIPE_VELOCITY) onNext()
    else if (offset.x > SWIPE_DISTANCE || velocity.x > SWIPE_VELOCITY) onPrevious()
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={photo.src}
          custom={direction}
          variants={SLIDE}
          initial="enter"
          animate="center"
          exit="exit"
          transition={SLIDE_TRANSITION}
          drag={canNavigate ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.7}
          onDragEnd={handleDragEnd}
          className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
        >
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="100vw"
            priority
            draggable={false}
            className="pointer-events-none object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.55)] select-none"
          />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
