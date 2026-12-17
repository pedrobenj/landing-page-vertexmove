import Image from "next/image"

import { cn } from "@/lib/utils"
import type { AboutPhoto } from "@/types/about-photo.interface"

interface AboutTeamPhotoProps {
  photo: AboutPhoto
}

/** Foto com legenda na página "O Vertex" (equipe em "Quem somos", Fábio e Ellen em "Quem puxa a subida"). */
export function AboutTeamPhoto({ photo }: AboutTeamPhotoProps) {
  return (
    <figure className="flex flex-col gap-3">
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border bg-muted shadow-sm",
          photo.landscape ? "aspect-[4/3] lg:aspect-[16/9]" : "aspect-[3/4]",
        )}
      >
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes={photo.landscape ? "(min-width: 1280px) 1120px, 100vw" : "(min-width: 1024px) 40vw, (min-width: 640px) 70vw, 100vw"}
          className={cn("object-cover", photo.landscape && "object-[50%_85%]")}
        />
      </div>
      <figcaption
        className={photo.landscape ? "text-center font-heading text-lg font-bold text-brand-navy sm:text-xl" : "text-sm text-muted-foreground"}
      >
        {photo.caption}
      </figcaption>
    </figure>
  )
}
