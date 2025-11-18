import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { prisma } from '@/lib/prisma';

describe('Order Lifecycle', () => {
  let testCommunityId: string;
  let testCategoryId: string;
  let testListingId: string;
  let testOrderId: string;
  const sellerMemberId = 'test-seller-001';
  const buyerMemberId = 'test-buyer-001';

  beforeAll(async () => {
    // Setup test data
    testCommunityId = 'test-community-001';

    // Create a test category
    const category = await prisma.listingCategory.create({
      data: {
        communityId: testCommunityId,
        name: 'Test Category',
        slug: 'test-category',
      },
    });
    testCategoryId = category.id;

    // Create a test listing
    const listing = await prisma.listing.create({
      data: {
        communityId: testCommunityId,
        sellerMemberId,
        title: 'Test Coaching Session',
        descriptionMarkdown: 'A test coaching session for unit tests',
        priceAmount: 50.0,
        priceCurrencyCode: 'USD',
        isInternalCurrency: false,
        status: 'active',
        categories: {
          create: {
            categoryId: testCategoryId,
          },
        },
      },
    });
    testListingId = listing.id;
  });

  afterAll(async () => {
    // Cleanup test data
    await prisma.orderReview.deleteMany({
      where: { order: { listingId: testListingId } },
    });
    await prisma.order.deleteMany({
      where: { listingId: testListingId },
    });
    await prisma.listingCategoryLink.deleteMany({
      where: { listingId: testListingId },
    });
    await prisma.listing.deleteMany({
      where: { id: testListingId },
    });
    await prisma.listingCategory.deleteMany({
      where: { id: testCategoryId },
    });
    await prisma.$disconnect();
  });

  it('should create an order with pending status', async () => {
    const order = await prisma.order.create({
      data: {
        listingId: testListingId,
        buyerMemberId,
        quantity: 1,
        totalAmount: 50.0,
        currencyCode: 'USD',
        status: 'pending',
      },
    });

    expect(order).toBeDefined();
    expect(order.status).toBe('pending');
    expect(order.buyerMemberId).toBe(buyerMemberId);
    expect(order.totalAmount.toNumber()).toBe(50.0);

    testOrderId = order.id;
  });

  it('should transition order from pending to accepted', async () => {
    const updatedOrder = await prisma.order.update({
      where: { id: testOrderId },
      data: { status: 'accepted' },
    });

    expect(updatedOrder.status).toBe('accepted');
  });

  it('should transition order from accepted to fulfilled', async () => {
    const updatedOrder = await prisma.order.update({
      where: { id: testOrderId },
      data: { status: 'fulfilled' },
    });

    expect(updatedOrder.status).toBe('fulfilled');
  });

  it('should allow creating a review for fulfilled order', async () => {
    const review = await prisma.orderReview.create({
      data: {
        orderId: testOrderId,
        rating: 5,
        commentMarkdown: 'Excellent service! Highly recommend.',
      },
    });

    expect(review).toBeDefined();
    expect(review.rating).toBe(5);
    expect(review.orderId).toBe(testOrderId);
  });

  it('should prevent creating duplicate reviews for the same order', async () => {
    await expect(
      prisma.orderReview.create({
        data: {
          orderId: testOrderId,
          rating: 4,
          commentMarkdown: 'Another review',
        },
      })
    ).rejects.toThrow();
  });

  it('should correctly calculate listing statistics', async () => {
    const listing = await prisma.listing.findUnique({
      where: { id: testListingId },
      include: {
        orders: true,
      },
    });

    expect(listing).toBeDefined();
    expect(listing!.orders.length).toBeGreaterThan(0);

    const fulfilledOrders = listing!.orders.filter(
      (o) => o.status === 'fulfilled'
    );
    expect(fulfilledOrders.length).toBeGreaterThan(0);
  });

  it('should test order cancellation flow', async () => {
    // Create a new order for cancellation test
    const cancelOrder = await prisma.order.create({
      data: {
        listingId: testListingId,
        buyerMemberId,
        quantity: 1,
        totalAmount: 50.0,
        currencyCode: 'USD',
        status: 'pending',
      },
    });

    // Cancel the order
    const cancelledOrder = await prisma.order.update({
      where: { id: cancelOrder.id },
      data: { status: 'cancelled' },
    });

    expect(cancelledOrder.status).toBe('cancelled');

    // Cleanup
    await prisma.order.delete({ where: { id: cancelOrder.id } });
  });
});
