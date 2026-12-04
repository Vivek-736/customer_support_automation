import { useEffect, useState } from "react"
import { BookOpen, Check, Save } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { api } from "@/lib/api"
import type { Entry } from "@/lib/types"

export function KnowledgeBasePage() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    api<Entry[]>("/knowledge-base").then(setEntries)
  }, [])

  const sections = [...new Set(entries.map((entry) => entry.section))]
  const selectedEntry = entries.find((entry) => entry.id === selectedId) ?? null

  function select(entry: Entry) {
    setSelectedId(entry.id)
    setTitle(entry.title)
    setContent(entry.content)
    setSaved(false)
  }

  async function save() {
    if (selectedId === null) return
    setSaving(true)
    try {
      const updated = await api<Entry>(`/knowledge-base/${selectedId}`, {
        method: "PUT",
        body: JSON.stringify({ title, content }),
      })
      setEntries(entries.map((entry) => (entry.id === updated.id ? updated : entry)))
      setSaved(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <Card className="h-fit p-3">
        <nav className="flex flex-col gap-4">
          {sections.map((section) => (
            <div key={section}>
              <p className="mb-1.5 px-2 text-xs font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                {section}
              </p>
              <div className="flex flex-col gap-0.5">
                {entries
                  .filter((entry) => entry.section === section)
                  .map((entry) => (
                    <button
                      key={entry.id}
                      onClick={() => select(entry)}
                      className={`block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors ${
                        entry.id === selectedId
                          ? "bg-blue-600 font-medium text-white shadow-xs dark:bg-blue-500"
                          : "text-slate-700 hover:bg-blue-50 hover:text-blue-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                      }`}
                    >
                      {entry.title}
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </nav>
      </Card>

      {selectedEntry === null ? (
        <Card className="flex min-h-80 items-center justify-center border-dashed">
          <div className="flex flex-col items-center gap-2 p-6 text-center text-slate-400">
            <BookOpen className="h-8 w-8 text-blue-400" />
            <p className="text-sm">Select a knowledge base entry to view or edit it.</p>
          </div>
        </Card>
      ) : (
        <Card>
          <CardHeader className="flex-row items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base">Edit entry</CardTitle>
              <Badge variant="outline">{selectedEntry.section}</Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 pt-5">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="kb-title">Title</Label>
              <Input
                id="kb-title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  setSaved(false)
                }}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="kb-content">Content</Label>
              <Textarea
                id="kb-content"
                value={content}
                onChange={(e) => {
                  setContent(e.target.value)
                  setSaved(false)
                }}
                className="min-h-80 font-mono text-sm leading-relaxed"
              />
            </div>
            <div className="flex items-center gap-3">
              <Button onClick={save} disabled={saving}>
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save changes"}
              </Button>
              {saved && (
                <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                  <Check className="h-4 w-4" />
                  Saved
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}