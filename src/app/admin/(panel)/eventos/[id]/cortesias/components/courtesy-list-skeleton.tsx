import { Skeleton } from "@/components/ui/skeleton"

export function CourtesyListSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Carregando códigos de cortesia" className="grid gap-4 md:grid-cols-2">
      <Skeleton className="h-44 w-full rounded-2xl" />
      <Skeleton className="h-44 w-full rounded-2xl" />
    </div>
  )
}
