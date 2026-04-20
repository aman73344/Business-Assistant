# BizAI - Business Assistant SaaS

A smart POS (Point of Sale) and inventory management system for small businesses with AI-powered insights.

## Features

- **Dashboard** - Real-time KPIs (Revenue, Sales, Profit, Low Stock Alerts)
- **Sales Management** - Record transactions by payment method
- **Inventory Management** - Product tracking with reorder alerts
- **Reports** - Date range filtering with CSV export
- **Data Import** - CSV drag-and-drop upload
- **AI Insights** - Business intelligence powered by OpenRouter

## Tech Stack

- Next.js 16.2 (App Router)
- Neon PostgreSQL + Drizzle ORM
- NextAuth v5
- Radix UI + Tailwind CSS 4
- OpenRouter API (AI)

## Getting Started

```bash
# Install dependencies
pnpm install

# Generate database schema
pnpm run db:generate

# Push schema to database
pnpm run db:push

# Start development server
pnpm run dev
```

## Environment Variables

Create `.env.local` file:

```env
DATABASE_URL=postgresql://...
NEXT_PUBLIC_APP_URL=http://localhost:3000
AUTH_SECRET=your-secret
OPENROUTER_API_KEY=sk-or-v1-...
```

## Project Structure

```
app/
├── api/              # API routes
├── dashboard/        # Main dashboard
├── sales/            # Sales management
├── inventory/       # Product inventory
├── reports/          # Reports & analytics
├── settings/         # Store settings
├── data-upload/     # CSV import
└── login/           # Authentication

components/
├── dashboard/       # Dashboard components
├── layout/          # Navbar, sidebar
└── ui/              # Radix UI components
```

## License

MIT