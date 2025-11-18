import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { notifyBuyerOfOrderStatusChange } from '@/lib/hooks/notifications';

const updateOrderSchema = z.object({
  status: z.enum(['pending', 'accepted', 'fulfilled', 'cancelled']),
});

// GET /api/orders/[id] - Get a single order
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        listing: true,
        review: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error('Error fetching order:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}

// PATCH /api/orders/[id] - Update order status
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const data = updateOrderSchema.parse(body);

    // Fetch the order with listing info
    const existingOrder = await prisma.order.findUnique({
      where: { id: params.id },
      include: { listing: true },
    });

    if (!existingOrder) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Validate status transitions
    const validTransitions: Record<string, string[]> = {
      pending: ['accepted', 'cancelled'],
      accepted: ['fulfilled', 'cancelled'],
      fulfilled: [],
      cancelled: [],
    };

    if (!validTransitions[existingOrder.status]?.includes(data.status)) {
      return NextResponse.json(
        {
          error: `Invalid status transition from ${existingOrder.status} to ${data.status}`,
        },
        { status: 400 }
      );
    }

    // Update the order
    const order = await prisma.order.update({
      where: { id: params.id },
      data: {
        status: data.status,
      },
      include: {
        listing: true,
        review: true,
      },
    });

    // Send notification to buyer
    await notifyBuyerOfOrderStatusChange(
      order.buyerMemberId,
      order.id,
      data.status,
      existingOrder.listing.title
    );

    return NextResponse.json({ order });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Error updating order:', error);
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    );
  }
}
