import type { ReactNode } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { DashboardSidebar } from "@/components/dashboard/sidebar"
import { BrandSwitcher } from "@/components/dashboard/brand-switcher"
import { getAccessibleBrandIds, isAdmin } from "@/lib/auth/authorization"
import { getCurrentSession, signOutCurrentSession } from "@/lib/auth"
import { db } from "@/lib/db"

const NAV_ITEMS = [
  {
    title: "Prompt Volumes",
    href: "/prompt-volumes",
    children: [{ title: "Overview", href: "/prompt-volumes/overview" }],
  },
  {
    title: "Answer Engine Insights",
    href: "/answer-engine-insights",
    children: [{ title: "Overview", href: "/answer-engine-insights/overview" }],
  },
  {
    title: "Agent Enhance",
    href: "/agent-enhance",
    children: [{ title: "Overview", href: "/agent-enhance/overview" }],
  },
  {
    title: "Agent Analytics",
    href: "/agent-analytics",
    children: [{ title: "Overview", href: "/agent-analytics/overview" }],
  },
]

type DashboardLayoutProps = {
  children: ReactNode
}

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  const maybeSession = await getCurrentSession()
  if (!maybeSession) {
    redirect("/login")
  }
  const session = maybeSession

  const headerStore = await headers()
  const pathname = headerStore.get("x-pathname") ?? "/"

  if (pathname.startsWith("/admin") && !isAdmin(session.user)) {
    redirect("/")
  }

  const navItems = isAdmin(session.user)
    ? [
        ...NAV_ITEMS,
        {
          title: "Admin",
          href: "/admin",
          children: [
            { title: "Users", href: "/admin/users" },
            { title: "Permissions", href: "/admin/permissions" },
          ],
        },
      ]
    : NAV_ITEMS

  const accessibleBrandIds = await getAccessibleBrandIds(
    session.user.id,
    session.user.role,
  )
  const brands =
    accessibleBrandIds.length === 0
      ? []
      : await db.brand.findMany({
          where: { id: { in: accessibleBrandIds } },
          orderBy: { name: "asc" },
          select: { id: true, name: true },
        })

  const activeBrandId =
    session.user.preference?.activeBrandId &&
    accessibleBrandIds.includes(session.user.preference.activeBrandId)
      ? session.user.preference.activeBrandId
      : brands[0]?.id

  if (
    activeBrandId &&
    activeBrandId !== session.user.preference?.activeBrandId
  ) {
    await db.userPreference.upsert({
      where: { userId: session.user.id },
      update: { activeBrandId },
      create: { userId: session.user.id, activeBrandId },
    })
  }

  async function logoutAction() {
    "use server"
    await signOutCurrentSession()
    redirect("/login")
  }

  return (
    <div className="flex min-h-svh">
      <DashboardSidebar
        items={navItems}
        pathname={pathname}
        brandSwitcher={
          <BrandSwitcher
            brands={brands}
            activeBrandId={activeBrandId}
          />
        }
        userEmail={session.user.email}
        userRole={session.user.role}
        logoutAction={logoutAction}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="min-w-0 flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}
