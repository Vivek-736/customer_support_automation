import { Badge } from "@/components/ui/badge"

export function StatusBadge({ status }: { status: string }) {
  const variant =
    status === "failed"
      ? "danger"
      : status === "escalated" || status === "processing"
        ? "warning"
        : status === "answered" || status === "processed"
          ? "success"
          : "outline"

  return <Badge variant={variant}>{status}</Badge>
}