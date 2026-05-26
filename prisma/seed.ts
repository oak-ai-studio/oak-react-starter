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
      status: "ACTIVE",
      name: "Admin",
      passwordHash: adminPassword,
      brandCreateLimit: 99,
    },
    create: {
      email: "admin@example.com",
      role: "ADMIN",
      status: "ACTIVE",
      name: "Admin",
      passwordHash: adminPassword,
      brandCreateLimit: 99,
    },
  })

  const distributor = await prisma.user.upsert({
    where: { email: "distributor@example.com" },
    update: {
      role: "DISTRIBUTOR",
      status: "ACTIVE",
      name: "Distributor",
      passwordHash: distributorPassword,
      brandCreateLimit: 20,
    },
    create: {
      email: "distributor@example.com",
      role: "DISTRIBUTOR",
      status: "ACTIVE",
      name: "Distributor",
      passwordHash: distributorPassword,
      brandCreateLimit: 20,
    },
  })

  const user = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {
      role: "USER",
      status: "ACTIVE",
      name: "User",
      passwordHash: userPassword,
      brandCreateLimit: 2,
    },
    create: {
      email: "user@example.com",
      role: "USER",
      status: "ACTIVE",
      name: "User",
      passwordHash: userPassword,
      brandCreateLimit: 2,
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
      brandScope: "SELECTED",
    },
  })

  const distributorClient = await prisma.distributorClient.findUniqueOrThrow({
    where: {
      distributorId_clientUserId: {
        distributorId: distributor.id,
        clientUserId: user.id,
      },
    },
    select: { id: true },
  })

  await prisma.distributorClientBrand.upsert({
    where: {
      distributorClientId_brandId: {
        distributorClientId: distributorClient.id,
        brandId: brandA.id,
      },
    },
    update: {},
    create: {
      distributorClientId: distributorClient.id,
      brandId: brandA.id,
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
