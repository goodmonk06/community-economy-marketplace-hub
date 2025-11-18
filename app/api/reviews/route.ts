import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { notifySellerOfReview } from '@/lib/hooks/notifications';

const createReviewSchema = z.object({
  orderId: z.string(),
  rating: z.number().int().min(1).max(5),
  commentMarkdown: z.string(),
});

// GET /api/reviews - List reviews
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('orderId');
    const sellerMemberId = searchParams.get('sellerMemberId');

    const where: any = {};
    if (orderId) {
      where.orderId = orderId;
    }
    if (sellerMemberId) {
      where.order = {
        listing: {
          sellerMemberId,
        },
      };
    }

    const reviews = await prisma.orderReview.findMany({
      where,
      include: {
        order: {
          include: {
            listing: {
              select: {
                id: true,
                title: true,
                sellerMemberId: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ reviews });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
}

// POST /api/reviews - Create a new review
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = createReviewSchema.parse(body);

    // Check if order exists and is fulfilled
    const order = await prisma.order.findUnique({
      where: { id: data.orderId },
      include: {
        listing: true,
        review: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (order.status !== 'fulfilled') {
      return NextResponse.json(
        { error: 'Can only review fulfilled orders' },
        { status: 400 }
      );
    }

    if (order.review) {
      return NextResponse.json(
        { error: 'Order already has a review' },
        { status: 400 }
      );
    }

    // Create the review
    const review = await prisma.orderReview.create({
      data: {
        orderId: data.orderId,
        rating: data.rating,
        commentMarkdown: data.commentMarkdown,
      },
      include: {
        order: {
          include: {
            listing: true,
          },
        },
      },
    });

    // Send notification to seller
    await notifySellerOfReview(
      order.listing.sellerMemberId,
      order.id,
      data.rating,
      order.listing.title
    );

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Error creating review:', error);
    return NextResponse.json(
      { error: 'Failed to create review' },
      { status: 500 }
    );
  }
}
