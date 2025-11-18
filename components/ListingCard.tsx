import { Listing, ListingCategoryLink, ListingCategory, Order } from '@prisma/client';
import { formatDistance } from 'date-fns';

interface ListingCardProps {
  listing: Listing & {
    categories: (ListingCategoryLink & {
      category: ListingCategory;
    })[];
    orders: Pick<Order, 'id' | 'status'>[];
  };
}

export function ListingCard({ listing }: ListingCardProps) {
  const orderCount = listing.orders.length;
  const fulfilledCount = listing.orders.filter((o) => o.status === 'fulfilled').length;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <div className="p-6">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-semibold line-clamp-2">{listing.title}</h3>
          <span className="ml-2 px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 whitespace-nowrap">
            {listing.status}
          </span>
        </div>

        <div className="flex items-center gap-2 mb-3 flex-wrap">
          {listing.categories.map((link) => (
            <span
              key={link.id}
              className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
            >
              {link.category.name}
            </span>
          ))}
        </div>

        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3">
          {listing.descriptionMarkdown}
        </p>

        <div className="border-t dark:border-gray-700 pt-4 mt-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Price</span>
            <span className="text-lg font-bold">
              {Number(listing.priceAmount).toFixed(2)} {listing.priceCurrencyCode}
              {listing.isInternalCurrency && (
                <span className="ml-1 text-xs text-blue-600 dark:text-blue-400">
                  (internal)
                </span>
              )}
            </span>
          </div>

          {orderCount > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Orders</span>
              <span className="text-gray-800 dark:text-gray-200">
                {fulfilledCount} fulfilled of {orderCount} total
              </span>
            </div>
          )}

          <div className="text-xs text-gray-500 dark:text-gray-400">
            Listed {formatDistance(listing.createdAt, new Date(), { addSuffix: true })}
          </div>
        </div>

        <a
          href={`/listings/${listing.id}`}
          className="mt-4 block w-full text-center bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition-colors"
        >
          View Details
        </a>
      </div>
    </div>
  );
}
