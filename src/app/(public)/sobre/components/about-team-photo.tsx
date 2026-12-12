import Image from "next/image"

import type { AboutPhoto } from "@/types/about-photo.interface"

interface AboutTeamPhotoProps {
  photo: AboutPhoto
}

/** Foto vertical com legenda na página "O Vertex" (coordenação em "Quem somos", Fábio e Ellen em "Quem puxa a subida"). */
export function AboutTeamPhoto({ photo }: AboutTeamPhotoProps) {
  return (
    <figure className="flex flex-col gap-3">
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border bg-muted shadow-sm">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes="(min-width: 1024px) 40vw, (min-width: 640px) 70vw, 100vw"
          className="object-cover"
        />
      </div>
      <figcaption className="text-sm text-muted-foreground">{photo.caption}</figcaption>
    </figure>
  )
}
