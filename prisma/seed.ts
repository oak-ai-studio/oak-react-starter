import { PrismaClient } from "@prisma/client"

import { hashPassword } from "@/lib/auth/crypto"

const prisma = new PrismaClient()

async function main() {
  const adminPassword = hashPassword("admin123456")
  const distributorPassword = hashPassword("dist123456")
  const userPassword = hashPassword("user123456")

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {
      role: "ADMIN",
      name: "Admin",
      passwordHash: adminPassword,
    },
    create: {
      email: "admin@example.com",
      role: "ADMIN",
      name: "Admin",
      passwordHash: adminPassword,
    },
  })

  const distributor = await prisma.user.upsert({
    where: { email: "distributor@example.com" },
    update: {
      role: "DISTRIBUTOR",
      name: "Distributor",
      passwordHash: distributorPassword,
    },
    create: {
      email: "distributor@example.com",
      role: "DISTRIBUTOR",
      name: "Distributor",
      passwordHash: distributorPassword,
    },
  })

  const user = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {
      role: "USER",
      name: "User",
      passwordHash: userPassword,
    },
    create: {
      email: "user@example.com",
      role: "USER",
      name: "User",
      passwordHash: userPassword,
    },
  })

  const brandA = await prisma.brand.upsert({
    where: { slug: "brand-alpha" },
    update: { name: "Brand Alpha", ownerUserId: user.id },
    create: {
      name: "Brand Alpha",
      slug: "brand-alpha",
      ownerUserId: user.id,
    },
  })

  const brandB = await prisma.brand.upsert({
    where: { slug: "brand-beta" },
    update: { name: "Brand Beta", ownerUserId: user.id },
    create: {
      name: "Brand Beta",
      slug: "brand-beta",
      ownerUserId: user.id,
    },
  })

  await prisma.distributorClient.upsert({
    where: {
      distributorId_clientUserId: {
        distributorId: distributor.id,
        clientUserId: user.id,
      },
    },
    update: {},
    create: {
      distributorId: distributor.id,
      clientUserId: user.id,
    },
  })

  await prisma.brandMembership.upsert({
    where: {
      userId_brandId: {
        userId: distributor.id,
        brandId: brandA.id,
      },
    },
    update: { role: "EDITOR" },
    create: {
      userId: distributor.id,
      brandId: brandA.id,
      role: "EDITOR",
    },
  })

  await prisma.userPreference.upsert({
    where: { userId: user.id },
    update: { activeBrandId: brandA.id },
    create: {
      userId: user.id,
      activeBrandId: brandA.id,
    },
  })

  await prisma.userPreference.upsert({
    where: { userId: distributor.id },
    update: { activeBrandId: brandA.id },
    create: {
      userId: distributor.id,
      activeBrandId: brandA.id,
    },
  })

  await prisma.userPreference.upsert({
    where: { userId: admin.id },
    update: { activeBrandId: brandB.id },
    create: {
      userId: admin.id,
      activeBrandId: brandB.id,
    },
  })

  console.log("Seed complete")
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

