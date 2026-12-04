import { useEffect, useState } from "react"
import { MailCheck, RefreshCw } from "lucide-react"
import { StatusBadge } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { api } from "@/lib/api"
import { formatDate, type SupportEvent } from "@/lib/types"

export function EventsPage() {
  const [events, setEvents] = useState<SupportEvent[]>([])
  const [checking, setChecking] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    try {
      setEvents(await api<SupportEvent[]>("/events"))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function checkInbox() {
    setChecking(true)
    try {
      await api("/poll", { method: "POST" })
      await load()
    } finally {
      setChecking(false)
    }
  }

  const processed = events.filter((e) => e.status === "processed").length
  const failed = events.filter((e) => e.status === "failed").length

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-600">
            Total: <strong className="text-slate-900">{events.length}</strong>
          </span>
          <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-emerald-700">
            Processed: <strong>{processed}</strong>
          </span>
          {failed > 0 && (
            <span className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-rose-700">
              Failed: <strong>{failed}</strong>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button onClick={checkInbox} disabled={checking}>
            <MailCheck className="h-4 w-4" />
            {checking ? "Checking..." : "Check inbox now"}
          </Button>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Attempts</TableHead>
            <TableHead>Error</TableHead>
            <TableHead>Created</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {events.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="py-10 text-center text-sm text-slate-400">
                {loading ? "Loading events..." : "No email events recorded yet."}
              </TableCell>
            </TableRow>
          ) : (
            events.map((event) => (
              <TableRow key={event.id}>
                <TableCell className="font-mono text-xs text-slate-500">#{event.id}</TableCell>
                <TableCell>
                  <StatusBadge status={event.status} />
                </TableCell>
                <TableCell>{event.attempts}</TableCell>
                <TableCell className="max-w-xs truncate text-rose-600" title={event.error ?? undefined}>
                  {event.error || "—"}
                </TableCell>
                <TableCell className="text-xs text-slate-500">{formatDate(event.created_at)}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}