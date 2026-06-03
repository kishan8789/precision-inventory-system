// Script: fetch product 'Rice' and place an order to test conversions
const fetch = global.fetch || require('node-fetch')

async function main() {
  const baseUrl = 'http://localhost:3000'
  // find rice
  let res = await fetch(`${baseUrl}/api/products?q=rice`)
  const products = await res.json()
  if (!products.length) return console.error('no rice product found')
  const rice = products[0]
  console.log('found product', rice.name, 'id', rice.id)

  // find seeded seller user using Prisma and place order: 500 grams (0.5 kg)
  const { PrismaClient } = require('@prisma/client')
  const prisma = new PrismaClient()
  const seller = await prisma.user.findUnique({ where: { email: 'seller@example.com' } })
  if (!seller) return console.error('seller user not found')

  const orderBody = {
    userId: seller.id,
    items: [
      { productId: rice.id, quantity: '500', unit: 'g' }
    ]
  }

  res = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderBody)
  })

  const order = await res.json()
  console.log('order created:', JSON.stringify(order, null, 2))
}

main().catch(console.error)
