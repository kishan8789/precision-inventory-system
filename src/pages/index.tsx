import React, { useState } from 'react'

export default function Home() {
  const [q, setQ] = useState('')
  const [products, setProducts] = useState<any[]>([])

  async function search() {
    const res = await fetch(`/api/products?q=${encodeURIComponent(q)}`)
    const data = await res.json()
    setProducts(data)
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>Product Search</h1>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" />
      <button onClick={search}>Search</button>

      <ul>
        {products.map((p) => (
          <li key={p.id}>
            <strong>{p.name}</strong> — {p.category} — Price: ₹{p.pricePerBaseUnit} per {p.baseUnitQuantity} {p.baseUnit}
          </li>
        ))}
      </ul>
    </div>
  )
}
