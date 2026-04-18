'use client'

import { useState, useEffect } from 'react'
import { Sale, mockSales } from '@/lib/mock-data'

export function useSales() {
  const [sales, setSales] = useState<Sale[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate loading from localStorage or API
    const stored = localStorage.getItem('sales')
    if (stored) {
      setSales(JSON.parse(stored))
    } else {
      setSales(mockSales)
      localStorage.setItem('sales', JSON.stringify(mockSales))
    }
    setIsLoading(false)
  }, [])

  const addSale = (sale: Omit<Sale, 'id'>) => {
    const newSale: Sale = {
      ...sale,
      id: Date.now().toString(),
    }
    const updated = [...sales, newSale]
    setSales(updated)
    localStorage.setItem('sales', JSON.stringify(updated))
    return newSale
  }

  const getTotalRevenue = () => {
    return sales.reduce((sum, sale) => sum + sale.total, 0)
  }

  const getTotalSales = () => {
    return sales.length
  }

  const getRecentSales = (count = 10) => {
    return sales.slice(-count).reverse()
  }

  const getSalesByDateRange = (startDate: string, endDate: string) => {
    return sales.filter(
      (s) => s.date >= startDate && s.date <= endDate
    )
  }

  const getSalesByProduct = (productId: string) => {
    return sales.filter((s) => s.productId === productId)
  }

  return {
    sales,
    isLoading,
    addSale,
    getTotalRevenue,
    getTotalSales,
    getRecentSales,
    getSalesByDateRange,
    getSalesByProduct,
  }
}
