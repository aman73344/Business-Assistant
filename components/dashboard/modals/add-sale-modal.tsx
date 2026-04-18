'use client'

import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Product } from '@/lib/mock-data'
import { FieldGroup, FieldLabel } from '@/components/ui/field'

const saleSchema = z.object({
  productId: z.string().min(1, 'Product is required'),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
  paymentType: z.enum(['Cash', 'Card', 'Digital']),
})

type SaleFormData = z.infer<typeof saleSchema>

interface AddSaleModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: any) => void
  products: Product[]
}

export function AddSaleModal({
  isOpen,
  onClose,
  onSubmit,
  products,
}: AddSaleModalProps) {
  const [selectedProductId, setSelectedProductId] = useState<string>('')
  
  const { control, handleSubmit, formState: { errors }, reset } = useForm<SaleFormData>({
    resolver: zodResolver(saleSchema),
    defaultValues: {
      productId: '',
      quantity: 1,
      paymentType: 'Cash',
    },
  })

  const selectedProduct = products.find((p) => p.id === selectedProductId)
  const total = selectedProduct ? selectedProduct.price * (control._formValues.quantity || 1) : 0

  const handleFormSubmit = (data: SaleFormData) => {
    if (!selectedProduct) return

    const saleData = {
      productId: data.productId,
      productName: selectedProduct.name,
      quantity: data.quantity,
      price: selectedProduct.price,
      total: selectedProduct.price * data.quantity,
      paymentType: data.paymentType,
      date: new Date().toISOString().split('T')[0],
    }

    onSubmit(saleData)
    reset()
    setSelectedProductId('')
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Sale</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <FieldGroup>
            <FieldLabel htmlFor="product">Product</FieldLabel>
            <Controller
              control={control}
              name="productId"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value)
                    setSelectedProductId(value)
                  }}
                >
                  <SelectTrigger id="product">
                    <SelectValue placeholder="Select a product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name} (₨{product.price})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.productId && (
              <p className="text-sm text-destructive">{errors.productId.message}</p>
            )}
          </FieldGroup>

          <FieldGroup>
            <FieldLabel htmlFor="quantity">Quantity</FieldLabel>
            <Controller
              control={control}
              name="quantity"
              render={({ field }) => (
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  {...field}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                />
              )}
            />
            {errors.quantity && (
              <p className="text-sm text-destructive">{errors.quantity.message}</p>
            )}
          </FieldGroup>

          <FieldGroup>
            <FieldLabel htmlFor="payment">Payment Method</FieldLabel>
            <Controller
              control={control}
              name="paymentType"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="payment">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cash">Cash</SelectItem>
                    <SelectItem value="Card">Card</SelectItem>
                    <SelectItem value="Digital">Digital</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </FieldGroup>

          {selectedProduct && (
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Total Amount:</span>
                <span className="text-lg font-bold">₨{total.toLocaleString()}</span>
              </div>
            </div>
          )}

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Add Sale</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
