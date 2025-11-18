import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { formatDistance } from 'date-fns';
import { PlaceOrderForm } from '@/components/PlaceOrderForm';

interface PageProps {
  params: {
    id: string;
  };
}

export default async function ListingDetailPage({ params }: PageProps) {
  const listing = await prisma.listing.findUnique({
    where: { id: params.id },
    include: {
      categories: {
        include: {
          category: true,
        },
      },
      orders: {
        include: {
          review: true,
        },
      },
    },
  });

  if (!listing) {
    notFound();
  }

  const fulfilledOrders = listing.orders.filter((o) => o.status === 'fulfilled');
  const reviews = fulfilledOrders.filter((o) => o.review).map((o) => o.review!);
  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
        <div className="p-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-2">{listing.title}</h1>
              <div className="flex items-center gap-2 flex-wrap">
                {listing.categories.map((link) => (
                  <a
                    key={link.id}
                    href={`/?categoryId=${link.categoryId}`}
                    className="text-sm px-3 py-1 rounded bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-800"
                  >
                    {link.category.name}
                  </a>
                ))}
              </div>
            </div>
            <span className="ml-4 px-3 py-1 text-sm font-medium rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
              {listing.status}
            </span>
          </div>

          <div className="prose dark:prose-invert max-w-none mb-6">
            <h2 className="text-xl font-semibold mb-2">Description</h2>
            <p className="whitespace-pre-wrap">{listing.descriptionMarkdown}</p>
          </div>

          <div className="border-t dark:border-gray-700 pt-6 mb-6">
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <span className="text-sm text-gray-600 dark:text-gray-400 block mb-1">
                  Price
                </span>
                <span className="text-2xl font-bold">
                  {Number(listing.priceAmount).toFixed(2)} {listing.priceCurrencyCode}
                </span>
                {listing.isInternalCurrency && (
                  <span className="ml-2 text-sm text-blue-600 dark:text-blue-400">
                    (internal currency)
                  </span>
                )}
              </div>
              <div>
                <span className="text-sm text-gray-600 dark:text-gray-400 block mb-1">
                  Rating
                </span>
                <span className="text-2xl font-bold">
                  {averageRating > 0 ? averageRating.toFixed(1) : 'N/A'}
                </span>
                {reviews.length > 0 && (
                  <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
                    ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                  </span>
                )}
              </div>
            </div>

            {listing.status === 'active' && <PlaceOrderForm listing={listing} />}
          </div>

          {reviews.length > 0 && (
            <div className="border-t dark:border-gray-700 pt-6">
              <h2 className="text-xl font-semibold mb-4">Reviews</h2>
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span
                            key={i}
                            className={
                              i < review.rating
                                ? 'text-yellow-500'
                                : 'text-gray-300 dark:text-gray-600'
                            }
                          >
                            ★
                          </span>
                        ))}
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDistance(review.createdAt, new Date(), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                    <p className="text-sm whitespace-pre-wrap">{review.commentMarkdown}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 text-xs text-gray-500 dark:text-gray-400">
            Listed {formatDistance(listing.createdAt, new Date(), { addSuffix: true })}
          </div>
        </div>
      </div>
    </div>
  );
}
