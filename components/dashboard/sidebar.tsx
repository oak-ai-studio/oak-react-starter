import Link from "next/link"
import type { ReactNode } from "react"

type SidebarItem = {
  title: string
  href: string
  children?: Array<{ title: string; href: string }>
}

export function DashboardSidebar({
  items,
  pathname,
  brandSwitcher,
  userEmail,
  userRole,
  logoutAction,
}: {
  items: SidebarItem[]
  pathname: string
  brandSwitcher: ReactNode
  userEmail: string
  userRole: string
  logoutAction: (formData: FormData) => void | Promise<void>
}) {
  return (
    <aside className="flex w-72 shrink-0 flex-col border-r bg-sidebar p-4">
      <div className="mb-4 px-2">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          OAK AEO
        </p>
        <h2 className="text-lg font-semibold">Dashboard</h2>
      </div>
      <div className="mb-4 px-2">{brandSwitcher}</div>
      <nav className="flex-1 space-y-4 overflow-auto">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/")
          return (
            <div key={item.href} className="space-y-2">
              <Link
                href={item.href}
                className={`block rounded-md px-3 py-2 text-sm font-medium ${
                  active
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "hover:bg-sidebar-accent"
                }`}
              >
                {item.title}
              </Link>
              {item.children && item.children.length > 0 ? (
                <div className="space-y-1 pl-3">
                  {item.children.map((child) => {
                    const childActive = pathname === child.href
                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={`block rounded-md px-3 py-1.5 text-sm ${
                          childActive ? "bg-sidebar-accent font-medium" : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {child.title}
                      </Link>
                    )
                  })}
                </div>
              ) : null}
            </div>
          )
        })}
      </nav>
      <div className="mt-4 rounded-md border bg-background p-3">
        <p className="truncate text-sm font-medium">{userEmail}</p>
        <p className="text-xs text-muted-foreground">{userRole}</p>
        <form action={logoutAction} className="mt-3">
          <button
            type="submit"
            className="w-full rounded-md border px-3 py-1.5 text-sm hover:bg-accent"
          >
            Logout
          </button>
        </form>
      </div>
    </aside>
  )
}
