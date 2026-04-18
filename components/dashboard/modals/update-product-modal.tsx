'use client'

import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useEffect } from 'react'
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

const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  price: z.number().min(1, 'Price must be greater than 0'),
  quantity: z.number().min(0, 'Quantity cannot be negative'),
  category: z.string().min(1, 'Category is required'),
})

type ProductFormData = z.infer<typeof productSchema>

interface UpdateProductModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: any) => void
  product: Product
}

const categories = ['Beverages', 'Groceries', 'Dairy', 'Bakery', 'Other']

export function UpdateProductModal({
  isOpen,
  onClose,
  onSubmit,
  product,
}: UpdateProductModalProps) {
  const { control, handleSubmit, formState: { errors }, reset } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product.name,
      price: product.price,
      quantity: product.quantity,
      category: product.category,
    },
  })

  useEffect(() => {
    reset({
      name: product.name,
      price: product.price,
      quantity: product.quantity,
      category: product.category,
    })
  }, [product, reset])

  const handleFormSubmit = (data: ProductFormData) => {
    onSubmit(data)
    reset()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update Product</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <FieldGroup>
            <FieldLabel htmlFor="name">Product Name</FieldLabel>
            <Controller
              control={control}
              name="name"
              render={({ field }) => (
                <Input id="name" {...field} />
              )}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </FieldGroup>

          <FieldGroup>
            <FieldLabel htmlFor="price">Price (₨)</FieldLabel>
            <Controller
              control={control}
              name="price"
              render={({ field }) => (
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  {...field}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                />
              )}
            />
            {errors.price && (
              <p className="text-sm text-destructive">{errors.price.message}</p>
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
                  min="0"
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
            <FieldLabel htmlFor="category">Category</FieldLabel>
            <Controller
              control={control}
              name="category"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.category && (
              <p className="text-sm text-destructive">{errors.category.message}</p>
            )}
          </FieldGroup>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Update Product</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
