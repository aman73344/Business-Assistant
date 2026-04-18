'use client'

import { useState, useEffect } from 'react'
import { Product, mockProducts } from '@/lib/mock-data'

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate loading from localStorage or API
    const stored = localStorage.getItem('products')
    if (stored) {
      setProducts(JSON.parse(stored))
    } else {
      setProducts(mockProducts)
      localStorage.setItem('products', JSON.stringify(mockProducts))
    }
    setIsLoading(false)
  }, [])

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newProduct: Product = {
      ...product,
      id: Date.now().toString(),
    }
    const updated = [...products, newProduct]
    setProducts(updated)
    localStorage.setItem('products', JSON.stringify(updated))
    return newProduct
  }

  const updateProduct = (id: string, updates: Partial<Product>) => {
    const updated = products.map((p) => (p.id === id ? { ...p, ...updates } : p))
    setProducts(updated)
    localStorage.setItem('products', JSON.stringify(updated))
  }

  const deleteProduct = (id: string) => {
    const updated = products.filter((p) => p.id !== id)
    setProducts(updated)
    localStorage.setItem('products', JSON.stringify(updated))
  }

  const getLowStockProducts = (threshold = 10) => {
    return products.filter((p) => p.quantity <= threshold)
  }

  return {
    products,
    isLoading,
    addProduct,
    updateProduct,
    deleteProduct,
    getLowStockProducts,
  }
}
