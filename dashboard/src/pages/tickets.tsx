import { useEffect, useState } from "react"
import { AlertTriangle, Inbox } from "lucide-react"
import { StatusBadge } from "@/components/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { api } from "@/lib/api"
import { formatDate, type Message, type Ticket } from "@/lib/types"

export function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [selected, setSelected] = useState<Ticket | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [filter, setFilter] = useState<"all" | "escalated" | "answered">("all")

  useEffect(() => {
    api<Ticket[]>("/tickets").then(setTickets)
  }, [])

  async function open(ticket: Ticket) {
    setSelected(ticket)
    setMessages(await api<Message[]>(`/tickets/${ticket.id}/messages`))
  }

  const filtered = filter === "all" ? tickets : tickets.filter((t) => t.status === filter)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {(["all", "escalated", "answered"] as const).map((status) => (
          <Button
            key={status}
            size="sm"
            variant={filter === status ? "default" : "outline"}
            onClick={() => setFilter(status)}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Subject</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-sm text-slate-400">
                  No tickets match this filter.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((ticket) => (
                <TableRow
                  key={ticket.id}
                  onClick={() => open(ticket)}
                  data-state={ticket.id === selected?.id ? "selected" : undefined}
                  className="cursor-pointer"
                >
                  <TableCell className="max-w-48 truncate font-medium text-slate-900">
                    {ticket.subject || "(No subject)"}
                  </TableCell>
                  <TableCell className="max-w-40 truncate text-xs text-slate-500">
                    {ticket.customer_email}
                  </TableCell>
                  <TableCell>
                    {ticket.category ? <Badge variant="outline">{ticket.category}</Badge> : "—"}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={ticket.status} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {selected ? (
          <Card className="h-fit">
            <CardHeader className="border-b border-slate-100 pb-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-base">{selected.subject || "(No subject)"}</CardTitle>
                  <p className="mt-1 text-xs text-slate-500">{selected.customer_email}</p>
                </div>
                <StatusBadge status={selected.status} />
              </div>
              {selected.proposed_action && (
                <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>
                    Proposed action: <strong className="font-semibold">{selected.proposed_action}</strong>
                  </span>
                </div>
              )}
            </CardHeader>
            <CardContent className="flex flex-col gap-3 pt-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={
                    message.direction === "out"
                      ? "ml-8 rounded-xl bg-blue-600 p-3.5 text-white shadow-xs"
                      : "mr-8 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-slate-800"
                  }
                >
                  <p
                    className={`mb-1.5 text-xs ${
                      message.direction === "out" ? "text-blue-100" : "text-slate-500"
                    }`}
                  >
                    {message.from_address} · {formatDate(message.created_at)}
                  </p>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.body}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        ) : (
          <Card className="flex min-h-64 items-center justify-center border-dashed">
            <div className="flex flex-col items-center gap-2 p-6 text-center text-slate-400">
              <Inbox className="h-8 w-8 text-blue-300" />
              <p className="text-sm">Select a ticket to read the conversation.</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}