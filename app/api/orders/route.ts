import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { debitInternalCurrency, checkBalance } from '@/lib/hooks/economy-core';
import { notifySellerOfNewOrder } from '@/lib/hooks/notifications';

const createOrderSchema = z.object({
  listingId: z.string(),
  buyerMemberId: z.string(),
  quantity: z.number().int().positive().default(1),
});

// GET /api/orders - List orders with optional filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const buyerMemberId = searchParams.get('buyerMemberId');
    const sellerMemberId = searchParams.get('sellerMemberId');
    const status = searchParams.get('status') as
      | 'pending'
      | 'accepted'
      | 'fulfilled'
      | 'cancelled'
      | null;

    const where: any = {};
    if (buyerMemberId) where.buyerMemberId = buyerMemberId;
    if (status) where.status = status;

    // If filtering by seller, we need to join through listing
    if (sellerMemberId) {
      where.listing = {
        sellerMemberId,
      };
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        listing: {
          select: {
            id: true,
            title: true,
            sellerMemberId: true,
            priceAmount: true,
            priceCurrencyCode: true,
            isInternalCurrency: true,
          },
        },
        review: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

// POST /api/orders - Create a new order
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = createOrderSchema.parse(body);

    // Fetch the listing to get pricing info
    const listing = await prisma.listing.findUnique({
      where: { id: data.listingId },
    });

    if (!listing) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }

    if (listing.status !== 'active') {
      return NextResponse.json(
        { error: 'Listing is not available for purchase' },
        { status: 400 }
      );
    }

    // Calculate total amount
    const totalAmount = listing.priceAmount.toNumber() * data.quantity;

    // If using internal currency, check balance and debit
    if (listing.isInternalCurrency) {
      const balanceCheck = await checkBalance({
        communityId: listing.communityId,
        memberId: data.buyerMemberId,
        currencyCode: listing.priceCurrencyCode,
      });

      if (!balanceCheck.success || (balanceCheck.balance && balanceCheck.balance < totalAmount)) {
        return NextResponse.json(
          { error: 'Insufficient balance in internal currency' },
          { status: 400 }
        );
      }

      const debitResult = await debitInternalCurrency({
        communityId: listing.communityId,
        fromMemberId: data.buyerMemberId,
        toMemberId: listing.sellerMemberId,
        amount: totalAmount,
        currencyCode: listing.priceCurrencyCode,
        reference: `order_${Date.now()}`,
        description: `Purchase of ${listing.title}`,
      });

      if (!debitResult.success) {
        return NextResponse.json(
          { error: 'Failed to process internal currency payment', details: debitResult.error },
          { status: 400 }
        );
      }
    }

    // Create the order
    const order = await prisma.order.create({
      data: {
        listingId: data.listingId,
        buyerMemberId: data.buyerMemberId,
        quantity: data.quantity,
        totalAmount,
        currencyCode: listing.priceCurrencyCode,
        status: 'pending',
      },
      include: {
        listing: true,
      },
    });

    // Send notification to seller
    await notifySellerOfNewOrder(
      listing.sellerMemberId,
      order.id,
      listing.title
    );

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Error creating order:', error);
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
