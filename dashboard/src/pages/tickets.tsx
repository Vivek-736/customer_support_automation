import { useEffect, useState } from "react"
import { AlertTriangle, Bot, Inbox, User } from "lucide-react"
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
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [filter, setFilter] = useState<"all" | "escalated" | "answered">("all")

  useEffect(() => {
    api<Ticket[]>("/tickets").then((data) => {
      setTickets(data)
      if (data.length > 0) {
        open(data[0])
      }
    })
  }, [])

  async function open(ticket: Ticket) {
    setSelected(ticket)
    setLoadingMessages(true)
    try {
      setMessages(await api<Message[]>(`/tickets/${ticket.id}/messages`))
    } finally {
      setLoadingMessages(false)
    }
  }

  const filtered = filter === "all" ? tickets : tickets.filter((t) => t.status === filter)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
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
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Showing {filtered.length} of {tickets.length} tickets
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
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
                  <TableCell className="max-w-48 truncate font-medium text-slate-900 dark:text-slate-100">
                    {ticket.subject || "(No subject)"}
                  </TableCell>
                  <TableCell className="max-w-40 truncate text-xs text-slate-500 dark:text-slate-400">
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
            <CardHeader className="border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-base">{selected.subject || "(No subject)"}</CardTitle>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {selected.customer_email} · Updated {formatDate(selected.updated_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {selected.category && <Badge variant="outline">{selected.category}</Badge>}
                  <StatusBadge status={selected.status} />
                </div>
              </div>
              {selected.proposed_action && (
                <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>
                    Proposed action: <strong className="font-semibold">{selected.proposed_action}</strong>
                  </span>
                </div>
              )}
            </CardHeader>
            <CardContent className="flex flex-col gap-3 pt-4">
              {loadingMessages ? (
                <p className="py-6 text-center text-sm text-slate-400">Loading conversation...</p>
              ) : messages.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">No messages found for this ticket.</p>
              ) : (
                messages.map((message) => {
                  const isOut = message.direction === "out"
                  return (
                    <div
                      key={message.id}
                      className={
                        isOut
                          ? "ml-6 rounded-xl bg-blue-600 p-4 text-white shadow-xs dark:bg-blue-700"
                          : "mr-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                      }
                    >
                      <div
                        className={`mb-2 flex items-center justify-between gap-2 text-xs ${
                          isOut ? "text-blue-100" : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5 font-semibold">
                          {isOut ? <Bot className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
                          {isOut ? "AI / Support Reply" : "Customer Email"} ({message.from_address})
                        </span>
                        <span>{formatDate(message.created_at)}</span>
                      </div>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.body}</p>
                    </div>
                  )
                })
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="flex min-h-64 items-center justify-center border-dashed">
            <div className="flex flex-col items-center gap-2 p-6 text-center text-slate-400">
              <Inbox className="h-8 w-8 text-blue-400" />
              <p className="text-sm">Select a ticket to read the received emails and AI responses.</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}