/**
 * Domain event system
 * Provides typed events and event bus for loose coupling between components
 */

import { logger } from './logger';

/**
 * Base domain event interface
 */
export interface DomainEvent<T = any> {
  type: string;
  timestamp: Date;
  payload: T;
  metadata?: Record<string, any>;
}

/**
 * Event handler function type
 */
export type EventHandler<T = any> = (event: DomainEvent<T>) => Promise<void> | void;

/**
 * Event bus for publishing and subscribing to domain events
 */
class EventBus {
  private handlers: Map<string, EventHandler[]> = new Map();

  /**
   * Subscribe to an event type
   */
  on<T = any>(eventType: string, handler: EventHandler<T>): () => void {
    const handlers = this.handlers.get(eventType) || [];
    handlers.push(handler as EventHandler);
    this.handlers.set(eventType, handlers);

    logger.debug('Event handler registered', { eventType });

    // Return unsubscribe function
    return () => {
      const currentHandlers = this.handlers.get(eventType) || [];
      const index = currentHandlers.indexOf(handler as EventHandler);
      if (index > -1) {
        currentHandlers.splice(index, 1);
        this.handlers.set(eventType, currentHandlers);
      }
    };
  }

  /**
   * Publish an event to all registered handlers
   */
  async emit<T = any>(eventType: string, payload: T, metadata?: Record<string, any>): Promise<void> {
    const event: DomainEvent<T> = {
      type: eventType,
      timestamp: new Date(),
      payload,
      metadata,
    };

    const handlers = this.handlers.get(eventType) || [];

    logger.info('Event emitted', {
      eventType,
      handlerCount: handlers.length,
      payload: JSON.stringify(payload).substring(0, 100),
    });

    // Execute all handlers (in parallel for performance, but could be sequential if order matters)
    await Promise.all(
      handlers.map(async (handler) => {
        try {
          await handler(event);
        } catch (error) {
          logger.error(
            `Error handling event ${eventType}`,
            error as Error,
            { eventType }
          );
          // Continue processing other handlers even if one fails
        }
      })
    );
  }

  /**
   * Clear all handlers (useful for testing)
   */
  clear(): void {
    this.handlers.clear();
  }

  /**
   * Get number of handlers for an event type
   */
  getHandlerCount(eventType: string): number {
    return (this.handlers.get(eventType) || []).length;
  }
}

// Singleton event bus
export const eventBus = new EventBus();

/**
 * Domain event types
 */
export const EventTypes = {
  // Listing events
  LISTING_CREATED: 'listing.created',
  LISTING_PUBLISHED: 'listing.published',
  LISTING_PAUSED: 'listing.paused',
  LISTING_ARCHIVED: 'listing.archived',
  LISTING_VIEWED: 'listing.viewed',

  // Order events
  ORDER_CREATED: 'order.created',
  ORDER_ACCEPTED: 'order.accepted',
  ORDER_FULFILLED: 'order.fulfilled',
  ORDER_CANCELLED: 'order.cancelled',

  // Review events
  REVIEW_CREATED: 'review.created',

  // Wishlist events
  WISHLIST_ADDED: 'wishlist.added',
  WISHLIST_REMOVED: 'wishlist.removed',

  // Conversation events
  CONVERSATION_STARTED: 'conversation.started',
  MESSAGE_SENT: 'message.sent',
  MESSAGE_READ: 'message.read',

  // Transaction events
  TRANSACTION_CREATED: 'transaction.created',
  TRANSACTION_COMPLETED: 'transaction.completed',
  TRANSACTION_FAILED: 'transaction.failed',

  // Seller profile events
  SELLER_PROFILE_CREATED: 'seller_profile.created',
  SELLER_PROFILE_UPDATED: 'seller_profile.updated',
  SELLER_VERIFIED: 'seller.verified',
} as const;

/**
 * Typed event payload interfaces
 */
export interface ListingCreatedPayload {
  listingId: string;
  communityId: string;
  sellerMemberId: string;
  title: string;
  priceAmount: number;
  priceCurrencyCode: string;
  isInternalCurrency: boolean;
}

export interface ListingPublishedPayload {
  listingId: string;
  communityId: string;
  sellerMemberId: string;
}

export interface OrderCreatedPayload {
  orderId: string;
  listingId: string;
  buyerMemberId: string;
  sellerMemberId: string;
  totalAmount: number;
  currencyCode: string;
  isInternalCurrency: boolean;
}

export interface OrderStatusChangedPayload {
  orderId: string;
  listingId: string;
  buyerMemberId: string;
  sellerMemberId: string;
  oldStatus: string;
  newStatus: string;
}

export interface ReviewCreatedPayload {
  reviewId: string;
  orderId: string;
  listingId: string;
  buyerMemberId: string;
  sellerMemberId: string;
  rating: number;
}

export interface WishlistAddedPayload {
  wishlistId: string;
  memberId: string;
  listingId: string;
  communityId: string;
}

export interface ConversationStartedPayload {
  conversationId: string;
  listingId: string;
  buyerMemberId: string;
  sellerMemberId: string;
  communityId: string;
}

export interface MessageSentPayload {
  messageId: string;
  conversationId: string;
  senderMemberId: string;
  recipientMemberId: string;
}

/**
 * Helper function to emit typed events
 */
export const emitEvent = {
  listingCreated: (payload: ListingCreatedPayload) =>
    eventBus.emit(EventTypes.LISTING_CREATED, payload),

  listingPublished: (payload: ListingPublishedPayload) =>
    eventBus.emit(EventTypes.LISTING_PUBLISHED, payload),

  orderCreated: (payload: OrderCreatedPayload) =>
    eventBus.emit(EventTypes.ORDER_CREATED, payload),

  orderStatusChanged: (payload: OrderStatusChangedPayload, status: string) =>
    eventBus.emit(`order.${status}` as any, payload),

  reviewCreated: (payload: ReviewCreatedPayload) =>
    eventBus.emit(EventTypes.REVIEW_CREATED, payload),

  wishlistAdded: (payload: WishlistAddedPayload) =>
    eventBus.emit(EventTypes.WISHLIST_ADDED, payload),

  conversationStarted: (payload: ConversationStartedPayload) =>
    eventBus.emit(EventTypes.CONVERSATION_STARTED, payload),

  messageSent: (payload: MessageSentPayload) =>
    eventBus.emit(EventTypes.MESSAGE_SENT, payload),
};

/**
 * Register default event handlers
 * This can be called on application startup
 */
export function registerDefaultEventHandlers(): void {
  // Example: Log all events in development
  if (process.env.NODE_ENV === 'development') {
    Object.values(EventTypes).forEach((eventType) => {
      eventBus.on(eventType, async (event) => {
        logger.debug('Domain event processed', {
          type: event.type,
          payload: event.payload,
        });
      });
    });
  }

  // You can register more handlers here for:
  // - Sending notifications
  // - Updating analytics
  // - Triggering workflows
  // - Syncing with external systems
}
