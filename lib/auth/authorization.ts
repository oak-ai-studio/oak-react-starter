import type { PlatformRole, User } from "@prisma/client"

import { db } from "@/lib/db"

export function isAdmin(user: Pick<User, "role">) {
  return user.role === "ADMIN"
}

async function getDistributorGrantedBrandIds(distributorId: string) {
  const grants = await db.distributorClient.findMany({
    where: { distributorId },
    select: {
      clientUserId: true,
      brandScope: true,
      brandPermissions: {
        select: {
          brandId: true,
        },
      },
    },
  })

  const allClientUserIds = grants
    .filter((grant) => grant.brandScope === "ALL")
    .map((grant) => grant.clientUserId)

  const scopedBrandIds = grants.flatMap((grant) =>
    grant.brandScope === "SELECTED"
      ? grant.brandPermissions.map((item) => item.brandId)
      : [],
  )

  const allScopeBrands =
    allClientUserIds.length === 0
      ? []
      : await db.brand.findMany({
          where: { ownerUserId: { in: allClientUserIds } },
          select: { id: true },
        })

  return Array.from(
    new Set<string>([
      ...allScopeBrands.map((brand) => brand.id),
      ...scopedBrandIds,
    ]),
  )
}

export async function getAccessibleBrandIds(userId: string, role: PlatformRole) {
  if (role === "ADMIN") {
    const brands = await db.brand.findMany({
      select: { id: true },
    })
    return brands.map((brand) => brand.id)
  }

  const directOwnedBrands = await db.brand.findMany({
    where: { ownerUserId: userId },
    select: { id: true },
  })

  const membershipBrands = await db.brandMembership.findMany({
    where: { userId },
    select: { brandId: true },
  })

  const distributorGrantedBrandIds = await getDistributorGrantedBrandIds(userId)

  const ids = new Set<string>([
    ...directOwnedBrands.map((brand) => brand.id),
    ...membershipBrands.map((membership) => membership.brandId),
    ...distributorGrantedBrandIds,
  ])

  return Array.from(ids)
}

export async function canAccessBrand(
  userId: string,
  role: PlatformRole,
  brandId: string,
) {
  const accessibleBrandIds = await getAccessibleBrandIds(userId, role)
  return accessibleBrandIds.includes(brandId)
}

export async function getManageableBrandIds(
  userId: string,
  role: PlatformRole,
) {
  if (role === "ADMIN") {
    const brands = await db.brand.findMany({
      select: { id: true },
    })
    return brands.map((brand) => brand.id)
  }

  const ownedBrands = await db.brand.findMany({
    where: { ownerUserId: userId },
    select: { id: true },
  })

  const editableMemberships = await db.brandMembership.findMany({
    where: {
      userId,
      role: {
        in: ["OWNER", "EDITOR"],
      },
    },
    select: { brandId: true },
  })

  const distributorGrantedBrandIds = await getDistributorGrantedBrandIds(userId)

  const ids = new Set<string>([
    ...ownedBrands.map((brand) => brand.id),
    ...editableMemberships.map((membership) => membership.brandId),
    ...distributorGrantedBrandIds,
  ])

  return Array.from(ids)
}

export async function canManageBrand(
  userId: string,
  role: PlatformRole,
  brandId: string,
) {
  const manageableBrandIds = await getManageableBrandIds(userId, role)
  return manageableBrandIds.includes(brandId)
}
