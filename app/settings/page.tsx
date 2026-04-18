'use client'

import { useState, useEffect } from 'react'
import { useTheme } from 'next-themes'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FieldGroup, FieldLabel } from '@/components/ui/field'
import Link from 'next/link'

const settingsSchema = z.object({
  storeName: z.string().min(1, 'Store name is required'),
  location: z.string().min(1, 'Location is required'),
  contact: z.string().min(1, 'Contact number is required'),
  currency: z.string(),
})

type SettingsFormData = z.infer<typeof settingsSchema>

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const [isSaved, setIsSaved] = useState(false)
  const [isClient, setIsClient] = useState(false)

  const { control, handleSubmit, formState: { errors } } = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      storeName: 'My Store',
      location: 'Lahore, Pakistan',
      contact: '+92-300-1234567',
      currency: 'PKR',
    },
  })

  useEffect(() => {
    setIsClient(true)
  }, [])

  const handleFormSubmit = (data: SettingsFormData) => {
    // Save to localStorage
    localStorage.setItem('storeSettings', JSON.stringify(data))
    setIsSaved(true)
    setTimeout(() => setIsSaved(false), 3000)
  }

  if (!isClient) {
    return null
  }

  return (
    <div className="space-y-8 p-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Link href="/" className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-3xl font-bold">Settings</h1>
      </div>

      {/* Store Information */}
      <Card>
        <CardHeader>
          <CardTitle>Store Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
            <FieldGroup>
              <FieldLabel htmlFor="store-name">Store Name</FieldLabel>
              <Controller
                control={control}
                name="storeName"
                render={({ field }) => (
                  <Input id="store-name" {...field} />
                )}
              />
              {errors.storeName && (
                <p className="text-sm text-destructive">{errors.storeName.message}</p>
              )}
            </FieldGroup>

            <FieldGroup>
              <FieldLabel htmlFor="location">Location</FieldLabel>
              <Controller
                control={control}
                name="location"
                render={({ field }) => (
                  <Input id="location" {...field} />
                )}
              />
              {errors.location && (
                <p className="text-sm text-destructive">{errors.location.message}</p>
              )}
            </FieldGroup>

            <FieldGroup>
              <FieldLabel htmlFor="contact">Contact Number</FieldLabel>
              <Controller
                control={control}
                name="contact"
                render={({ field }) => (
                  <Input id="contact" {...field} />
                )}
              />
              {errors.contact && (
                <p className="text-sm text-destructive">{errors.contact.message}</p>
              )}
            </FieldGroup>

            <FieldGroup>
              <FieldLabel htmlFor="currency">Currency</FieldLabel>
              <Controller
                control={control}
                name="currency"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="currency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PKR">Pakistan Rupee (₨)</SelectItem>
                      <SelectItem value="USD">US Dollar ($)</SelectItem>
                      <SelectItem value="EUR">Euro (€)</SelectItem>
                      <SelectItem value="GBP">British Pound (£)</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </FieldGroup>

            <Button type="submit" className="w-full">
              Save Settings
            </Button>

            {isSaved && (
              <p className="text-sm text-green-600 text-center">
                Settings saved successfully!
              </p>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Theme Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FieldGroup>
            <FieldLabel htmlFor="theme">Theme</FieldLabel>
            <Select value={theme || 'light'} onValueChange={setTheme}>
              <SelectTrigger id="theme">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Light Mode</SelectItem>
                <SelectItem value="dark">Dark Mode</SelectItem>
                <SelectItem value="system">System Preference</SelectItem>
              </SelectContent>
            </Select>
          </FieldGroup>
          <p className="text-sm text-muted-foreground">
            Choose your preferred appearance for the dashboard
          </p>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardHeader>
          <CardTitle>About BizAI</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium mb-2">Version</p>
            <p className="text-sm text-muted-foreground">1.0.0</p>
          </div>
          <div>
            <p className="text-sm font-medium mb-2">Description</p>
            <p className="text-sm text-muted-foreground">
              BizAI is a smart POS and inventory management system designed for small businesses. It helps you track sales, manage inventory, and make data-driven decisions with AI-powered insights.
            </p>
          </div>
          <div>
            <p className="text-sm font-medium mb-2">Contact Support</p>
            <p className="text-sm text-muted-foreground">
              For questions or support, contact: support@bizai.app
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
