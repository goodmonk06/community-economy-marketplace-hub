import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const createListingSchema = z.object({
  communityId: z.string(),
  sellerMemberId: z.string(),
  title: z.string().min(1).max(200),
  descriptionMarkdown: z.string(),
  priceAmount: z.number().positive(),
  priceCurrencyCode: z.string(),
  isInternalCurrency: z.boolean().default(false),
  categoryIds: z.array(z.string()).optional(),
});

// GET /api/listings - List all listings with optional filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const communityId = searchParams.get('communityId');
    const categoryId = searchParams.get('categoryId');
    const sellerMemberId = searchParams.get('sellerMemberId');
    const status = searchParams.get('status') as 'active' | 'paused' | 'archived' | null;

    const where: any = {};
    if (communityId) where.communityId = communityId;
    if (sellerMemberId) where.sellerMemberId = sellerMemberId;
    if (status) where.status = status;
    if (categoryId) {
      where.categories = {
        some: {
          categoryId,
        },
      };
    }

    const listings = await prisma.listing.findMany({
      where,
      include: {
        categories: {
          include: {
            category: true,
          },
        },
        orders: {
          select: {
            id: true,
            status: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ listings });
  } catch (error) {
    console.error('Error fetching listings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch listings' },
      { status: 500 }
    );
  }
}

// POST /api/listings - Create a new listing
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = createListingSchema.parse(body);

    const { categoryIds, ...listingData } = data;

    const listing = await prisma.listing.create({
      data: {
        ...listingData,
        categories: categoryIds
          ? {
              create: categoryIds.map((categoryId) => ({
                categoryId,
              })),
            }
          : undefined,
      },
      include: {
        categories: {
          include: {
            category: true,
          },
        },
      },
    });

    return NextResponse.json({ listing }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Error creating listing:', error);
    return NextResponse.json(
      { error: 'Failed to create listing' },
      { status: 500 }
    );
  }
}
