import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '../../lib/prisma'
import Decimal from 'decimal.js'
import { toBase, unitToBase } from '../../lib/units'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    const { userId, items } = req.body

    let total = new Decimal(0)

    const createdOrder = await prisma.order.create({
      data: {
        userId,
        total: '0'
      }
    })

    const orderItems = []

    for (const it of items) {
      const product = await prisma.product.findUnique({ where: { id: it.productId } })
      if (!product) continue

      // convert requested quantity to internal storage base (g, mL, unit)
      const qtyBase = new Decimal(it.quantity).mul(unitToBase[it.unit])
      // product.pricePerBaseUnit is price per product.baseUnit (e.g., per 1 kg)
      // convert that to price per internal storage base unit (e.g., per gram)
      const pricePerBaseUnit = new Decimal(product.pricePerBaseUnit).div(product.baseUnitQuantity)
      const pricePerStorageUnit = pricePerBaseUnit.div(unitToBase[product.baseUnit])
      const lineTotal = qtyBase.mul(pricePerStorageUnit)
      total = total.plus(lineTotal)

      const oi = await prisma.orderItem.create({
        data: {
          orderId: createdOrder.id,
          productId: product.id,
          quantity: String(it.quantity),
          unit: it.unit,
          pricePerUnit: String(product.pricePerBaseUnit),
          lineTotal: String(lineTotal)
        }
      })
      orderItems.push(oi)
    }

    await prisma.order.update({ where: { id: createdOrder.id }, data: { total: String(total) } })

    const order = await prisma.order.findUnique({ where: { id: createdOrder.id }, include: { items: true } })
    return res.json(order)
  }

  if (req.method === 'GET') {
    const orders = await prisma.order.findMany({ include: { items: true } })
    return res.json(orders)
  }

  res.setHeader('Allow', 'GET,POST')
  res.status(405).end('Method Not Allowed')
}
