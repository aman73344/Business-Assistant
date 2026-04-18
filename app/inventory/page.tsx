'use client'

import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/dashboard/data-table'
import { StockBadge } from '@/components/dashboard/stock-badge'
import { AddProductModal } from '@/components/dashboard/modals/add-product-modal'
import { UpdateProductModal } from '@/components/dashboard/modals/update-product-modal'
import { useProducts } from '@/hooks/useProducts'
import { Product } from '@/lib/mock-data'
import { Skeleton } from '@/components/ui/skeleton'
import Link from 'next/link'

export default function InventoryPage() {
  const { products, isLoading, addProduct, updateProduct, deleteProduct } = useProducts()
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  if (!isClient || isLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-96" />
      </div>
    )
  }

  const productColumns = [
    { key: 'name' as const, label: 'Product Name' },
    {
      key: 'quantity' as const,
      label: 'Stock',
      render: (value: number) => <StockBadge quantity={value} />,
    },
    {
      key: 'price' as const,
      label: 'Price',
      render: (value: number) => `₨${value}`,
    },
    { key: 'category' as const, label: 'Category' },
    {
      key: 'id' as const,
      label: 'Actions',
      render: (_: string, row: Product) => (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedProduct(row)
              setIsEditOpen(true)
            }}
            className="gap-1"
          >
            <Edit2 className="h-4 w-4" />
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => deleteProduct(row.id)}
            className="gap-1 text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
        </div>
      ),
    },
  ]

  const handleAddProduct = (productData: any) => {
    addProduct(productData)
    setIsAddOpen(false)
  }

  const handleUpdateProduct = (productData: any) => {
    if (selectedProduct) {
      updateProduct(selectedProduct.id, productData)
      setIsEditOpen(false)
      setSelectedProduct(null)
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-3xl font-bold">Inventory</h1>
        </div>
        <Button onClick={() => setIsAddOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Product
        </Button>
      </div>

      <DataTable columns={productColumns} data={products} emptyMessage="No products" />

      <AddProductModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleAddProduct}
      />

      {selectedProduct && (
        <UpdateProductModal
          isOpen={isEditOpen}
          onClose={() => {
            setIsEditOpen(false)
            setSelectedProduct(null)
          }}
          onSubmit={handleUpdateProduct}
          product={selectedProduct}
        />
      )}
    </div>
  )
}
