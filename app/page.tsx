import { prisma } from '@/lib/prisma';
import { ListingCard } from '@/components/ListingCard';
import { CategoryFilter } from '@/components/CategoryFilter';

interface PageProps {
  searchParams: {
    categoryId?: string;
  };
}

export default async function MarketplacePage({ searchParams }: PageProps) {
  const { categoryId } = searchParams;

  // Fetch categories
  const categories = await prisma.listingCategory.findMany({
    include: {
      listings: {
        where: {
          listing: {
            status: 'active',
          },
        },
      },
    },
    orderBy: {
      name: 'asc',
    },
  });

  // Fetch listings
  const listings = await prisma.listing.findMany({
    where: {
      status: 'active',
      ...(categoryId && {
        categories: {
          some: {
            categoryId,
          },
        },
      }),
    },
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

  const selectedCategory = categoryId
    ? categories.find((c) => c.id === categoryId)
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Browse Marketplace</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Discover services, products, and talents from our community members
        </p>
      </div>

      <CategoryFilter
        categories={categories}
        selectedCategoryId={categoryId}
      />

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">
            {selectedCategory ? selectedCategory.name : 'All Listings'}
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {listings.length} {listings.length === 1 ? 'listing' : 'listings'}
          </p>
        </div>

        {listings.length === 0 ? (
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-12 text-center">
            <p className="text-gray-600 dark:text-gray-400">
              No listings found.
              {selectedCategory && ' Try selecting a different category.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
