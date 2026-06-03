import React, { useEffect, useState } from 'react'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../api/auth/[...nextauth]'

export default function AdminProducts() {
  const [products, setProducts] = useState<any[]>([])

  async function load() {
    const res = await fetch('/api/products')
    const data = await res.json()
    setProducts(data)
  }

  useEffect(() => { load() }, [])

  return (
    <div style={{ padding: 20 }}>
      <h1>Admin — Products</h1>
      <ul>
        {products.map((p) => (
          <li key={p.id}>{p.name} — {p.sku} — Inventory: {p.inventoryInBaseUnit} {p.baseUnit}</li>
        ))}
      </ul>
    </div>
  )
}

export async function getServerSideProps(ctx: any) {
  const session = await getServerSession(ctx.req, ctx.res, authOptions)
  if (!session || (session.user as any).role !== 'ADMIN') {
    return {
      redirect: {
        destination: '/',
        permanent: false
      }
    }
  }
  return { props: {} }
}
