const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  const p = await prisma.product.create({
    data: {
      name: 'Rice',
      sku: 'RICE-1',
      description: 'Basmati rice',
      category: 'Grocery',
      baseUnit: 'kg',
      baseUnitQuantity: '1',
      pricePerBaseUnit: '60.00',
      inventoryInBaseUnit: '200'
    }
  })
  console.log('created', p.name)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
