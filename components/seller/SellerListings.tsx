'use client';

import { useEffect, useState } from 'react';
import { Listing } from '@prisma/client';
import { formatDistance } from 'date-fns';

interface SellerListingsProps {
  sellerMemberId: string;
}

export function SellerListings({ sellerMemberId }: SellerListingsProps) {
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchListings();
  }, [sellerMemberId]);

  const fetchListings = async () => {
    try {
      const response = await fetch(
        `/api/listings?sellerMemberId=${sellerMemberId}`
      );
      const data = await response.json();
      setListings(data.listings);
    } catch (err) {
      setError('Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (listingId: string, status: string) => {
    try {
      const response = await fetch(`/api/listings/${listingId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) throw new Error('Failed to update status');
      await fetchListings();
    } catch (err) {
      alert('Failed to update listing status');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading listings...</div>;
  }

  if (error) {
    return <div className="text-red-600 py-8">{error}</div>;
  }

  if (listings.length === 0) {
    return (
      <div className="text-center py-8 text-gray-600 dark:text-gray-400">
        You haven't created any listings yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {listings.map((listing) => (
        <div
          key={listing.id}
          className="border dark:border-gray-700 rounded-lg p-4"
        >
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <h3 className="font-semibold text-lg">{listing.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {Number(listing.priceAmount).toFixed(2)} {listing.priceCurrencyCode}
                {listing.isInternalCurrency && ' (internal)'}
              </p>
            </div>
            <span
              className={`px-3 py-1 text-xs font-medium rounded-full ${
                listing.status === 'active'
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  : listing.status === 'paused'
                  ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                  : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
              }`}
            >
              {listing.status}
            </span>
          </div>

          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
            {listing.descriptionMarkdown}
          </p>

          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500 dark:text-gray-400">
              {listing.orders?.length || 0} orders •{' '}
              {formatDistance(listing.createdAt, new Date(), { addSuffix: true })}
            </span>

            <div className="flex gap-2">
              {listing.status === 'active' && (
                <button
                  onClick={() => updateStatus(listing.id, 'paused')}
                  className="px-3 py-1 text-sm bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 rounded hover:bg-yellow-200 dark:hover:bg-yellow-800"
                >
                  Pause
                </button>
              )}
              {listing.status === 'paused' && (
                <button
                  onClick={() => updateStatus(listing.id, 'active')}
                  className="px-3 py-1 text-sm bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded hover:bg-green-200 dark:hover:bg-green-800"
                >
                  Activate
                </button>
              )}
              {listing.status !== 'archived' && (
                <button
                  onClick={() => updateStatus(listing.id, 'archived')}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200 rounded hover:bg-gray-200 dark:hover:bg-gray-600"
                >
                  Archive
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
