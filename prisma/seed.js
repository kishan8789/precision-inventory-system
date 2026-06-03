const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  const password = await bcrypt.hash('password123', 10)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@example.com',
      password,
      role: 'ADMIN'
    }
  })

  const user = await prisma.user.upsert({
    where: { email: 'seller@example.com' },
    update: {},
    create: {
      name: 'Seller',
      email: 'seller@example.com',
      password,
      role: 'USER'
    }
  })

  await prisma.product.createMany({
    data: [
      {
        name: 'Sugar',
        sku: 'SUGAR-1',
        description: 'Refined sugar',
        category: 'Grocery',
        baseUnit: 'kg',
        baseUnitQuantity: '1',
        pricePerBaseUnit: '45.50',
        inventoryInBaseUnit: '100'
      },
      {
        name: 'Milk',
        sku: 'MILK-1',
        description: 'Fresh milk',
        category: 'Dairy',
        baseUnit: 'L',
        baseUnitQuantity: '1',
        pricePerBaseUnit: '55.00',
        inventoryInBaseUnit: '500'
      },
      {
        name: 'Spice Mix',
        sku: 'SPICE-1',
        description: 'Masala mix',
        category: 'Grocery',
        baseUnit: 'g',
        baseUnitQuantity: '100',
        pricePerBaseUnit: '20.00',
        inventoryInBaseUnit: '10000'
      }
    ]
  })

  console.log({ admin: admin.email, user: user.email })
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
