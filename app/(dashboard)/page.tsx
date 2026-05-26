import Link from "next/link"

const quickLinks = [
  { title: "Prompt Volumes", href: "/prompt-volumes/overview" },
  { title: "Answer Engine Insights", href: "/answer-engine-insights/overview" },
  { title: "Agent Enhance", href: "/agent-enhance/overview" },
  { title: "Agent Analytics", href: "/agent-analytics/overview" },
]

export default function DashboardHomePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Workspace Home</h1>
        <p className="text-sm text-muted-foreground">
          Select a module from the sidebar or jump in using quick links.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {quickLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-lg border bg-card p-4 hover:bg-accent"
          >
            <p className="font-medium">{item.title}</p>
            <p className="text-sm text-muted-foreground">{item.href}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
