import { Badge } from "@/components/ui/badge"
import { statusLabels, type OrderStatus } from "@/lib/orders"
import { cn } from "cn"

const statusStyles: Record<OrderStatus, string> = {
  pending:
    "border-amber-500/25 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  confirmed: "border-sky-500/25 bg-sky-500/10 text-sky-800 dark:text-sky-300",
  shipped:
    "border-violet-500/25 bg-violet-500/10 text-violet-800 dark:text-violet-300",
  delivered:
    "border-emerald-500/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
  cancelled:
    "border-rose-500/25 bg-rose-500/10 text-rose-800 dark:text-rose-300",
}

export function StatusBadge({
  status,
  className,
}: {
  status: OrderStatus
  className?: string
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "h-6 rounded-full px-2.5 font-semibold",
        statusStyles[status],
        className
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {statusLabels[status]}
    </Badge>
  )
}
