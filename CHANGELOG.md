# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - Phase 3 Expansion - 2025-01-XX

### Added

#### Domain Model Expansion
- **SellerProfile**: Extended seller information with bio, verification, statistics
- **Wishlist**: Save/favorite listings functionality
- **Conversation**: Messaging system between buyers and sellers
- **Message**: Individual messages within conversations
- **ListingImage**: Support for multiple images per listing
- **Transaction**: Detailed payment/currency transaction tracking
- **ListingView**: Analytics for tracking listing views
- **Tag**: Flexible tagging system beyond categories
- **ListingTagLink**: Many-to-many relationship for tags

#### Enhanced Entities
- Added `viewCount`, `publishedAt`, and `metadata` fields to Listing
- Added `metadata` field to Order for extensibility
- Added `updatedAt` to OrderReview
- Additional indexes for performance optimization

#### Infrastructure & Utilities
- **Logging System** (`lib/logger.ts`): Structured logging with context and levels
- **Metrics System** (`lib/metrics.ts`): Counter, gauge, and histogram abstractions
- **Error Handling** (`lib/errors.ts`): Centralized error types and API error handler
- **Event System** (`lib/events.ts`): Typed domain events with event bus
- **Storage Adapter** (`lib/adapters/storage.ts`): Abstract storage interface

#### Documentation
- **Phase 3 Overview** (`docs/PHASE3_OVERVIEW.md`): Comprehensive implementation plan
- **CHANGELOG.md**: Version tracking and migration guides

### Changed
- Enhanced Prisma schema with 9 new models and improved relationships
- Improved type safety across the application
- Better separation of concerns with adapter pattern

### Technical Improvements
- Centralized error handling with consistent API responses
- Structured logging for better debugging and monitoring
- Metrics collection for business and performance tracking
- Event-driven architecture for loose coupling
- Extensibility through adapter interfaces

## [0.1.0] - Phase 2 Foundation - 2025-01-XX

### Added
- Initial marketplace platform implementation
- Core domain models: Listing, Order, OrderReview, ListingCategory
- Full CRUD API routes for all entities
- Marketplace browse UI with category filtering
- Seller dashboard for managing listings and orders
- Integration hooks for economy-core and notifications (stubs)
- Docker and docker-compose configuration
- Vitest test setup with basic order lifecycle tests
- Seed data with 8 sample listings
- Comprehensive README documentation

### Features
- List services/products with flexible pricing
- Internal currency support
- Order lifecycle management (pending → accepted → fulfilled)
- Review system with 5-star ratings
- Category-based organization
- Responsive UI with dark mode support

## Migration Guide

### From 0.1.0 to 0.2.0

#### Database Migration
The schema has been significantly expanded. To migrate:

```bash
# Generate new Prisma client
npm run db:generate

# Push schema changes (development)
npm run db:push

# Or create and apply migration (production)
npm run db:migrate
```

#### Breaking Changes
None - this release is fully backward compatible. All new features are additive.

#### New Environment Variables
No new required environment variables, but recommended to add:

```env
# Logging level (optional)
LOG_LEVEL=info  # debug, info, warn, error
```

#### Code Changes
If you're using the API:

1. **Error Responses**: All API errors now follow a consistent format:
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message",
    "details": {},
    "timestamp": "ISO-8601 timestamp"
  }
}
```

2. **New Fields**: Listing model now includes:
- `viewCount`: Number of times viewed
- `publishedAt`: When the listing was published
- `metadata`: JSON field for custom data

3. **Events**: You can now subscribe to domain events:
```typescript
import { eventBus, EventTypes } from '@/lib/events';

eventBus.on(EventTypes.ORDER_CREATED, async (event) => {
  // Handle order created event
});
```

#### Recommended Actions
1. Review new domain models and plan integration
2. Set up event handlers for notifications
3. Implement custom adapters for production (storage, payments, etc.)
4. Add business-specific validation rules
5. Configure production logging provider

## Upcoming

### [0.3.0] - Planned Features
- Complete wishlist API and UI implementation
- Full messaging system with real-time updates
- Seller profile pages with aggregated stats
- Image upload functionality
- Advanced search and filtering
- Analytics dashboard
- Rate limiting and security enhancements
- Performance optimizations
- Comprehensive E2E tests

### Future Considerations
- Real-time notifications via WebSockets
- Mobile app support
- Multi-language support (i18n)
- Advanced reporting and exports
- Integration with external payment processors
- Dispute resolution system
- Subscription/recurring services
