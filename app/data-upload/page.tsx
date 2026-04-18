'use client'

import { useState, useRef } from 'react'
import { Upload, FileText, CheckCircle, AlertCircle, Download, ArrowLeft, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Link from 'next/link'

const PRODUCTS_CSV_SAMPLE = `name,category,price,cost,stock_quantity,sku,description
Coca-Cola 500ml,Beverages,2.50,1.20,100,BEV-001,Carbonated soft drink
Pepsi 500ml,Beverages,2.50,1.20,80,BEV-002,Carbonated soft drink
Whole Milk 1L,Dairy,3.99,2.50,50,DRY-001,Fresh whole milk`

const SALES_CSV_SAMPLE = `product_sku,quantity,unit_price,total_amount,payment_method,date,notes
BEV-001,2,2.50,5.00,cash,2024-01-15,Customer purchase
BEV-002,1,2.50,2.50,card,2024-01-15,Walk-in customer
DRY-001,3,3.99,11.97,cash,2024-01-16,Weekly groceries`

export default function DataUploadPage() {
  const [isUploading, setIsUploading] = useState(false)
  const [result, setResult] = useState<{ imported: number; total: number; errors: string[] } | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0])
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0])
    }
  }

  const downloadSample = (type: 'products' | 'sales') => {
    const content = type === 'products' ? PRODUCTS_CSV_SAMPLE : SALES_CSV_SAMPLE
    const blob = new Blob([content], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sample_${type}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleUpload = async (dataType: string) => {
    if (!selectedFile) return

    setIsUploading(true)
    setResult(null)

    const formData = new FormData()
    formData.append('file', selectedFile)
    formData.append('dataType', dataType)

    try {
      const response = await fetch('/api/data/upload', {
        method: 'POST',
        body: formData,
      })
      const data = await response.json()
      setResult(data)
    } catch (error) {
      setResult({ imported: 0, total: 0, errors: ['Upload failed'] })
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 max-w-4xl">
        <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Upload className="h-8 w-8 text-primary" />
            Import Your Data
          </h1>
          <p className="text-muted-foreground mt-2">
            Upload CSV files to import your products and sales data. Get started with AI insights in minutes.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 mb-8">
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Supported Formats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium">CSV Files</p>
                  <p className="text-sm text-muted-foreground">Comma-separated values from Excel, Google Sheets, or any POS system</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium">Automatic Column Detection</p>
                  <p className="text-sm text-muted-foreground">Flexible column names - we figure out what each column means</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium">Smart Matching</p>
                  <p className="text-sm text-muted-foreground">Sales auto-link to products via SKU or name</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-green-500/20 bg-green-500/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                Quick Start
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>1. Download sample CSV below</p>
              <p>2. Fill in your data (or export from Excel)</p>
              <p>3. Upload and watch AI analyze it</p>
              <p className="text-muted-foreground">No technical skills needed!</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="products" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="products">Import Products</TabsTrigger>
            <TabsTrigger value="sales">Import Sales</TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Upload Products CSV</CardTitle>
                <CardDescription>
                  Import your product inventory. Columns: name, category, price, cost, stock_quantity, sku, description
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button variant="outline" onClick={() => downloadSample('products')} className="gap-2">
                  <Download className="h-4 w-4" />
                  Download Sample CSV
                </Button>

                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                    dragActive ? 'border-primary bg-primary/5' : 'border-border'
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  
                  {selectedFile ? (
                    <div className="flex items-center justify-center gap-3">
                      <FileText className="h-8 w-8 text-primary" />
                      <div className="text-left">
                        <p className="font-medium">{selectedFile.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {(selectedFile.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => setSelectedFile(null)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div>
                      <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="mb-2">Drag & drop your CSV file here, or</p>
                      <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
                        Browse Files
                      </Button>
                    </div>
                  )}
                </div>

                <Button 
                  onClick={() => handleUpload('products')} 
                  disabled={!selectedFile || isUploading}
                  className="w-full"
                >
                  {isUploading ? 'Importing...' : 'Import Products'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sales" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Upload Sales CSV</CardTitle>
                <CardDescription>
                  Import your sales transactions. Columns: product_sku (or product_name), quantity, unit_price, total_amount, payment_method, date
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button variant="outline" onClick={() => downloadSample('sales')} className="gap-2">
                  <Download className="h-4 w-4" />
                  Download Sample CSV
                </Button>

                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                    dragActive ? 'border-primary bg-primary/5' : 'border-border'
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  
                  {selectedFile ? (
                    <div className="flex items-center justify-center gap-3">
                      <FileText className="h-8 w-8 text-primary" />
                      <div className="text-left">
                        <p className="font-medium">{selectedFile.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {(selectedFile.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => setSelectedFile(null)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div>
                      <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="mb-2">Drag & drop your CSV file here, or</p>
                      <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
                        Browse Files
                      </Button>
                    </div>
                  )}
                </div>

                <Button 
                  onClick={() => handleUpload('sales')} 
                  disabled={!selectedFile || isUploading}
                  className="w-full"
                >
                  {isUploading ? 'Importing...' : 'Import Sales'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {result && (
          <Card className={result.imported > 0 ? 'border-green-500/20 mt-6' : 'border-red-500/20 mt-6'}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {result.imported > 0 ? (
                  <CheckCircle className="h-6 w-6 text-green-500" />
                ) : (
                  <AlertCircle className="h-6 w-6 text-red-500" />
                )}
                Import Result
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-medium">
                {result.imported} of {result.total} records imported successfully
              </p>
              {result.errors.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-medium text-muted-foreground mb-2">Errors ({result.errors.length}):</p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {result.errors.slice(0, 5).map((err, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <AlertCircle className="h-4 w-4 mt-0.5 text-orange-500" />
                        {err}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Card className="mt-6 border-orange-500/20">
          <CardHeader>
            <CardTitle className="text-lg">Export Tips</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="font-medium">From Excel/Google Sheets:</p>
              <p className="text-muted-foreground">File → Save As → CSV (Comma delimited)</p>
            </div>
            <div>
              <p className="font-medium">From Square POS:</p>
              <p className="text-muted-foreground">Reports → Export → Products/Sales as CSV</p>
            </div>
            <div>
              <p className="font-medium">From Shopify:</p>
              <p className="text-muted-foreground">Products → Export → CSV</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
