import { useState } from "react"
import { Activity, BookOpen, LogOut, MessageSquare } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { isLoggedIn, logout } from "@/lib/api"
import { EventsPage } from "@/pages/events"
import { KnowledgeBasePage } from "@/pages/knowledge-base"
import { LoginPage } from "@/pages/login"
import { TicketsPage } from "@/pages/tickets"

export default function App() {
  const [loggedIn, setLoggedIn] = useState(isLoggedIn())

  if (!loggedIn) {
    return <LoginPage onLogin={() => setLoggedIn(true)} />
  }

  function logOut() {
    logout()
    setLoggedIn(false)
  }

  return (
    <div className="min-h-svh bg-slate-50 dark:bg-slate-950">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-3">
            <img src="/logo.svg" alt="Harbor & Pine" className="h-9 w-9 rounded-lg shadow-xs" />
            <div>
              <h1 className="text-base font-bold tracking-tight leading-tight text-slate-900 dark:text-slate-100">
                Harbor &amp; Pine Support
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">AI Customer Support Admin</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="outline" size="sm" onClick={logOut}>
              <LogOut className="h-3.5 w-3.5" />
              Log out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-6">
        <Tabs defaultValue="events">
          <TabsList>
            <TabsTrigger value="events">
              <Activity className="h-4 w-4" />
              Events
            </TabsTrigger>
            <TabsTrigger value="tickets">
              <MessageSquare className="h-4 w-4" />
              Tickets
            </TabsTrigger>
            <TabsTrigger value="knowledge-base">
              <BookOpen className="h-4 w-4" />
              Knowledge base
            </TabsTrigger>
          </TabsList>
          <TabsContent value="events">
            <EventsPage />
          </TabsContent>
          <TabsContent value="tickets">
            <TicketsPage />
          </TabsContent>
          <TabsContent value="knowledge-base">
            <KnowledgeBasePage />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}