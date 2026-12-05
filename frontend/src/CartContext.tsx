import React, { createContext, useContext, useEffect, useState } from 'react'

export interface CartItem {
  product_id: string
  name: string
  price: number
  stock: number
  image: string | null
  quantity: number
}

interface CartCtx {
  items: CartItem[]
  add: (item: Omit<CartItem, 'quantity'>, qty: number) => void
  update: (product_id: string, qty: number) => void
  remove: (product_id: string) => void
  clear: () => void
  total: number
  count: number
}

const CartContext = createContext<CartCtx>(null!)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('cart') || '[]')
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items))
  }, [items])

  function add(item: Omit<CartItem, 'quantity'>, qty: number) {
    setItems((prev) => {
      const existing = prev.find((i) => i.product_id === item.product_id)
      if (existing) {
        const newQty = Math.min(existing.quantity + qty, item.stock)
        return prev.map((i) =>
          i.product_id === item.product_id ? { ...i, quantity: newQty } : i
        )
      }
      return [...prev, { ...item, quantity: Math.min(qty, item.stock) }]
    })
  }

  function update(product_id: string, qty: number) {
    if (qty <= 0) {
      remove(product_id)
    } else {
      setItems((prev) =>
        prev.map((i) =>
          i.product_id === product_id
            ? { ...i, quantity: Math.min(qty, i.stock) }
            : i
        )
      )
    }
  }

  function remove(product_id: string) {
    setItems((prev) => prev.filter((i) => i.product_id !== product_id))
  }

  function clear() {
    setItems([])
  }

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const count = items.reduce((s, i) => s + i.quantity, 0)

  return (
    <CartContext.Provider value={{ items, add, update, remove, clear, total, count }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
