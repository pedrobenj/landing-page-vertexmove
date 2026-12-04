import { BrandCover } from "@/components/brand"
import type { ConnectionVideo } from "@/types/connection-video.interface"

interface ConnectionVideoItemProps {
  /** `null` = espaço reservado enquanto os vídeos não chegam. */
  video: ConnectionVideo | null
}

const SLOT_CLASS = "w-[72%] shrink-0 snap-center sm:w-auto"
const FRAME_CLASS = "relative aspect-[9/16] w-full overflow-hidden rounded-2xl bg-brand-navy-deep shadow-sm"

/** Vídeo vertical (formato Reels) com título e legenda. Só toca quando a pessoa dá play (sem autoplay). */
export function ConnectionVideoItem({ video }: ConnectionVideoItemProps) {
  if (!video) {
    return (
      <li className={SLOT_CLASS}>
        <div className={FRAME_CLASS}>
          <BrandCover className="absolute inset-0" />
          <span className="absolute inset-x-0 bottom-4 text-center text-xs font-bold uppercase tracking-widest text-white/70">
            Vídeo em breve
          </span>
        </div>
      </li>
    )
  }

  return (
    <li className={SLOT_CLASS}>
      <figure className="flex flex-col gap-3">
        <div className={FRAME_CLASS}>
          <video
            src={video.src}
            poster={video.poster}
            controls
            playsInline
            preload="metadata"
            aria-label={video.title}
            className="absolute inset-0 size-full object-cover"
          />
        </div>
        <figcaption className="flex flex-col gap-1">
          <span className="font-heading text-base font-bold text-brand-navy-deep">{video.title}</span>
          <span className="text-sm text-muted-foreground">{video.description}</span>
        </figcaption>
      </figure>
    </li>
  )
}
