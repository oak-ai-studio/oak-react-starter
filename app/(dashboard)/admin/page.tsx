import Link from "next/link"

export default function AdminPage() {
  return (
    <section className="space-y-4">
      <h1 className="text-xl font-semibold">Admin Console</h1>
      <p className="text-sm text-muted-foreground">
        Platform-level configuration and operator management area.
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        <Link href="/admin/users" className="rounded-lg border bg-card p-4 hover:bg-accent/30">
          <p className="font-medium">Users</p>
          <p className="text-sm text-muted-foreground">
            Manage users, roles, status, and brand limits.
          </p>
        </Link>
        <Link href="/admin/permissions" className="rounded-lg border bg-card p-4 hover:bg-accent/30">
          <p className="font-medium">Permissions</p>
          <p className="text-sm text-muted-foreground">
            Manage distributor-to-user brand permissions.
          </p>
        </Link>
      </div>
    </section>
  )
}
