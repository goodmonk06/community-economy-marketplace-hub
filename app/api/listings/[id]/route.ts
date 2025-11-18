import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const updateListingSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  descriptionMarkdown: z.string().optional(),
  priceAmount: z.number().positive().optional(),
  priceCurrencyCode: z.string().optional(),
  isInternalCurrency: z.boolean().optional(),
  status: z.enum(['active', 'paused', 'archived']).optional(),
  categoryIds: z.array(z.string()).optional(),
});

// GET /api/listings/[id] - Get a single listing
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const listing = await prisma.listing.findUnique({
      where: { id: params.id },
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
            buyerMemberId: true,
            createdAt: true,
          },
        },
      },
    });

    if (!listing) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }

    return NextResponse.json({ listing });
  } catch (error) {
    console.error('Error fetching listing:', error);
    return NextResponse.json(
      { error: 'Failed to fetch listing' },
      { status: 500 }
    );
  }
}

// PATCH /api/listings/[id] - Update a listing
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const data = updateListingSchema.parse(body);

    const { categoryIds, ...updateData } = data;

    // If categoryIds are provided, update the categories
    const listing = await prisma.listing.update({
      where: { id: params.id },
      data: {
        ...updateData,
        ...(categoryIds !== undefined && {
          categories: {
            deleteMany: {},
            create: categoryIds.map((categoryId) => ({
              categoryId,
            })),
          },
        }),
      },
      include: {
        categories: {
          include: {
            category: true,
          },
        },
      },
    });

    return NextResponse.json({ listing });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Error updating listing:', error);
    return NextResponse.json(
      { error: 'Failed to update listing' },
      { status: 500 }
    );
  }
}

// DELETE /api/listings/[id] - Delete a listing (archives it instead)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Instead of deleting, we archive the listing
    const listing = await prisma.listing.update({
      where: { id: params.id },
      data: {
        status: 'archived',
      },
    });

    return NextResponse.json({ listing });
  } catch (error) {
    console.error('Error archiving listing:', error);
    return NextResponse.json(
      { error: 'Failed to archive listing' },
      { status: 500 }
    );
  }
}
