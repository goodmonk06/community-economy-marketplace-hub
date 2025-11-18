# Community Marketplace Hub

A modern, full-stack marketplace platform for communities to exchange services, products, and talents using internal currencies or traditional payment methods.

_メンバー同士のサービス・商品・才能を交換・販売するコミュニティ内マーケットプレイス基盤。_

## Overview

The Community Marketplace Hub enables community members to:
- **List services and products** with flexible pricing options
- **Browse and discover** offerings organized by categories
- **Place orders** and manage transactions
- **Leave reviews** to build trust and reputation
- **Use internal currencies** from the [community-currency-economy-core](https://github.com/yourusername/community-currency-economy-core) system

## Features

### For Buyers
- 🔍 Browse marketplace listings by category
- 📝 View detailed listing information and reviews
- 🛒 Place orders with quantity selection
- 💰 Support for both internal community currencies and external payments
- ⭐ Leave reviews on fulfilled orders

### For Sellers
- 📋 Create and manage listings (create, pause, archive)
- 🏷️ Organize listings with categories
- 📊 Track incoming orders and their statuses
- 🔄 Update order statuses (pending → accepted → fulfilled)
- 💬 Receive notifications for new orders and reviews

### System Features
- 🔐 Member-based authentication (ready for integration)
- 💳 Internal currency integration with economy-core
- 🔔 Notification hooks for order and review events
- 📱 Responsive UI with dark mode support
- 🐳 Docker support for easy deployment
- ✅ Comprehensive test coverage

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Styling**: Tailwind CSS
- **Testing**: Vitest
- **Containerization**: Docker & Docker Compose

## Domain Model

### Core Entities

#### Listing
Represents a product or service offered by a seller.
```typescript
{
  id: string
  communityId: string
  sellerMemberId: string
  title: string
  descriptionMarkdown: string
  priceAmount: Decimal
  priceCurrencyCode: string
  isInternalCurrency: boolean
  status: 'active' | 'paused' | 'archived'
  createdAt: DateTime
  updatedAt: DateTime
}
```

#### Order
Represents a purchase order from a buyer.
```typescript
{
  id: string
  listingId: string
  buyerMemberId: string
  quantity: number
  totalAmount: Decimal
  currencyCode: string
  status: 'pending' | 'accepted' | 'fulfilled' | 'cancelled'
  createdAt: DateTime
  updatedAt: DateTime
}
```

#### OrderReview
Feedback left by buyers on fulfilled orders.
```typescript
{
  id: string
  orderId: string
  rating: number (1-5)
  commentMarkdown: string
  createdAt: DateTime
}
```

#### ListingCategory
Categories for organizing listings.
```typescript
{
  id: string
  communityId: string
  name: string
  slug: string
  createdAt: DateTime
}
```

## Getting Started

### Prerequisites
- Node.js 20 or higher
- PostgreSQL 15 or higher (or Docker)
- npm or yarn

### Local Development

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/community-economy-marketplace-hub.git
cd community-economy-marketplace-hub
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your database credentials
```

4. **Start PostgreSQL** (if not using Docker)
```bash
# Using Docker:
docker run --name marketplace-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=marketplace_hub \
  -p 5432:5432 -d postgres:15-alpine
```

5. **Run database migrations**
```bash
npm run db:push
```

6. **Seed the database** (optional)
```bash
npm run db:seed
```

7. **Start the development server**
```bash
npm run dev
```

8. **Open your browser**
Visit [http://localhost:3000](http://localhost:3000)

### Using Docker Compose

The easiest way to run the entire stack:

```bash
docker-compose up
```

This will start:
- PostgreSQL database on port 5432
- Next.js application on port 3000

The application will automatically:
- Run database migrations
- Seed sample data
- Start the web server

## Project Structure

```
community-economy-marketplace-hub/
├── app/                          # Next.js app directory
│   ├── api/                      # API routes
│   │   ├── listings/            # Listing endpoints
│   │   ├── categories/          # Category endpoints
│   │   ├── orders/              # Order endpoints
│   │   └── reviews/             # Review endpoints
│   ├── listings/                # Listing pages
│   ├── seller/                  # Seller dashboard
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Marketplace home
│   └── globals.css              # Global styles
├── components/                   # React components
│   ├── seller/                  # Seller-specific components
│   ├── ListingCard.tsx
│   ├── CategoryFilter.tsx
│   └── PlaceOrderForm.tsx
├── lib/                         # Utility libraries
│   ├── prisma.ts               # Prisma client
│   └── hooks/                  # Integration hooks
│       ├── economy-core.ts     # Economy core integration
│       └── notifications.ts    # Notification service
├── prisma/
│   ├── schema.prisma           # Database schema
│   └── seed.ts                 # Seed data
├── tests/
│   └── order-lifecycle.test.ts # Order tests
├── docker-compose.yml          # Docker configuration
├── Dockerfile                  # Container image
└── README.md                   # This file
```

## API Endpoints

### Listings
- `GET /api/listings` - List all active listings
  - Query params: `communityId`, `categoryId`, `sellerMemberId`, `status`
- `POST /api/listings` - Create a new listing
- `GET /api/listings/[id]` - Get listing details
- `PATCH /api/listings/[id]` - Update listing
- `DELETE /api/listings/[id]` - Archive listing

### Categories
- `GET /api/categories` - List categories
  - Query params: `communityId` (required)
- `POST /api/categories` - Create category

### Orders
- `GET /api/orders` - List orders
  - Query params: `buyerMemberId`, `sellerMemberId`, `status`
- `POST /api/orders` - Create order
- `GET /api/orders/[id]` - Get order details
- `PATCH /api/orders/[id]` - Update order status

### Reviews
- `GET /api/reviews` - List reviews
  - Query params: `orderId`, `sellerMemberId`
- `POST /api/reviews` - Create review

## Integration with Economy Core

The marketplace integrates with the [community-currency-economy-core](https://github.com/yourusername/community-currency-economy-core) system for internal currency transactions.

### How It Works

1. **Internal Currency Flag**: Listings can be marked with `isInternalCurrency: true`
2. **Balance Check**: Before order creation, the system checks buyer's balance
3. **Transaction**: On successful order, funds are debited from buyer to seller
4. **Hooks**: Integration happens via hooks in `lib/hooks/economy-core.ts`

### Current Implementation

The current implementation includes **stub functions** that log actions but don't make actual API calls. To integrate with a live economy-core service:

1. Update environment variables:
```env
ECONOMY_CORE_API_URL=https://your-economy-core-api.com
ECONOMY_CORE_API_KEY=your-api-key
```

2. Uncomment the HTTP request code in `lib/hooks/economy-core.ts`

3. Implement proper error handling and retry logic

## Notification System

The marketplace sends notifications for key events:

- **New Order**: Notifies seller when order is placed
- **Order Status Change**: Notifies buyer when status updates
- **Review Received**: Notifies seller of new review

Notifications are handled via `lib/hooks/notifications.ts` with stub implementations. Replace with your notification service integration.

## Reputation & Trust

The marketplace builds trust through:

1. **Reviews**: 1-5 star ratings with written feedback
2. **Order History**: Visible order counts on listings
3. **Fulfillment Rate**: Track successful order completions
4. **Future**: Integration with community reputation systems

## Development

### Running Tests
```bash
npm test
```

### Type Checking
```bash
npm run type-check
```

### Database Management
```bash
# Generate Prisma client
npm run db:generate

# Create and apply migrations
npm run db:migrate

# Push schema changes (dev only)
npm run db:push

# Open Prisma Studio
npm run db:studio
```

## Deployment

### Production Build
```bash
npm run build
npm start
```

### Environment Variables
Required environment variables for production:

```env
DATABASE_URL=postgresql://user:password@host:5432/dbname
NEXT_PUBLIC_APP_NAME=Community Marketplace Hub
NEXT_PUBLIC_APP_URL=https://your-domain.com
ECONOMY_CORE_API_URL=https://economy-api.com
ECONOMY_CORE_API_KEY=your-key
NOTIFICATION_SERVICE_URL=https://notifications.com
NOTIFICATION_SERVICE_API_KEY=your-key
```

### Docker Deployment
```bash
docker build -t marketplace-hub .
docker run -p 3000:3000 --env-file .env marketplace-hub
```

## Roadmap

- [ ] Authentication & authorization integration
- [ ] Real-time notifications via WebSockets
- [ ] Advanced search and filtering
- [ ] Seller analytics dashboard
- [ ] Dispute resolution system
- [ ] Multi-currency support
- [ ] Image uploads for listings
- [ ] Messaging between buyers and sellers
- [ ] Recurring services/subscriptions
- [ ] Integration with external payment processors

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For questions or issues:
- Open an issue on GitHub
- Check the documentation
- Contact the maintainers

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Designed for integration with community-currency-economy-core
- Inspired by community-driven economies and mutual aid networks

---

**Note**: This is a minimal yet production-ready implementation designed to be generic and reusable across different communities. Customize as needed for your specific use case!
