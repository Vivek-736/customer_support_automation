import { useEffect, useState } from "react"
import { Activity, AlertCircle, Bot, MailCheck, RefreshCw } from "lucide-react"
import { StatusBadge } from "@/components/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { api } from "@/lib/api"
import { formatDate, type SupportEvent } from "@/lib/types"

export function EventsPage() {
  const [events, setEvents] = useState<SupportEvent[]>([])
  const [selected, setSelected] = useState<SupportEvent | null>(null)
  const [checking, setChecking] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const data = await api<SupportEvent[]>("/events")
      setEvents(data)
      if (data.length > 0 && !selected) {
        setSelected(data[0])
      }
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
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            Total: <strong className="text-slate-900 dark:text-white">{events.length}</strong>
          </span>
          <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300">
            Processed: <strong>{processed}</strong>
          </span>
          {failed > 0 && (
            <span className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300">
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

      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Action / Section</TableHead>
              <TableHead>Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {events.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-sm text-slate-400">
                  {loading ? "Loading events..." : "No email events recorded yet."}
                </TableCell>
              </TableRow>
            ) : (
              events.map((event) => (
                <TableRow
                  key={event.id}
                  onClick={() => setSelected(event)}
                  data-state={event.id === selected?.id ? "selected" : undefined}
                  className="cursor-pointer"
                >
                  <TableCell className="font-mono text-xs text-slate-500 dark:text-slate-400">#{event.id}</TableCell>
                  <TableCell>
                    <StatusBadge status={event.status} />
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {event.result?.action && <Badge variant="default">{event.result.action}</Badge>}
                      {event.result?.section && <Badge variant="outline">{event.result.section}</Badge>}
                      {event.error && <span className="text-xs text-rose-600 dark:text-rose-400">Error</span>}
                      {!event.result?.action && !event.error && (
                        <span className="text-xs text-slate-400">{event.result?.reason ?? "—"}</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-slate-500 dark:text-slate-400">
                    {formatDate(event.created_at)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {selected ? (
          <Card className="h-fit">
            <CardHeader className="border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-base">Event #{selected.id}</CardTitle>
                  <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                    Gmail ID: {selected.gmail_message_id}
                  </p>
                </div>
                <StatusBadge status={selected.status} />
              </div>
              <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span>Attempts: {selected.attempts}</span>
                <span>Created: {formatDate(selected.created_at)}</span>
                {selected.processed_at && <span>Processed: {formatDate(selected.processed_at)}</span>}
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 pt-4">
              {selected.error && (
                <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span className="whitespace-pre-wrap">{selected.error}</span>
                </div>
              )}

              {selected.result ? (
                <>
                  <div className="flex flex-wrap gap-2">
                    {selected.result.action && <Badge variant="default">Action: {selected.result.action}</Badge>}
                    {selected.result.section && <Badge variant="outline">Section: {selected.result.section}</Badge>}
                    {selected.result.proposed_action && (
                      <Badge variant="warning">Proposed: {selected.result.proposed_action}</Badge>
                    )}
                  </div>

                  {selected.result.reason && (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                      <p className="mb-1 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                        AI Reasoning
                      </p>
                      <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        {selected.result.reason}
                      </p>
                    </div>
                  )}

                  {selected.result.reply && (
                    <div className="rounded-xl bg-blue-600 p-4 text-white shadow-xs dark:bg-blue-700">
                      <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-blue-100 uppercase">
                        <Bot className="h-3.5 w-3.5" />
                        AI Response Sent
                      </div>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{selected.result.reply}</p>
                    </div>
                  )}
                </>
              ) : (
                !selected.error && (
                  <p className="text-sm text-slate-400">No AI decision payload recorded for this event.</p>
                )
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="flex min-h-64 items-center justify-center border-dashed">
            <div className="flex flex-col items-center gap-2 p-6 text-center text-slate-400">
              <Activity className="h-8 w-8 text-blue-400" />
              <p className="text-sm">Select an event to inspect the AI decision and response.</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}