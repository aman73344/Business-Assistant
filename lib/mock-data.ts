export interface Product {
  id: string
  name: string
  price: number
  quantity: number
  category: string
}

export interface Sale {
  id: string
  productId: string
  productName: string
  quantity: number
  price: number
  total: number
  paymentType: 'Cash' | 'Card' | 'Digital'
  date: string
}

export interface AIInsight {
  id: string
  title: string
  description: string
}

export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Coca-Cola 330ml',
    price: 50,
    quantity: 45,
    category: 'Beverages',
  },
  {
    id: '2',
    name: 'Pepsi 330ml',
    price: 50,
    quantity: 8,
    category: 'Beverages',
  },
  {
    id: '3',
    name: 'Sprite 330ml',
    price: 50,
    quantity: 12,
    category: 'Beverages',
  },
  {
    id: '4',
    name: 'Rice (5kg)',
    price: 800,
    quantity: 4,
    category: 'Groceries',
  },
  {
    id: '5',
    name: 'Sugar (1kg)',
    price: 180,
    quantity: 25,
    category: 'Groceries',
  },
  {
    id: '6',
    name: 'Salt (1kg)',
    price: 60,
    quantity: 18,
    category: 'Groceries',
  },
  {
    id: '7',
    name: 'Milk (1L)',
    price: 220,
    quantity: 15,
    category: 'Dairy',
  },
  {
    id: '8',
    name: 'Yogurt (400g)',
    price: 150,
    quantity: 22,
    category: 'Dairy',
  },
  {
    id: '9',
    name: 'Bread (White)',
    price: 100,
    quantity: 9,
    category: 'Bakery',
  },
  {
    id: '10',
    name: 'Butter (200g)',
    price: 280,
    quantity: 16,
    category: 'Dairy',
  },
]

export const mockSales: Sale[] = [
  {
    id: '1',
    productId: '1',
    productName: 'Coca-Cola 330ml',
    quantity: 3,
    price: 50,
    total: 150,
    paymentType: 'Cash',
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  },
  {
    id: '2',
    productId: '5',
    productName: 'Sugar (1kg)',
    quantity: 2,
    price: 180,
    total: 360,
    paymentType: 'Card',
    date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  },
  {
    id: '3',
    productId: '7',
    productName: 'Milk (1L)',
    quantity: 4,
    price: 220,
    total: 880,
    paymentType: 'Digital',
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  },
  {
    id: '4',
    productId: '2',
    productName: 'Pepsi 330ml',
    quantity: 5,
    price: 50,
    total: 250,
    paymentType: 'Cash',
    date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  },
  {
    id: '5',
    productId: '1',
    productName: 'Coca-Cola 330ml',
    quantity: 6,
    price: 50,
    total: 300,
    paymentType: 'Card',
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  },
  {
    id: '6',
    productId: '8',
    productName: 'Yogurt (400g)',
    quantity: 3,
    price: 150,
    total: 450,
    paymentType: 'Cash',
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  },
  {
    id: '7',
    productId: '4',
    productName: 'Rice (5kg)',
    quantity: 1,
    price: 800,
    total: 800,
    paymentType: 'Digital',
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  },
  {
    id: '8',
    productId: '3',
    productName: 'Sprite 330ml',
    quantity: 4,
    price: 50,
    total: 200,
    paymentType: 'Cash',
    date: new Date().toISOString().split('T')[0],
  },
  {
    id: '9',
    productId: '10',
    productName: 'Butter (200g)',
    quantity: 2,
    price: 280,
    total: 560,
    paymentType: 'Card',
    date: new Date().toISOString().split('T')[0],
  },
  {
    id: '10',
    productId: '1',
    productName: 'Coca-Cola 330ml',
    quantity: 8,
    price: 50,
    total: 400,
    paymentType: 'Cash',
    date: new Date().toISOString().split('T')[0],
  },
  {
    id: '11',
    productId: '6',
    productName: 'Salt (1kg)',
    quantity: 2,
    price: 60,
    total: 120,
    paymentType: 'Cash',
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  },
  {
    id: '12',
    productId: '7',
    productName: 'Milk (1L)',
    quantity: 5,
    price: 220,
    total: 1100,
    paymentType: 'Card',
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  },
  {
    id: '13',
    productId: '2',
    productName: 'Pepsi 330ml',
    quantity: 2,
    price: 50,
    total: 100,
    paymentType: 'Cash',
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  },
  {
    id: '14',
    productId: '9',
    productName: 'Bread (White)',
    quantity: 3,
    price: 100,
    total: 300,
    paymentType: 'Cash',
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  },
  {
    id: '15',
    productId: '5',
    productName: 'Sugar (1kg)',
    quantity: 1,
    price: 180,
    total: 180,
    paymentType: 'Digital',
    date: new Date().toISOString().split('T')[0],
  },
]

export const mockAIInsights: AIInsight[] = [
  {
    id: '1',
    title: 'Low Stock Alert',
    description: 'Pepsi (330ml) is running low with only 8 units left. Consider restocking soon to avoid stockouts.',
  },
  {
    id: '2',
    title: 'Top Seller',
    description: 'Coca-Cola (330ml) is your best-selling product. It has generated ₨2,450 in the last 7 days.',
  },
  {
    id: '3',
    title: 'Weekend Trends',
    description: 'Sales typically increase by 40% on weekends. Stock up on high-demand items Friday morning.',
  },
  {
    id: '4',
    title: 'Product Opportunity',
    description: 'Dairy products have the highest profit margin (35%). Consider expanding this category.',
  },
  {
    id: '5',
    title: 'Payment Trends',
    description: 'Cash payments represent 60% of transactions. Consider promoting digital payments for efficiency.',
  },
  {
    id: '6',
    title: 'Inventory Warning',
    description: 'Rice (5kg) stock will last 4 days at current sales rate. Plan restocking accordingly.',
  },
]

export const mockChartData = [
  { date: 'Mon', sales: 2400, revenue: 4000 },
  { date: 'Tue', sales: 1398, revenue: 3800 },
  { date: 'Wed', sales: 9800, revenue: 3908 },
  { date: 'Thu', sales: 3908, revenue: 4300 },
  { date: 'Fri', sales: 4800, revenue: 4400 },
  { date: 'Sat', sales: 8000, revenue: 5000 },
  { date: 'Sun', sales: 3490, revenue: 4300 },
]

export const mockTopProducts = [
  { name: 'Coca-Cola', sales: 2450 },
  { name: 'Milk', sales: 1980 },
  { name: 'Sugar', sales: 540 },
  { name: 'Rice', sales: 800 },
  { name: 'Butter', sales: 560 },
]
