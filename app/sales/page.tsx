'use client'

import { useState, useEffect } from 'react'
import { Plus, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/dashboard/data-table'
import { AddSaleModal } from '@/components/dashboard/modals/add-sale-modal'
import { useSales } from '@/hooks/useSales'
import { useProducts } from '@/hooks/useProducts'
import { Skeleton } from '@/components/ui/skeleton'
import Link from 'next/link'

export default function SalesPage() {
  const { sales, isLoading: salesLoading, addSale } = useSales()
  const { products, isLoading: productsLoading } = useProducts()
  const [isOpen, setIsOpen] = useState(false)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  if (!isClient || salesLoading || productsLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-96" />
      </div>
    )
  }

  const saleColumns = [
    { key: 'productName' as const, label: 'Product' },
    { key: 'quantity' as const, label: 'Quantity' },
    {
      key: 'price' as const,
      label: 'Unit Price',
      render: (value: number) => `₨${value}`,
    },
    {
      key: 'total' as const,
      label: 'Total',
      render: (value: number) => `₨${value}`,
    },
    { key: 'paymentType' as const, label: 'Payment Method' },
    {
      key: 'date' as const,
      label: 'Date',
      render: (value: string) => new Date(value).toLocaleDateString(),
    },
  ]

  const handleAddSale = (saleData: any) => {
    addSale(saleData)
    setIsOpen(false)
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-3xl font-bold">Sales</h1>
        </div>
        <Button onClick={() => setIsOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Sale
        </Button>
      </div>

      <DataTable columns={saleColumns} data={sales} emptyMessage="No sales yet" />

      <AddSaleModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onSubmit={handleAddSale}
        products={products}
      />
    </div>
  )
}
