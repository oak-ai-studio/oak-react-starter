import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { UserAdminForm } from "@/components/dashboard/user-admin-form"
import { getCurrentSession } from "@/lib/auth/session"
import { db } from "@/lib/db"

async function requireAdmin() {
  const session = await getCurrentSession()
  if (!session) redirect("/login")
  if (session.user.role !== "ADMIN") redirect("/")
  return session
}

async function upsertUser(formData: FormData) {
  "use server"

  await requireAdmin()
  const userId = String(formData.get("userId") ?? "")
  const email = String(formData.get("email") ?? "").trim().toLowerCase()
  const name = String(formData.get("name") ?? "").trim() || null
  const role = String(formData.get("role") ?? "USER")
  const status = String(formData.get("status") ?? "ACTIVE")
  const brandCreateLimit = Number(formData.get("brandCreateLimit") ?? "")

  if (!email || !["USER", "DISTRIBUTOR", "ADMIN"].includes(role)) return
  if (!["ACTIVE", "DISABLED"].includes(status)) return
  if (!Number.isFinite(brandCreateLimit) || brandCreateLimit < 0) return

  if (userId) {
    await db.user.update({
      where: { id: userId },
      data: {
        email,
        name,
        role: role as "USER" | "DISTRIBUTOR" | "ADMIN",
        status: status as "ACTIVE" | "DISABLED",
        brandCreateLimit: Math.floor(brandCreateLimit),
      },
    })
  } else {
    await db.user.create({
      data: {
        email,
        name,
        role: role as "USER" | "DISTRIBUTOR" | "ADMIN",
        status: status as "ACTIVE" | "DISABLED",
        brandCreateLimit: Math.floor(brandCreateLimit),
        passwordHash: "CHANGE_ME",
      },
    })
  }

  revalidatePath("/admin/users")
}

async function disableUser(formData: FormData) {
  "use server"

  await requireAdmin()
  const userId = String(formData.get("userId") ?? "")
  if (!userId) return

  await db.user.update({
    where: { id: userId },
    data: { status: "DISABLED" },
  })

  revalidatePath("/admin/users")
}

export default async function AdminUsersPage() {
  await requireAdmin()

  const users = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      status: true,
      brandCreateLimit: true,
      createdAt: true,
    },
  })

  const brandCounts = await db.brand.groupBy({
    by: ["ownerUserId"],
    _count: { _all: true },
  })

  const brandCountMap = new Map(brandCounts.map((item) => [item.ownerUserId, item._count._all]))

  return (
    <section className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-xl font-semibold">User Admin</h1>
          <p className="text-sm text-muted-foreground">
            Manage users, roles, status, and brand limits.
          </p>
        </div>
        <Dialog>
          <DialogTrigger render={<Button />}>Create User</DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create user</DialogTitle>
              <DialogDescription>Create a new platform user.</DialogDescription>
            </DialogHeader>
            <UserAdminForm action={upsertUser} submitLabel="Create" />
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Email</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Brand Limit</TableHead>
              <TableHead>Owned Brands</TableHead>
              <TableHead className="w-[220px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>{user.email}</TableCell>
                <TableCell>{user.name ?? "-"}</TableCell>
                <TableCell>{user.role}</TableCell>
                <TableCell>{user.status}</TableCell>
                <TableCell>{user.brandCreateLimit}</TableCell>
                <TableCell>{brandCountMap.get(user.id) ?? 0}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Dialog>
                      <DialogTrigger render={<Button variant="outline" size="sm" />}>
                        Edit
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Edit user</DialogTitle>
                          <DialogDescription>
                            Update user profile, status, role, and brand limit.
                          </DialogDescription>
                        </DialogHeader>
                        <UserAdminForm
                          action={upsertUser}
                          userId={user.id}
                          email={user.email}
                          name={user.name}
                          role={user.role}
                          status={user.status}
                          brandCreateLimit={user.brandCreateLimit}
                          submitLabel="Save"
                        />
                      </DialogContent>
                    </Dialog>
                    <form action={disableUser}>
                      <input type="hidden" name="userId" value={user.id} />
                      <Button type="submit" size="sm" variant="destructive">
                        Disable
                      </Button>
                    </form>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  )
}
