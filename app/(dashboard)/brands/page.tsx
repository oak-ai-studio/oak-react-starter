import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { BrandCreateDialog } from "@/components/dashboard/brand-create-dialog"
import { canManageBrand, getManageableBrandIds } from "@/lib/auth/authorization"
import { getCurrentSession } from "@/lib/auth/session"
import { db } from "@/lib/db"

type BrandsPageProps = {
  searchParams: Promise<{ q?: string; error?: string }>
}

async function requireSession() {
  const session = await getCurrentSession()
  if (!session) redirect("/login")
  return session
}

async function createBrand(formData: FormData) {
  "use server"

  const session = await requireSession()
  const name = String(formData.get("name") ?? "").trim()
  const slug = String(formData.get("slug") ?? "").trim()

  if (!name || !slug) return

  if (session.user.role !== "ADMIN") {
    const ownedBrandCount = await db.brand.count({
      where: { ownerUserId: session.user.id },
    })

    if (ownedBrandCount >= session.user.brandCreateLimit) {
      redirect("/brands?error=brand_limit_reached")
    }
  }

  await db.brand.create({
    data: {
      name,
      slug,
      ownerUserId: session.user.id,
    },
  })

  revalidatePath("/brands")
}

async function updateBrand(formData: FormData) {
  "use server"

  const session = await requireSession()
  const brandId = String(formData.get("brandId") ?? "")
  const name = String(formData.get("name") ?? "").trim()
  const slug = String(formData.get("slug") ?? "").trim()

  if (!brandId || !name || !slug) return

  const allowed = await canManageBrand(session.user.id, session.user.role, brandId)
  if (!allowed) return

  await db.brand.update({
    where: { id: brandId },
    data: { name, slug },
  })

  revalidatePath("/brands")
}

async function deleteBrand(formData: FormData) {
  "use server"

  const session = await requireSession()
  const brandId = String(formData.get("brandId") ?? "")
  if (!brandId) return

  const allowed = await canManageBrand(session.user.id, session.user.role, brandId)
  if (!allowed) return

  await db.brand.delete({ where: { id: brandId } })
  revalidatePath("/brands")
}

export default async function BrandsPage({ searchParams }: BrandsPageProps) {
  const session = await requireSession()
  const params = await searchParams
  const q = (params.q ?? "").trim()
  const error = params.error ?? ""
  const manageableBrandIds = await getManageableBrandIds(
    session.user.id,
    session.user.role,
  )

  const brands =
    session.user.role === "ADMIN"
      ? await db.brand.findMany({
          orderBy: { createdAt: "desc" },
          where: q
            ? {
                OR: [
                  { name: { contains: q, mode: "insensitive" } },
                  { slug: { contains: q, mode: "insensitive" } },
                ],
              }
            : undefined,
          select: {
            id: true,
            name: true,
            slug: true,
            ownerUserId: true,
            createdAt: true,
          },
        })
      : await db.brand.findMany({
          orderBy: { createdAt: "desc" },
          where: {
            id: { in: manageableBrandIds },
            ...(q
              ? {
                  OR: [
                    { name: { contains: q, mode: "insensitive" } },
                    { slug: { contains: q, mode: "insensitive" } },
                  ],
                }
              : {}),
          },
          select: {
            id: true,
            name: true,
            slug: true,
            ownerUserId: true,
            createdAt: true,
          },
        })

  const ownedBrandCount = await db.brand.count({
    where: { ownerUserId: session.user.id },
  })
  const remainingBrandSlots =
    session.user.role === "ADMIN"
      ? "Unlimited"
      : `${Math.max(session.user.brandCreateLimit - ownedBrandCount, 0)} left`

  return (
    <section className="space-y-6">
      {error === "brand_limit_reached" ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Brand limit reached.
        </div>
      ) : null}

      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-xl font-semibold">Brand Management</h1>
          <p className="text-sm text-muted-foreground">
            Search, create, edit, and delete brands.
          </p>
          <p className="text-xs text-muted-foreground">
            Brand slots: {remainingBrandSlots}
          </p>
        </div>
        <BrandCreateDialog action={createBrand} />
      </div>

      <form action="" method="get" className="flex gap-2">
        <Input
          name="q"
          defaultValue={q}
          placeholder="Search brand name or slug"
          className="max-w-sm"
        />
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-[220px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {brands.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="py-8 text-center text-muted-foreground"
                >
                  No brands found.
                </TableCell>
              </TableRow>
            ) : (
              brands.map((brand) => (
                <TableRow key={brand.id}>
                  <TableCell>{brand.name}</TableCell>
                  <TableCell>{brand.slug}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {brand.ownerUserId}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(brand.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Dialog>
                        <DialogTrigger render={<Button variant="outline" size="sm" />}>
                          Edit
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Edit brand</DialogTitle>
                            <DialogDescription>
                              Update the brand name and slug.
                            </DialogDescription>
                          </DialogHeader>
                          <form action={updateBrand} className="grid gap-3">
                            <input type="hidden" name="brandId" value={brand.id} />
                            <Input name="name" defaultValue={brand.name} placeholder="Brand name" />
                            <Input name="slug" defaultValue={brand.slug} placeholder="brand-slug" />
                            <DialogFooter>
                              <Button type="submit">Save</Button>
                            </DialogFooter>
                          </form>
                        </DialogContent>
                      </Dialog>
                      <form action={deleteBrand}>
                        <input type="hidden" name="brandId" value={brand.id} />
                        <Button type="submit" variant="destructive" size="sm">
                          Delete
                        </Button>
                      </form>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </section>
  )
}
