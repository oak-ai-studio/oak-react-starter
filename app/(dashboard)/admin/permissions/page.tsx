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
import { DistributorAccessForm } from "@/components/dashboard/distributor-access-form"
import { getCurrentSession } from "@/lib/auth/session"
import { db } from "@/lib/db"

async function requireAdmin() {
  const session = await getCurrentSession()
  if (!session) redirect("/login")
  if (session.user.role !== "ADMIN") redirect("/")
  return session
}

async function upsertDistributorAccess(formData: FormData) {
  "use server"

  await requireAdmin()
  const distributorId = String(formData.get("distributorId") ?? "")
  const clientUserId = String(formData.get("clientUserId") ?? "")
  const brandScope = String(formData.get("brandScope") ?? "")
  const selectedBrandIds = formData.getAll("brandIds").map((value) => String(value))

  if (!distributorId || !clientUserId) return

  const [selectedDistributor, selectedClientUser] = await Promise.all([
    db.user.findUnique({
      where: { id: distributorId },
      select: { id: true, role: true },
    }),
    db.user.findUnique({
      where: { id: clientUserId },
      select: { id: true, role: true },
    }),
  ])

  if (!selectedDistributor || selectedDistributor.role !== "DISTRIBUTOR") return
  if (!selectedClientUser || selectedClientUser.role !== "USER") return

  const allClientBrands = await db.brand.findMany({
    where: { ownerUserId: clientUserId },
    select: { id: true },
  })
  const validBrandIds = new Set(allClientBrands.map((brand) => brand.id))
  const safeSelectedBrandIds = selectedBrandIds.filter((brandId) => validBrandIds.has(brandId))

  await db.distributorClient.upsert({
    where: {
      distributorId_clientUserId: {
        distributorId,
        clientUserId,
      },
    },
    update: {
      brandScope: brandScope === "SELECTED" ? "SELECTED" : "ALL",
    },
    create: {
      distributorId,
      clientUserId,
      brandScope: brandScope === "SELECTED" ? "SELECTED" : "ALL",
    },
  })

  const relation = await db.distributorClient.findUnique({
    where: {
      distributorId_clientUserId: {
        distributorId,
        clientUserId,
      },
    },
    select: { id: true, brandScope: true },
  })
  if (!relation) return

  await db.distributorClientBrand.deleteMany({
    where: { distributorClientId: relation.id },
  })

  if (relation.brandScope === "SELECTED" && safeSelectedBrandIds.length > 0) {
    await db.distributorClientBrand.createMany({
      data: safeSelectedBrandIds.map((brandId) => ({
        distributorClientId: relation.id,
        brandId,
      })),
      skipDuplicates: true,
    })
  }

  revalidatePath("/admin/permissions")
}

async function revokeDistributorAccess(formData: FormData) {
  "use server"

  await requireAdmin()
  const distributorId = String(formData.get("distributorId") ?? "")
  const clientUserId = String(formData.get("clientUserId") ?? "")

  if (!distributorId || !clientUserId) return

  await db.distributorClient.deleteMany({
    where: { distributorId, clientUserId },
  })

  revalidatePath("/admin/permissions")
}

export default async function AdminPermissionsPage() {
  await requireAdmin()

  const distributors = await db.user.findMany({
    where: { role: "DISTRIBUTOR" },
    orderBy: { createdAt: "desc" },
    select: { id: true, email: true, name: true },
  })

  const clientUsers = await db.user.findMany({
    where: { role: "USER" },
    orderBy: { createdAt: "desc" },
    select: { id: true, email: true, name: true },
  })

  const brands = await db.brand.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, ownerUserId: true },
  })

  const distributorRelations = await db.distributorClient.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      brandPermissions: {
        select: { brandId: true },
      },
    },
  })

  return (
    <section className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-xl font-semibold">Permission Admin</h1>
          <p className="text-sm text-muted-foreground">
            Manage distributor access to user brands.
          </p>
        </div>
        <Dialog>
          <DialogTrigger render={<Button />}>Add Relation</DialogTrigger>
          <DialogContent className="sm:max-w-4xl">
            <DialogHeader>
              <DialogTitle>Add distributor access</DialogTitle>
              <DialogDescription>
                Pick a distributor, then pick a user and optional brands.
              </DialogDescription>
            </DialogHeader>
            <DistributorAccessForm
              action={upsertDistributorAccess}
              distributors={distributors}
              clientUsers={clientUsers}
              brands={brands}
              submitLabel="Save access"
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Distributor</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Scope</TableHead>
              <TableHead>Brands</TableHead>
              <TableHead className="w-[220px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {distributorRelations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                  No relations found.
                </TableCell>
              </TableRow>
            ) : (
              distributorRelations.map((relation) => {
                const selectedBrandIds = relation.brandPermissions.map((item) => item.brandId)
                const selectedBrandNames = brands
                  .filter((brand) => selectedBrandIds.includes(brand.id))
                  .map((brand) => brand.name)

                return (
                  <TableRow key={`${relation.distributorId}-${relation.clientUserId}`}>
                    <TableCell>
                      {distributors.find((item) => item.id === relation.distributorId)?.email ??
                        relation.distributorId}
                    </TableCell>
                    <TableCell>
                      {clientUsers.find((item) => item.id === relation.clientUserId)?.email ??
                        relation.clientUserId}
                    </TableCell>
                    <TableCell>{relation.brandScope}</TableCell>
                    <TableCell>
                      {selectedBrandNames.length > 0
                        ? selectedBrandNames.join(", ")
                        : "All / none"}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger render={<Button variant="outline" size="sm" />}>
                            Edit
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-4xl">
                            <DialogHeader>
                              <DialogTitle>Edit distributor access</DialogTitle>
                              <DialogDescription>
                                Update scope and selected brands.
                              </DialogDescription>
                            </DialogHeader>
                            <DistributorAccessForm
                              action={upsertDistributorAccess}
                              distributors={distributors}
                              clientUsers={clientUsers}
                              brands={brands}
                              defaultDistributorId={relation.distributorId}
                              defaultClientUserId={relation.clientUserId}
                              defaultBrandScope={relation.brandScope}
                              defaultSelectedBrandIds={selectedBrandIds}
                              submitLabel="Save access"
                            />
                          </DialogContent>
                        </Dialog>
                        <form action={revokeDistributorAccess}>
                          <input
                            type="hidden"
                            name="distributorId"
                            value={relation.distributorId}
                          />
                          <input
                            type="hidden"
                            name="clientUserId"
                            value={relation.clientUserId}
                          />
                          <Button type="submit" size="sm" variant="destructive">
                            Revoke
                          </Button>
                        </form>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
    </section>
  )
}
