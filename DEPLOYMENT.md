# BizAI Backend Deployment Guide

## Prerequisites

1. **Neon PostgreSQL Database**
   - Create a Neon project at https://neon.tech
   - Get your `DATABASE_URL` connection string

2. **Stack Auth Integration** (for production)
   - Set up Stack Auth account
   - Get your API keys and project ID

3. **Vercel Account**
   - For deploying the Next.js application

## Setup Instructions

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment Variables

Create a `.env.local` file:

```env
DATABASE_URL=postgresql://user:password@host/database
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Stack Auth (when ready to integrate)
# STACK_SECRET_SERVER_KEY=your_secret_key
# NEXT_PUBLIC_STACK_PROJECT_ID=your_project_id
# NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY=your_public_key
```

### 3. Set Up Database

Generate and run migrations:

```bash
# Generate migration files
pnpm run db:generate

# Apply migrations to Neon
pnpm run db:push
```

### 4. Start Development Server

```bash
pnpm run dev
```

The application will be available at `http://localhost:3000`

## API Endpoints

### Products
- `GET /api/products` - List all products (with filtering and pagination)
- `POST /api/products` - Create new product
- `GET /api/products/[id]` - Get product details
- `PUT /api/products/[id]` - Update product
- `DELETE /api/products/[id]` - Delete product

### Sales
- `GET /api/sales` - List all sales (with filtering)
- `POST /api/sales` - Create new sale (auto-deducts inventory)
- `GET /api/sales/[id]` - Get sale details
- `DELETE /api/sales/[id]` - Delete sale (restores inventory)

### Dashboard
- `GET /api/dashboard/metrics` - Get KPI metrics

### Reports
- `GET /api/reports/summary` - Revenue summary for date range
- `GET /api/reports/breakdown` - Sales breakdown by category

### Settings
- `GET /api/settings` - Get user settings
- `PUT /api/settings` - Update user settings

## Testing

### Manual API Testing

Use Postman or curl:

```bash
# Get all products
curl http://localhost:3000/api/products

# Create a product
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Product",
    "category": "Electronics",
    "price": 99.99,
    "cost": 50.00,
    "sku": "TEST-001",
    "stockQuantity": 10
  }'
```

### Frontend Testing

1. Open http://localhost:3000
2. Navigate to Dashboard page
3. Check if metrics are loading from API
4. Test adding products and sales through the UI

## Database Schema

The application uses the following tables:

- **users** - User accounts and settings
- **products** - Product inventory
- **sales** - Sales transactions
- **inventory_log** - Inventory change history

## Performance Optimization

1. **Caching**
   - API responses are cached for 5 minutes by default
   - Cache is invalidated on write operations

2. **Database Indexes**
   - Indexes on frequently queried columns (user_id, created_at, etc.)
   - Composite indexes for common filter combinations

3. **Pagination**
   - API endpoints support pagination with limit/offset
   - Default limit: 10, max limit: 100

## Security Features

1. **Input Validation**
   - All inputs validated with Zod schemas
   - Type-safe request/response handling

2. **Rate Limiting**
   - General endpoints: 100 requests/minute
   - Auth endpoints: 5 requests/minute
   - Sales endpoints: 50 requests/minute

3. **SQL Injection Prevention**
   - Drizzle ORM parameterizes all queries
   - No raw SQL queries used

4. **CORS Configuration**
   - Configured for specified origins
   - Proper headers set for security

## Troubleshooting

### Database Connection Error
```
Error: DATABASE_URL environment variable is not set
```
- Ensure `.env.local` has DATABASE_URL
- Check Neon connection string is correct

### Migration Failures
```
Error: relation "products" already exists
```
- Run migrations only once
- If repeating, drop tables manually in Neon console first

### API Returns 401 Unauthorized
- Check if authentication is properly set up
- Verify auth token in localStorage
- Check API auth middleware implementation

## Deployment to Vercel

1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel Settings
4. Deploy!

```bash
git push origin main
```

## Monitoring

Monitor your deployment with:
- Vercel Analytics
- Neon database metrics
- API error logs in Vercel dashboard

## Next Steps

1. Implement Stack Auth integration for production
2. Add proper error logging and monitoring
3. Set up CI/CD pipeline
4. Add comprehensive test suite
5. Implement webhook handlers for async operations
