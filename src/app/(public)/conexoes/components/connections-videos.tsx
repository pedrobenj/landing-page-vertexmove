import { getConnectionVideos } from "@/server/content/connections"

import { ConnectionVideoItem } from "./connection-video-item"

/** Lado a lado a partir do `sm`; no celular, um carrossel de deslizar (como os Reels). */
const VIDEO_SLOTS = 3

/** Três vídeos verticais de uma Conexões, abaixo dos blocos de "Mais que um treino". */
export function ConnectionsVideos() {
  const videos = getConnectionVideos().slice(0, VIDEO_SLOTS)
  const slots = videos.length > 0 ? videos : Array.from({ length: VIDEO_SLOTS }, () => null)

  return (
    <div className="flex flex-col gap-4">
      <h3 id="conexoes-videos-title" className="font-heading text-2xl font-black text-brand-navy-deep sm:text-3xl">
        Uma Conexões por dentro
      </h3>
      <ul
        aria-labelledby="conexoes-videos-title"
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0"
      >
        {slots.map((video, index) => (
          <ConnectionVideoItem key={video?.src ?? `placeholder-${index}`} video={video} />
        ))}
      </ul>
    </div>
  )
}
